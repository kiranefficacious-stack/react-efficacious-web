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

public class ChatMessageDto
{
    public string? Text { get; set; }
    public string? Sender { get; set; } // 'user' | 'bot' | 'admin'
    public string? UserName { get; set; }
    public string? UserEmail { get; set; }
    public string? UserMobile { get; set; }
}

public class UpdateSessionDto
{
    public string? Status { get; set; }
    public bool? AdminJoined { get; set; }
    public int? UnreadAdmin { get; set; }
    public int? UnreadUser { get; set; }
}

public class QaItemDto
{
    public string QuestionKeywords { get; set; } = string.Empty;
    public string AnswerText { get; set; } = string.Empty;
}

[Route("[controller]")]
[ApiController]
public class ChatController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly IOutputCacheStore _cacheStore;
    private static readonly Regex SafeSessionIdRegex = new(@"^[a-zA-Z0-9_-]{8,80}$", RegexOptions.Compiled);

    public ChatController(AppDbContext context, IConfiguration configuration, IOutputCacheStore cacheStore)
    {
        _context = context;
        _configuration = configuration;
        _cacheStore = cacheStore;
    }

    [HttpGet("sessions")]
    [AdminAuthorize]
    public async Task<IActionResult> GetSessions()
    {
        var sessions = await _context.ChatSessions
            .AsNoTracking()
            .Where(s => s.Status != "deleted")
            .OrderByDescending(s => s.LastMessageTime)
            .Take(300)
            .ToListAsync();
        return Ok(sessions);
    }

    [HttpGet("sessions/{sessionId}")]
    public async Task<IActionResult> GetSession(string sessionId)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || !SafeSessionIdRegex.IsMatch(sessionId))
            return BadRequest(new { error = "Invalid session ID format" });

        var session = await _context.ChatSessions.AsNoTracking().FirstOrDefaultAsync(s => s.Id == sessionId);
        if (session == null) return NotFound();
        return Ok(session);
    }

    [HttpPatch("sessions/{sessionId}")]
    [AdminAuthorize]
    public async Task<IActionResult> UpdateSession(string sessionId, [FromBody] UpdateSessionDto dto)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || !SafeSessionIdRegex.IsMatch(sessionId))
            return BadRequest(new { error = "Invalid session ID" });

        var session = await _context.ChatSessions.FindAsync(sessionId);
        if (session == null) return NotFound();

        if (dto.Status != null) session.Status = dto.Status;
        if (dto.AdminJoined.HasValue) session.AdminJoined = dto.AdminJoined.Value;
        if (dto.UnreadAdmin.HasValue) session.UnreadAdmin = dto.UnreadAdmin.Value;
        if (dto.UnreadUser.HasValue) session.UnreadUser = dto.UnreadUser.Value;

        await _context.SaveChangesAsync();
        return Ok(session);
    }

    [HttpDelete("sessions/{sessionId}")]
    [AdminAuthorize]
    public async Task<IActionResult> DeleteSession(string sessionId)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || !SafeSessionIdRegex.IsMatch(sessionId))
            return BadRequest(new { error = "Invalid session ID" });

        var session = await _context.ChatSessions.FindAsync(sessionId);
        if (session == null) return NotFound();

        _context.ChatSessions.Remove(session);
        await _context.SaveChangesAsync();
        return Ok(new { success = true });
    }

    [HttpDelete("sessions/inactive/clear")]
    [AdminAuthorize]
    public async Task<IActionResult> ClearInactiveSessions()
    {
        var resolved = await _context.ChatSessions.Where(s => s.Status == "resolved").ToListAsync();
        _context.ChatSessions.RemoveRange(resolved);
        await _context.SaveChangesAsync();
        return Ok(new { success = true, deletedCount = resolved.Count });
    }

    [HttpPost("sessions/{sessionId}/messages")]
    [EnableRateLimiting("chat")]
    public async Task<IActionResult> AddMessage(string sessionId, [FromBody] ChatMessageDto dto)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || !SafeSessionIdRegex.IsMatch(sessionId))
            return BadRequest(new { error = "Invalid session ID" });

        var sender = (dto?.Sender ?? "user").Trim().ToLowerInvariant();
        if (sender != "user" && sender != "bot" && sender != "admin")
            return BadRequest(new { error = "Invalid sender type" });

        // Prevent unauthenticated visitors from spoofing Admin support messages
        if (sender == "admin" && !AdminAuthHelper.ValidateHttpRequest(HttpContext, _configuration, out _))
        {
            return Unauthorized(new { error = "Admin authorization required to send admin messages." });
        }

        var messageText = (dto?.Text ?? string.Empty).Trim();
        if (string.IsNullOrEmpty(messageText))
            return BadRequest(new { error = "Message text cannot be empty." });
        if (messageText.Length > 2000)
            messageText = messageText.Substring(0, 2000);

        var session = await _context.ChatSessions.FindAsync(sessionId);
        var now = DateTime.UtcNow.ToString("o");

        var newMsg = new
        {
            id = Guid.NewGuid().ToString("N"),
            text = messageText,
            sender,
            timestamp = now
        };

        if (session == null)
        {
            var msgs = new List<object> { newMsg };
            session = new ChatSession
            {
                Id = sessionId,
                CustomerName = Truncate(dto?.UserName, 100, "Visitor"),
                Email = Truncate(dto?.UserEmail, 150, string.Empty),
                Mobile = Truncate(dto?.UserMobile, 30, string.Empty),
                Status = "active",
                LastMessage = messageText,
                LastMessageTime = now,
                MessagesJson = JsonSerializer.Serialize(msgs),
                UnreadAdmin = sender == "user" ? 1 : 0,
                UnreadUser = sender == "admin" ? 1 : 0,
                AdminJoined = sender == "admin"
            };
            _context.ChatSessions.Add(session);
        }
        else
        {
            var msgs = new List<JsonElement>();
            if (!string.IsNullOrWhiteSpace(session.MessagesJson))
            {
                try { msgs = JsonSerializer.Deserialize<List<JsonElement>>(session.MessagesJson) ?? new List<JsonElement>(); } catch { }
            }

            // Cap session history size to prevent unbounded storage growth DoS
            if (msgs.Count >= 200)
            {
                msgs = msgs.Skip(msgs.Count - 199).ToList();
            }

            var updatedList = new List<object>(msgs.Cast<object>()) { newMsg };
            session.MessagesJson = JsonSerializer.Serialize(updatedList);
            session.LastMessage = messageText;
            session.LastMessageTime = now;
            if (!string.IsNullOrWhiteSpace(dto?.UserName)) session.CustomerName = Truncate(dto.UserName, 100, session.CustomerName ?? "Visitor");
            if (!string.IsNullOrWhiteSpace(dto?.UserEmail)) session.Email = Truncate(dto.UserEmail, 150, session.Email ?? string.Empty);
            if (!string.IsNullOrWhiteSpace(dto?.UserMobile)) session.Mobile = Truncate(dto.UserMobile, 30, session.Mobile ?? string.Empty);

            if (sender == "user")
            {
                session.UnreadAdmin += 1;
            }
            else if (sender == "admin")
            {
                session.UnreadUser += 1;
                session.AdminJoined = true;
            }
        }

        await _context.SaveChangesAsync();
        return Ok(newMsg);
    }

    // --- Chatbot Q&A Knowledge Base ---
    [HttpGet("qa")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetQaList()
    {
        var list = await _context.ChatbotQas.AsNoTracking().OrderByDescending(q => q.CreatedAt).ToListAsync();
        return Ok(list);
    }

    [HttpPost("qa")]
    [AdminAuthorize]
    public async Task<IActionResult> CreateQa([FromBody] QaItemDto dto)
    {
        var item = new ChatbotQa
        {
            QuestionKeywords = Truncate(dto.QuestionKeywords, 500, string.Empty),
            AnswerText = Truncate(dto.AnswerText, 4000, string.Empty),
            CreatedAt = DateTime.UtcNow.ToString("o")
        };
        _context.ChatbotQas.Add(item);
        await _context.SaveChangesAsync();
        await _cacheStore.EvictByTagAsync("public-content", default);
        return Ok(item);
    }

    [HttpPut("qa/{id}")]
    [AdminAuthorize]
    public async Task<IActionResult> UpdateQa(string id, [FromBody] QaItemDto dto)
    {
        var item = await _context.ChatbotQas.FindAsync(id);
        if (item == null) return NotFound();

        item.QuestionKeywords = Truncate(dto.QuestionKeywords, 500, string.Empty);
        item.AnswerText = Truncate(dto.AnswerText, 4000, string.Empty);
        await _context.SaveChangesAsync();
        await _cacheStore.EvictByTagAsync("public-content", default);
        return Ok(item);
    }

    [HttpDelete("qa/{id}")]
    [AdminAuthorize]
    public async Task<IActionResult> DeleteQa(string id)
    {
        var item = await _context.ChatbotQas.FindAsync(id);
        if (item == null) return NotFound();

        _context.ChatbotQas.Remove(item);
        await _context.SaveChangesAsync();
        await _cacheStore.EvictByTagAsync("public-content", default);
        return Ok(new { success = true });
    }

    // --- Chat Settings ---
    [HttpGet("settings")]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<IActionResult> GetSettings()
    {
        var record = await _context.WebsiteContents.AsNoTracking().FirstOrDefaultAsync(x => x.Key == "system_chatSettings");
        if (record == null)
        {
            return Ok(new { isLiveSupportActive = true });
        }
        return Content(record.DataJson, "application/json");
    }

    [HttpPost("settings")]
    [AdminAuthorize]
    public async Task<IActionResult> SaveSettings([FromBody] JsonElement body)
    {
        var record = await _context.WebsiteContents.FindAsync("system_chatSettings");
        var jsonStr = body.GetRawText();
        if (record == null)
        {
            record = new WebsiteContent
            {
                Key = "system_chatSettings",
                DataJson = jsonStr,
                UpdatedAt = DateTime.UtcNow
            };
            _context.WebsiteContents.Add(record);
        }
        else
        {
            record.DataJson = jsonStr;
            record.UpdatedAt = DateTime.UtcNow;
        }
        await _context.SaveChangesAsync();
        await _cacheStore.EvictByTagAsync("public-content", default);
        return Ok(new { success = true });
    }

    private static string Truncate(string? value, int maxLen, string fallback)
    {
        if (string.IsNullOrWhiteSpace(value)) return fallback;
        var trimmed = value.Trim();
        return trimmed.Length <= maxLen ? trimmed : trimmed.Substring(0, maxLen);
    }
}
