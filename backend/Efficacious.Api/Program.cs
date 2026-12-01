using System.IO.Compression;
using System.Threading.RateLimiting;
using Efficacious.Api.Models;
using Efficacious.Api.Security;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddSingleton<Efficacious.Api.Services.EmailService>();
builder.Services.AddSingleton<AuthLockoutService>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Forwarded headers for accurate client IP detection behind IIS / Nginx / Cloudflare
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

// High-traffic protection: Response Compression (Brotli + Gzip)
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});
builder.Services.Configure<BrotliCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);
builder.Services.Configure<GzipCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);

// High-traffic protection: In-memory Output Caching for read-heavy public endpoints
builder.Services.AddOutputCache(options =>
{
    options.AddPolicy("PublicContent", policy =>
        policy.Expire(TimeSpan.FromSeconds(60))
              .Tag("public-content"));
});

// High-traffic & DDoS protection: Partitioned Rate Limiting per Client IP
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
    {
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
        {
            context.HttpContext.Response.Headers.RetryAfter = ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString();
        }
        context.HttpContext.Response.ContentType = "application/json";
        await context.HttpContext.Response.WriteAsJsonAsync(new
        {
            success = false,
            error = "Too many requests from your IP. Please wait a moment and try again."
        }, cancellationToken);
    };

    // Global baseline limiter: 180 requests / minute per IP
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
    {
        var ip = SecurityHardeningMiddleware.GetClientIp(httpContext);
        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: $"global:{ip}",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 180,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 10,
                AutoReplenishment = true
            });
    });

    // Strict brute-force protection for Admin Login: 6 attempts / minute per IP
    options.AddPolicy("auth", httpContext =>
    {
        var ip = SecurityHardeningMiddleware.GetClientIp(httpContext);
        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: $"auth:{ip}",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 6,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true
            });
    });

    // Strict anti-spam / anti-mail-bombing protection for Contact, Career & Newsletter
    options.AddPolicy("email", httpContext =>
    {
        var ip = SecurityHardeningMiddleware.GetClientIp(httpContext);
        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: $"email:{ip}",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(5),
                QueueLimit = 0,
                AutoReplenishment = true
            });
    });

    // Chat message flood protection: 30 messages / minute per IP
    options.AddPolicy("chat", httpContext =>
    {
        var ip = SecurityHardeningMiddleware.GetClientIp(httpContext);
        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: $"chat:{ip}",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 2,
                AutoReplenishment = true
            });
    });
});

// Kestrel hardening against Slowloris & memory exhaustion DoS attacks
builder.WebHost.ConfigureKestrel(options =>
{
    options.AddServerHeader = false;
    options.Limits.MaxRequestBodySize = 2 * 1024 * 1024; // 2 MB default (send-email overrides up to 15 MB)
    options.Limits.MaxConcurrentConnections = 500;
    options.Limits.MaxConcurrentUpgradedConnections = 100;
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(15);
    options.Limits.KeepAliveTimeout = TimeSpan.FromSeconds(60);
});
builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 15 * 1024 * 1024; // 15 MB max multipart form
    options.ValueLengthLimit = 2 * 1024 * 1024;
});

// Configure Database Engine (Supports Microsoft SQL Server & SQLite seamlessly)
var dbProvider = (builder.Configuration["DatabaseProvider"] ?? "Sqlite").Trim();
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ?? string.Empty;

var isSqlServer = (dbProvider.Equals("SqlServer", StringComparison.OrdinalIgnoreCase) ||
                  (!string.IsNullOrWhiteSpace(connectionString) &&
                   (connectionString.Contains("Server=", StringComparison.OrdinalIgnoreCase) ||
                    connectionString.Contains("Data Source=tcp:", StringComparison.OrdinalIgnoreCase) ||
                    connectionString.Contains("Initial Catalog=", StringComparison.OrdinalIgnoreCase))))
                  && !connectionString.Contains("YOUR_SQL_SERVER_HOST", StringComparison.OrdinalIgnoreCase);

