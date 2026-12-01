using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Efficacious.Api.Security;

public static class AdminAuthHelper
{
    private const string FallbackSecret = "Efficacious#2026!Jwt$Auth@Key9876543210";

    private static byte[] GetSigningKey(IConfiguration configuration)
    {
        var secret = configuration["Auth:JwtSecret"]
            ?? configuration["Smtp:Secret"]
            ?? FallbackSecret;
        return SHA256.HashData(Encoding.UTF8.GetBytes($"eff_jwt_v1:{secret}"));
    }

    public static string GenerateToken(IConfiguration configuration, string uid, string email, string role, int validHours = 12)
    {
        var headerJson = JsonSerializer.Serialize(new { alg = "HS256", typ = "JWT" });
        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var exp = DateTimeOffset.UtcNow.AddHours(validHours).ToUnixTimeSeconds();

        var payloadJson = JsonSerializer.Serialize(new
        {
            sub = uid,
            email,
            role,
            iat = now,
            exp
        });

        var headerB64 = Base64UrlEncode(Encoding.UTF8.GetBytes(headerJson));
        var payloadB64 = Base64UrlEncode(Encoding.UTF8.GetBytes(payloadJson));
        var signingInput = $"{headerB64}.{payloadB64}";

        using var hmac = new HMACSHA256(GetSigningKey(configuration));
        var sigBytes = hmac.ComputeHash(Encoding.UTF8.GetBytes(signingInput));
        var sigB64 = Base64UrlEncode(sigBytes);

        return $"{signingInput}.{sigB64}";
    }

    public static bool ValidateToken(IConfiguration configuration, string? token, out ClaimsPrincipal? principal)
    {
        principal = null;
        if (string.IsNullOrWhiteSpace(token)) return false;

        var parts = token.Trim().Split('.');
        if (parts.Length != 3) return false;

        try
        {
            var signingInput = $"{parts[0]}.{parts[1]}";
            var providedSig = Base64UrlDecode(parts[2]);

            using var hmac = new HMACSHA256(GetSigningKey(configuration));
            var expectedSig = hmac.ComputeHash(Encoding.UTF8.GetBytes(signingInput));

            if (providedSig.Length != expectedSig.Length ||
                !CryptographicOperations.FixedTimeEquals(providedSig, expectedSig))
            {
                return false;
            }

            var payloadBytes = Base64UrlDecode(parts[1]);
            using var doc = JsonDocument.Parse(payloadBytes);
            var root = doc.RootElement;

            if (!root.TryGetProperty("exp", out var expProp) || !expProp.TryGetInt64(out var exp))
                return false;

            if (DateTimeOffset.UtcNow.ToUnixTimeSeconds() >= exp)
                return false;

            var uid = root.TryGetProperty("sub", out var subProp) ? subProp.GetString() ?? "" : "";
            var email = root.TryGetProperty("email", out var emailProp) ? emailProp.GetString() ?? "" : "";
            var role = root.TryGetProperty("role", out var roleProp) ? roleProp.GetString() ?? "Admin" : "Admin";

            if (string.IsNullOrWhiteSpace(email)) return false;

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, uid),
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Role, role)
            };
            principal = new ClaimsPrincipal(new ClaimsIdentity(claims, "Bearer"));
            return true;
        }
        catch
        {
            return false;
        }
    }

    public static bool ValidateHttpRequest(HttpContext httpContext, IConfiguration configuration, out ClaimsPrincipal? principal)
    {
        principal = null;
        var authHeader = httpContext.Request.Headers.Authorization.FirstOrDefault();
        if (string.IsNullOrWhiteSpace(authHeader) || !authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            return false;

        var token = authHeader.Substring("Bearer ".Length).Trim();
        return ValidateToken(configuration, token, out principal);
    }

    // --- Constant-Time PBKDF2 Password Hashing ---

    public static string HashPassword(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(16);
        const int iterations = 100_000;
        byte[] hash = Rfc2898DeriveBytes.Pbkdf2(
            Encoding.UTF8.GetBytes(password),
            salt,
            iterations,
            HashAlgorithmName.SHA256,
            32);

        return $"pbkdf2:v1:{iterations}:{Convert.ToBase64String(salt)}:{Convert.ToBase64String(hash)}";
    }

    public static bool VerifyPassword(string password, string storedHash, out bool needsRehash)
    {
        needsRehash = false;
        if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(storedHash))
            return false;

        if (storedHash.StartsWith("pbkdf2:v1:", StringComparison.Ordinal))
        {
            var parts = storedHash.Split(':');
            if (parts.Length != 5) return false;
            if (!int.TryParse(parts[2], out int iterations) || iterations < 10_000) return false;

            try
            {
                byte[] salt = Convert.FromBase64String(parts[3]);
                byte[] expectedHash = Convert.FromBase64String(parts[4]);

                byte[] actualHash = Rfc2898DeriveBytes.Pbkdf2(
                    Encoding.UTF8.GetBytes(password),
                    salt,
                    iterations,
                    HashAlgorithmName.SHA256,
                    expectedHash.Length);

                return CryptographicOperations.FixedTimeEquals(actualHash, expectedHash);
            }
            catch
            {
                return false;
            }
        }

        // Legacy plaintext comparison in constant time, flagged for immediate PBKDF2 upgrade
        needsRehash = true;
        byte[] inputBytes = Encoding.UTF8.GetBytes(password);
        byte[] storedBytes = Encoding.UTF8.GetBytes(storedHash);
        if (inputBytes.Length != storedBytes.Length) return false;
        return CryptographicOperations.FixedTimeEquals(inputBytes, storedBytes);
    }

    private static string Base64UrlEncode(byte[] input)
    {
        return Convert.ToBase64String(input)
            .TrimEnd('=')
            .Replace('+', '-')
            .Replace('/', '_');
    }

    private static byte[] Base64UrlDecode(string input)
    {
        string padded = input.Replace('-', '+').Replace('_', '/');
        switch (padded.Length % 4)
        {
            case 2: padded += "=="; break;
            case 3: padded += "="; break;
        }
        return Convert.FromBase64String(padded);
    }
}

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class AdminAuthorizeAttribute : Attribute, IAsyncAuthorizationFilter
{
    public Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var config = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>();
        if (!AdminAuthHelper.ValidateHttpRequest(context.HttpContext, config, out var principal) || principal == null)
        {
            context.Result = new JsonResult(new
            {
                success = false,
                error = "Unauthorized: Valid admin authentication token is required."
            })
            {
                StatusCode = StatusCodes.Status401Unauthorized
            };
            return Task.CompletedTask;
        }

        context.HttpContext.User = principal;
        return Task.CompletedTask;
    }
}
