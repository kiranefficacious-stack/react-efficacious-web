using System.Collections.Concurrent;
using System.Text.RegularExpressions;

namespace Efficacious.Api.Security;

public class AuthLockoutService
{
    private sealed class AttemptRecord
    {
        public int FailedCount;
        public DateTimeOffset WindowStart;
        public DateTimeOffset? LockedUntil;
    }

    private readonly ConcurrentDictionary<string, AttemptRecord> _attempts = new();
    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan WindowDuration = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(10);

    public bool IsLockedOut(string key, out TimeSpan retryAfter)
    {
        retryAfter = TimeSpan.Zero;
        if (_attempts.TryGetValue(key, out var rec) && rec.LockedUntil.HasValue)
        {
            var remaining = rec.LockedUntil.Value - DateTimeOffset.UtcNow;
            if (remaining > TimeSpan.Zero)
            {
                retryAfter = remaining;
                return true;
            }
            // Expired lockout -> clean up
            _attempts.TryRemove(key, out _);
        }
        return false;
    }

    public void RecordFailure(string key)
    {
        CleanupIfBloated();
        var now = DateTimeOffset.UtcNow;
        _attempts.AddOrUpdate(
            key,
            _ => new AttemptRecord { FailedCount = 1, WindowStart = now },
            (_, rec) =>
            {
                lock (rec)
                {
                    if (now - rec.WindowStart > WindowDuration)
                    {
                        rec.FailedCount = 1;
                        rec.WindowStart = now;
                        rec.LockedUntil = null;
                    }
                    else
                    {
                        rec.FailedCount++;
                        if (rec.FailedCount >= MaxFailedAttempts)
                        {
                            rec.LockedUntil = now.Add(LockoutDuration);
                        }
                    }
                    return rec;
                }
            });
    }

    public void Reset(string key)
    {
        _attempts.TryRemove(key, out _);
    }

    private void CleanupIfBloated()
    {
        if (_attempts.Count <= 2000) return;
        var now = DateTimeOffset.UtcNow;
        foreach (var kv in _attempts)
        {
            if ((kv.Value.LockedUntil.HasValue && kv.Value.LockedUntil.Value < now) ||
                (!kv.Value.LockedUntil.HasValue && now - kv.Value.WindowStart > WindowDuration))
            {
                _attempts.TryRemove(kv.Key, out _);
            }
        }
    }
}

public class SecurityHardeningMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<SecurityHardeningMiddleware> _logger;

    private static readonly string[] BlockedPathFragments =
    {
        "/.env", "/.git", "/.htaccess", "/.htpasswd", "/wp-admin", "/wp-login",
        "/wp-content", "/wp-includes", "/phpmyadmin", "/pma", "/xmlrpc.php",
        "/appsettings", ".db", ".sqlite", ".bak", "/etc/passwd", "/proc/self",
        "../", "..\\", "%2e%2e", "/cgi-bin"
    };

    private static readonly Regex MaliciousQueryRegex = new(
        @"(<script\b|javascript:|vbscript:|onerror\s*=|onload\s*=|union\s+select|insert\s+into|drop\s+table|;\s*exec\b|/etc/passwd|cmd\.exe)",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public SecurityHardeningMiddleware(RequestDelegate next, ILogger<SecurityHardeningMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var path = (context.Request.Path.Value ?? string.Empty).ToLowerInvariant();
        var query = Uri.UnescapeDataString(context.Request.QueryString.Value ?? string.Empty);

        // 1. Block vulnerability scanner probes and path traversal attempts immediately
        foreach (var fragment in BlockedPathFragments)
        {
            if (path.Contains(fragment, StringComparison.Ordinal))
            {
                _logger.LogWarning("[Security] Blocked suspicious probe path {Path} from IP {IP}", path, GetClientIp(context));
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsJsonAsync(new { error = "Forbidden" });
                return;
            }
        }

        if (!string.IsNullOrEmpty(query) && MaliciousQueryRegex.IsMatch(query))
        {
            _logger.LogWarning("[Security] Blocked malicious query payload from IP {IP}", GetClientIp(context));
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new { error = "Invalid request parameters" });
            return;
        }

        // 2. Inject strict HTTP security headers on every response
        context.Response.OnStarting(() =>
        {
            var headers = context.Response.Headers;
            headers.Remove("Server");
            headers.Remove("X-Powered-By");
            headers.Remove("X-AspNet-Version");

            headers["X-Content-Type-Options"] = "nosniff";
            headers["X-Frame-Options"] = "DENY";
            headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
            headers["X-XSS-Protection"] = "1; mode=block";
            headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";

            if (path.StartsWith("/auth", StringComparison.Ordinal) ||
                path.StartsWith("/migration", StringComparison.Ordinal) ||
                path.StartsWith("/inquiries", StringComparison.Ordinal) ||
                path.StartsWith("/careers", StringComparison.Ordinal))
            {
                headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
                headers["Pragma"] = "no-cache";
            }

            return Task.CompletedTask;
        });

        await _next(context);
    }

    public static string GetClientIp(HttpContext context)
    {
        var forwarded = context.Request.Headers["X-Forwarded-For"].FirstOrDefault();
        if (!string.IsNullOrWhiteSpace(forwarded))
        {
            var firstIp = forwarded.Split(',')[0].Trim();
            if (!string.IsNullOrWhiteSpace(firstIp)) return firstIp;
        }
        var realIp = context.Request.Headers["X-Real-IP"].FirstOrDefault();
        if (!string.IsNullOrWhiteSpace(realIp)) return realIp.Trim();

        return context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    }
}