string? resolvedSqliteConn = null;
if (isSqlServer)
{
    try { Console.WriteLine("[Database] Initializing Microsoft SQL Server connection..."); } catch { }
}
else
{
    if (connectionString.Contains("YOUR_SQL_SERVER_HOST", StringComparison.OrdinalIgnoreCase))
    {
        try { Console.WriteLine("[Database] SQL Server placeholder detected in config. Falling back to bundled SQLite database..."); } catch { }
    }

    // Resolve SQLite path once at startup (avoids per-request disk/console I/O under high traffic)
    var dbPath = Path.Combine(AppContext.BaseDirectory, "Efficacious.db");
    if (!File.Exists(dbPath))
    {
        var contentRootDb = Path.Combine(builder.Environment.ContentRootPath, "Efficacious.db");
        var devDb = Path.Combine(builder.Environment.ContentRootPath, "backend", "Efficacious.Api", "Efficacious.db");
        if (File.Exists(contentRootDb)) dbPath = contentRootDb;
        else if (File.Exists(devDb)) dbPath = devDb;
    }

    resolvedSqliteConn = $"Data Source={dbPath}";

    try
    {
        Console.WriteLine($"[Database] Initializing SQLite connection ({resolvedSqliteConn})...");
        var dbDir = Path.GetDirectoryName(dbPath) ?? AppContext.BaseDirectory;
        var testFile = Path.Combine(dbDir, ".perm_test");
        File.WriteAllText(testFile, "test");
        File.Delete(testFile);
        Console.WriteLine($"[Database] Directory write permissions verified: {dbDir}");
    }
    catch (Exception ex)
    {
        try { Console.WriteLine($"[Database WARNING] SQLite directory check notice: {ex.Message}"); } catch { }
    }
}

builder.Services.AddDbContext<Efficacious.Api.Data.AppDbContext>(options =>
{
    if (isSqlServer)
    {
        options.UseSqlServer(connectionString, sqlOptions =>
        {
            sqlOptions.EnableRetryOnFailure(
                maxRetryCount: 5,
                maxRetryDelay: TimeSpan.FromSeconds(10),
                errorNumbersToAdd: null);
        });
    }
    else
    {
        options.UseSqlite(resolvedSqliteConn!);
    }
});

// Strict Origin-Aware CORS Policy (allows efficacious.co.in + configured local dev origins)
var configuredOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("StrictCors", policy =>
    {
        policy.SetIsOriginAllowed(origin =>
        {
            if (string.IsNullOrWhiteSpace(origin)) return false;
            if (Uri.TryCreate(origin, UriKind.Absolute, out var uri))
            {
                var host = uri.Host.ToLowerInvariant();
                if (host == "localhost" || host == "127.0.0.1") return true;
                if (host == "efficacious.co.in" || host.EndsWith(".efficacious.co.in")) return true;
            }
            return configuredOrigins.Contains(origin, StringComparer.OrdinalIgnoreCase);
        })
        .AllowAnyMethod()
        .WithHeaders("Content-Type", "Authorization", "X-Requested-With");
    });
});

var app = builder.Build();

// Ensure all database tables exist automatically and default admin is seeded (with PBKDF2 password hash)
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<Efficacious.Api.Data.AppDbContext>();
    dbContext.Database.EnsureCreated();

    if (!dbContext.AdminUsers.Any())
    {
        var adminEmail = builder.Configuration["Admin:Email"] ?? "admin@efficacious.co.in";
        var adminPass = builder.Configuration["Admin:Password"] ?? "Admin@123";

        dbContext.AdminUsers.Add(new AdminUser
        {
            Email = adminEmail.Trim().ToLowerInvariant(),
            PasswordHash = AdminAuthHelper.HashPassword(adminPass.Trim()),
            DisplayName = "Efficacious Administrator",
            Role = "SuperAdmin",
            IsActive = 1,
            CreatedAt = DateTime.UtcNow.ToString("o")
        });
        dbContext.SaveChanges();
        Console.WriteLine($"[Database] Default administrator seeded (hashed): {adminEmail}");
    }
}

app.UseForwardedHeaders();
app.UseMiddleware<SecurityHardeningMiddleware>();
app.UseResponseCompression();
app.UseCors("StrictCors");
app.UseRateLimiter();
app.UseOutputCache();

// Normalize any double /api/api path so it never happens
app.Use(async (context, next) =>
{
    var path = context.Request.Path.Value ?? "";
    if (path.StartsWith("/api/api", StringComparison.OrdinalIgnoreCase))
    {
        context.Request.Path = path.Substring(4);
    }
    await next();
});

// Support /api path prefix cleanly on both local and live
app.UsePathBase("/api");

// Expose Swagger UI strictly in Development (or when explicitly enabled in configuration)
var enableSwagger = app.Environment.IsDevelopment() ||
    builder.Configuration.GetValue<bool>("EnableSwagger", false);

if (enableSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Efficacious API v1");
        c.RoutePrefix = "swagger";
    });
    app.MapGet("/", () => Results.Redirect("/swagger/index.html"));
    app.MapGet("/swagger", () => Results.Redirect("/swagger/index.html"));
}
else
{
    app.MapGet("/", () => Results.Ok(new { service = "Efficacious API", status = "running" }));
}

app.MapControllers();

app.Run();
