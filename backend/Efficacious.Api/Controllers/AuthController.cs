using Efficacious.Api.Data;
using Efficacious.Api.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace Efficacious.Api.Controllers;

public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

[Route("[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly AuthLockoutService _lockout;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        AppDbContext context,
        IConfiguration configuration,
        AuthLockoutService lockout,
        ILogger<AuthController> logger)
    {
        _context = context;
        _configuration = configuration;
        _lockout = lockout;
        _logger = logger;
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        try
        {
            var email = (request?.Email ?? string.Empty).Trim().ToLowerInvariant();
            var password = (request?.Password ?? string.Empty).Trim();

            if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password) || email.Length > 200 || password.Length > 200)
            {
                return Unauthorized(new
                {
                    success = false,
                    error = "Email and password are required."
                });
            }

            var ip = SecurityHardeningMiddleware.GetClientIp(HttpContext);
            var lockoutKey = $"{ip}:{email}";

            if (_lockout.IsLockedOut(lockoutKey, out var retryAfter))
            {
                var mins = Math.Max(1, (int)Math.Ceiling(retryAfter.TotalMinutes));
                _logger.LogWarning("[Auth] Locked-out login attempt blocked for {Email} from {IP}", email, ip);
                return StatusCode(StatusCodes.Status429TooManyRequests, new
                {
                    success = false,
                    error = $"Too many failed login attempts. Please wait {mins} minute(s) before trying again."
                });
            }

            // 1. Check AdminUsers table with constant-time PBKDF2 verification
            try
            {
                var dbUser = await _context.AdminUsers
                    .FirstOrDefaultAsync(u => u.Email.ToLower() == email && u.IsActive == 1);

                if (dbUser != null)
                {
                    if (AdminAuthHelper.VerifyPassword(password, dbUser.PasswordHash, out var needsRehash))
                    {
                        _lockout.Reset(lockoutKey);
                        try
                        {
                            if (needsRehash)
                            {
                                dbUser.PasswordHash = AdminAuthHelper.HashPassword(password);
                            }
                            dbUser.LastLoginAt = DateTime.UtcNow.ToString("o");
                            await _context.SaveChangesAsync();
                        }
                        catch (Exception saveEx)
                        {
                            _logger.LogWarning("[Auth] Notice: Could not update LastLoginAt/hash: {Msg}", saveEx.Message);
                        }

                        var token = AdminAuthHelper.GenerateToken(
                            _configuration,
                            dbUser.Id.ToString(),
                            dbUser.Email,
                            dbUser.Role);

                        return Ok(new
                        {
                            success = true,
                            token,
                            user = new
                            {
                                uid = dbUser.Id.ToString(),
                                email = dbUser.Email,
                                displayName = dbUser.DisplayName,
                                role = dbUser.Role
                            }
                        });
                    }

                    _lockout.RecordFailure(lockoutKey);
                    return Unauthorized(new
                    {
                        success = false,
                        error = "Invalid email or password. Please verify your admin credentials."
                    });
                }
            }
            catch (Exception dbEx)
            {
                _logger.LogWarning("[Auth] Database user lookup error: {Msg}", dbEx.Message);
            }

            // 2. Fallback to configured administrator credentials when DB record is absent
            var configuredEmail = (_configuration["Admin:Email"] ?? "admin@efficacious.co.in").Trim().ToLowerInvariant();
            var configuredPass = (_configuration["Admin:Password"] ?? "Admin@123").Trim();

            if (email == configuredEmail && AdminAuthHelper.VerifyPassword(password, configuredPass, out _))
            {
                _lockout.Reset(lockoutKey);
                var token = AdminAuthHelper.GenerateToken(
                    _configuration,
                    "admin_user_01",
                    configuredEmail,
                    "SuperAdmin");

                return Ok(new
                {
                    success = true,
                    token,
                    user = new
                    {
                        uid = "admin_user_01",
                        email = configuredEmail,
                        displayName = "Efficacious Administrator",
                        role = "SuperAdmin"
                    }
                });
            }

            _lockout.RecordFailure(lockoutKey);
            return Unauthorized(new
            {
                success = false,
                error = "Invalid email or password. Please verify your admin credentials."
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[Auth] Critical login error");
            return StatusCode(500, new
            {
                success = false,
                error = "Authentication service temporarily unavailable. Please try again shortly."
            });
        }
    }

    [HttpGet("verify")]
    public IActionResult Verify()
    {
        var isAuthenticated = AdminAuthHelper.ValidateHttpRequest(HttpContext, _configuration, out _);
        return Ok(new { status = "active", authenticated = isAuthenticated, auth = "ASP.NET Core HMAC-SHA256 JWT" });
    }
}
