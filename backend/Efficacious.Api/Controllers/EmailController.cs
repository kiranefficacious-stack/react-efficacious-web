using System.Net.Mail;
using Efficacious.Api.Data;
using Efficacious.Api.Models;
using Efficacious.Api.Security;
using Efficacious.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace Efficacious.Api.Controllers;

[ApiController]
public class EmailController : ControllerBase
{
    private readonly EmailService _emailService;
    private readonly AppDbContext _context;
    private readonly ILogger<EmailController> _logger;

    public EmailController(EmailService emailService, AppDbContext context, ILogger<EmailController> logger)
    {
        _emailService = emailService;
        _context = context;
        _logger = logger;
    }

    [HttpGet("/api/send-email")]
    [HttpGet("/send-email")]
    public IActionResult GetStatus()
    {
        return Ok(new
        {
            status = "active",
            service = "Efficacious Mailer API",
            server = ".NET ASP.NET Core (Efficacious.Api)",
            message = "Endpoint is online and ready to receive POST submissions."
        });
    }

    [HttpGet("/api/inquiries")]
    [HttpGet("/inquiries")]
    [AdminAuthorize]
    public async Task<IActionResult> GetInquiries()
    {
        var inquiries = await _context.ContactInquiries.AsNoTracking().OrderByDescending(i => i.CreatedAt).Take(500).ToListAsync();
        return Ok(inquiries);
    }

    [HttpGet("/api/careers")]
    [HttpGet("/careers")]
    [AdminAuthorize]
    public async Task<IActionResult> GetCareerApplications()
    {
        var apps = await _context.CareerApplications.AsNoTracking().OrderByDescending(a => a.CreatedAt).Take(500).ToListAsync();
        return Ok(apps);
    }

    [HttpDelete("/api/inquiries/{id:int}")]
    [HttpDelete("/inquiries/{id:int}")]
    [AdminAuthorize]
    public async Task<IActionResult> DeleteInquiry(int id)
    {
        var item = await _context.ContactInquiries.FindAsync(id);
        if (item == null) return NotFound(new { error = "Inquiry not found." });
        _context.ContactInquiries.Remove(item);
        await _context.SaveChangesAsync();
        return Ok(new { success = true });
    }

    [HttpDelete("/api/careers/{id:int}")]
    [HttpDelete("/careers/{id:int}")]
    [AdminAuthorize]
    public async Task<IActionResult> DeleteCareerApplication(int id)
    {
        var item = await _context.CareerApplications.FindAsync(id);
        if (item == null) return NotFound(new { error = "Application not found." });
        _context.CareerApplications.Remove(item);
        await _context.SaveChangesAsync();
        return Ok(new { success = true });
    }

    [HttpPost("/api/send-email")]
    [HttpPost("/send-email")]
    [EnableRateLimiting("email")]
    [RequestSizeLimit(15 * 1024 * 1024)] // 15 MB max (resumes/attachments)
    public async Task<IActionResult> SendEmail([FromBody] EmailRequest? request)
    {
        if (request == null)
        {
            return BadRequest(new EmailResponse { Success = false, Error = "Invalid submission payload." });
        }

        var email = (request.Email ?? string.Empty).Trim();
        if (email.Equals("kiran.efficacious.co.in", StringComparison.OrdinalIgnoreCase))
        {
            email = "kiran@efficacious.co.in";
        }

        if (string.IsNullOrWhiteSpace(email) || email.Length > 200 || !MailAddress.TryCreate(email, out _))
        {
            return BadRequest(new EmailResponse { Success = false, Error = "Please provide a valid email address." });
        }

        if ((request.Message?.Length ?? 0) > 15000)
        {
            return BadRequest(new EmailResponse { Success = false, Error = "Message exceeds maximum allowed length." });
        }

        // 1. Save to Database
        try
        {
            var isCareer = string.Equals(request.Type, "career", StringComparison.OrdinalIgnoreCase);
            if (isCareer)
            {
                var app = new CareerApplication
                {
                    Name = Truncate(request.Name ?? $"{request.FirstName} {request.LastName}".Trim(), 200),
                    Email = email,
                    Mobile = Truncate(request.Mobile ?? request.Phone ?? string.Empty, 40),
                    Address = Truncate(request.Address ?? request.City ?? string.Empty, 300),
                    Position = Truncate(request.Position ?? "Open Role", 150),
                    Message = Truncate(request.Message ?? string.Empty, 10000),
                    ResumeName = Truncate(Path.GetFileName(request.ResumeName ?? string.Empty), 180),
                    ResumeSize = Truncate(request.ResumeSize ?? string.Empty, 40),
                    CreatedAt = DateTime.UtcNow
                };
                _context.CareerApplications.Add(app);
                await _context.SaveChangesAsync();
            }
            else
            {
                var org = (request.Company ?? request.SchoolName ?? request.Restaurant ?? string.Empty).Trim();
                var loc = (request.Address ?? request.City ?? string.Empty).Trim();
                var combinedAddress = (!string.IsNullOrWhiteSpace(org) && !string.IsNullOrWhiteSpace(loc))
                    ? $"{org} ({loc})"
                    : (!string.IsNullOrWhiteSpace(loc) ? loc : org);

                var inquiry = new ContactInquiry
                {
                    Name = Truncate(request.Name ?? $"{request.FirstName} {request.LastName}".Trim(), 200),
                    Email = email,
                    Mobile = Truncate(request.Mobile ?? request.Phone ?? string.Empty, 40),
                    Address = Truncate(combinedAddress, 300),
                    Subject = Truncate(request.Subject ?? (request.Product != null ? $"Inquiry: {request.Product}" : "General Inquiry"), 250),
                    Message = Truncate(request.Message ?? string.Empty, 10000),
                    CreatedAt = DateTime.UtcNow
                };
                _context.ContactInquiries.Add(inquiry);
                await _context.SaveChangesAsync();
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to persist submission to database, proceeding to send email.");
        }

        // 2. Deliver Email via MailKit
        var result = await _emailService.SendEmailAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    private static string Truncate(string? value, int maxLen)
    {
        if (string.IsNullOrEmpty(value)) return string.Empty;
        return value.Length <= maxLen ? value : value.Substring(0, maxLen);
    }
}
