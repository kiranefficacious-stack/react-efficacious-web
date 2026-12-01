using System.Net.Mail;
using System.Text.Json;
using System.Text.RegularExpressions;
using Efficacious.Api.Data;
using Efficacious.Api.Models;
using Efficacious.Api.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace Efficacious.Api.Controllers;

public class NewsletterDto
{
    public string Email { get; set; } = string.Empty;
}

[Route("[controller]")]
[ApiController]
public class ContentController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IOutputCacheStore _cacheStore;
    private readonly ILogger<ContentController> _logger;
    private static readonly Regex SafeKeyRegex = new(@"^[a-zA-Z0-9_-]{1,64}$", RegexOptions.Compiled);

    public ContentController(AppDbContext context, IOutputCacheStore cacheStore, ILogger<ContentController> logger)
    {
        _context = context;
        _cacheStore = cacheStore;
        _logger = logger;
    }

    [HttpGet]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetAllContent()
    {
        var items = await _context.WebsiteContents.AsNoTracking().ToListAsync();
        var result = new Dictionary<string, object?>();

        foreach (var item in items)
        {
            try
            {
                var parsed = JsonSerializer.Deserialize<JsonElement>(item.DataJson);
                result[item.Key] = parsed;
            }
            catch
            {
                result[item.Key] = item.DataJson;
            }
        }

        return Ok(result);
    }

    [HttpGet("status")]
    [AdminAuthorize]
    public async Task<IActionResult> GetStatus()
    {
        var dbPath = Path.Combine(AppContext.BaseDirectory, "Efficacious.db");
        var dirWritable = false;
        string? errorDetail = null;

        try
        {
            var testFile = Path.Combine(AppContext.BaseDirectory, ".perm_test");
            await System.IO.File.WriteAllTextAsync(testFile, "test");
            System.IO.File.Delete(testFile);
            dirWritable = true;
        }
        catch (Exception ex)
        {
            errorDetail = $"Directory not writable: {ex.Message}";
        }

        int contentCount = 0;
        try
        {
            contentCount = await _context.WebsiteContents.CountAsync();
        }
        catch (Exception ex)
        {
            errorDetail = (errorDetail != null ? errorDetail + " | " : "") + $"Database error: {ex.Message}";
        }

        return Ok(new
        {
            status = dirWritable ? "Healthy" : "Permissions Issue",
            dbFileExists = System.IO.File.Exists(dbPath),
            directoryWritable = dirWritable,
            totalContentKeys = contentCount,
            error = errorDetail
        });
    }

    [HttpGet("{key}")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetContentByKey(string key)
    {
        if (string.IsNullOrWhiteSpace(key) || !SafeKeyRegex.IsMatch(key))
            return BadRequest(new { error = "Invalid content key format" });

        var item = await _context.WebsiteContents.AsNoTracking().FirstOrDefaultAsync(x => x.Key == key);
        if (item == null) return NotFound(new { error = $"Content for key '{key}' not found" });
        return Content(item.DataJson, "application/json");
    }

    [HttpPost("{key}")]
    [HttpPut("{key}")]
    [AdminAuthorize]
    public async Task<IActionResult> SaveContentByKey(string key, [FromBody] JsonElement payload)
    {
        if (string.IsNullOrWhiteSpace(key) || !SafeKeyRegex.IsMatch(key))
            return BadRequest(new { success = false, error = "Invalid content key format" });

        try
        {
            var json = JsonSerializer.Serialize(payload);
            var existing = await _context.WebsiteContents.FindAsync(key);

            if (existing != null)
            {
                existing.DataJson = json;
                existing.UpdatedAt = DateTime.UtcNow;
            }
            else
            {
                _context.WebsiteContents.Add(new WebsiteContent
                {
                    Key = key,
                    DataJson = json,
                    UpdatedAt = DateTime.UtcNow
                });
            }

            await _context.SaveChangesAsync();
            await _cacheStore.EvictByTagAsync("public-content", default);
            return Ok(new { success = true, key });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[ContentController] SaveContentByKey failed for '{Key}'", key);
            return StatusCode(500, new
            {
                success = false,
                error = "Failed to save website content. Please verify server database write permissions."
            });
        }
    }

    // --- Dedicated Section Tables Endpoints (Cached for High Traffic) ---

    [HttpGet("table/blogs")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetBlogsTable() => Ok(await _context.Blogs.AsNoTracking().ToListAsync());

    [HttpGet("table/careers")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetCareersTable() => Ok(await _context.Careers.AsNoTracking().ToListAsync());

    [HttpGet("table/galleries")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetGalleriesTable() => Ok(await _context.Galleries.AsNoTracking().ToListAsync());

    [HttpGet("table/contacts")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetContactsTable() => Ok(await _context.CompanyContacts.AsNoTracking().ToListAsync());

    [HttpGet("table/news")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetNewsTable() => Ok(await _context.NewsArticles.AsNoTracking().ToListAsync());

    [HttpGet("table/partners")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetPartnersTable() => Ok(await _context.Partners.AsNoTracking().ToListAsync());

    [HttpGet("table/portfolios")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetPortfoliosTable() => Ok(await _context.Portfolios.AsNoTracking().ToListAsync());

    [HttpGet("table/services")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetServicesTable() => Ok(await _context.Services.AsNoTracking().ToListAsync());

    [HttpGet("table/team")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetTeamTable() => Ok(await _context.TeamMembers.AsNoTracking().OrderBy(t => t.OrderIndex).ToListAsync());

    [HttpGet("table/about")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetAboutTable() => Ok(await _context.AboutContents.AsNoTracking().ToListAsync());

    [HttpGet("table/testimonials")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetTestimonialsTable() => Ok(await _context.Testimonials.AsNoTracking().ToListAsync());

    [HttpGet("table/clients")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetClientsTable() => Ok(await _context.Clients.AsNoTracking().ToListAsync());

    [HttpGet("table/settings")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetSystemSettings() => Ok(await _context.SystemSettings.AsNoTracking().ToListAsync());

    [HttpPost("table/newsletter")]
    [EnableRateLimiting("email")]
    public async Task<IActionResult> SubscribeNewsletter([FromBody] NewsletterDto dto)
    {
        var email = (dto?.Email ?? string.Empty).Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email) || email.Length > 200 || !MailAddress.TryCreate(email, out _))
            return BadRequest(new { error = "A valid email address is required" });

        var existing = await _context.NewsletterSubscribers.FirstOrDefaultAsync(s => s.Email == email);
        if (existing == null)
        {
            _context.NewsletterSubscribers.Add(new NewsletterSubscriber
            {
                Email = email,
                SubscribedAt = DateTime.UtcNow.ToString("o"),
                IsActive = 1
            });
            await _context.SaveChangesAsync();
        }
        return Ok(new { success = true, message = "Subscribed successfully" });
    }
}
