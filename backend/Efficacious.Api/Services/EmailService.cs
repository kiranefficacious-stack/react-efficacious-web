using System.Net;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Efficacious.Api.Models;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using SmtpClient = MailKit.Net.Smtp.SmtpClient;

namespace Efficacious.Api.Services;

public class EmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    private const string DefaultMasterSecret = "Efficacious@Secure2026!Key#9876";
    private const string DefaultFallbackEncryptedPass = "enc:v1:663f01195bfc68e71a9d9719:2f23ccc527e680935b8e862bedc861b2:53eb399d182ae65d1b320b8c41fc5b2e";
    private const string DefaultSmtpUser = "info@efficacious.co.in";
    private const string DefaultRecipient = "info@efficacious.co.in";
    private const string DefaultSmtpHost = "smtpout.secureserver.net";

    private static readonly HashSet<string> AllowedAttachmentExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".pdf", ".doc", ".docx", ".txt", ".rtf", ".png", ".jpg", ".jpeg"
    };
    private const int MaxDecodedAttachmentBytes = 10 * 1024 * 1024; // 10 MB

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    private static string CleanHeader(string? input, int maxLen = 200)
    {
        if (string.IsNullOrWhiteSpace(input)) return string.Empty;
        var cleaned = input.Replace("\r", " ").Replace("\n", " ").Replace("\0", "").Trim();
        return cleaned.Length <= maxLen ? cleaned : cleaned.Substring(0, maxLen);
    }

    private static string HtmlSafe(string? input) => WebUtility.HtmlEncode(input ?? string.Empty);

    public static string DecryptPassword(string cipherText, string secret)
    {
        if (string.IsNullOrWhiteSpace(cipherText) || !cipherText.StartsWith("enc:v1:"))
            return cipherText;

        try
        {
            var parts = cipherText.Split(':');
            if (parts.Length < 5) return cipherText;

            byte[] iv = Convert.FromHexString(parts[2]);
            byte[] authTag = Convert.FromHexString(parts[3]);
            byte[] encrypted = Convert.FromHexString(parts[4]);

            byte[] key = SHA256.HashData(Encoding.UTF8.GetBytes(secret));
            byte[] decrypted = new byte[encrypted.Length];

            using var aesGcm = new AesGcm(key, authTag.Length);
            aesGcm.Decrypt(iv, encrypted, authTag, decrypted);

            return Encoding.UTF8.GetString(decrypted);
        }
        catch
        {
            return cipherText;
        }
    }

    public async Task<EmailResponse> SendEmailAsync(EmailRequest request)
    {
        var fullName = CleanHeader(request.Name 
            ?? (!string.IsNullOrWhiteSpace(request.FirstName) && !string.IsNullOrWhiteSpace(request.LastName) 
                ? $"{request.FirstName} {request.LastName}" 
                : request.FirstName ?? request.LastName) 
            ?? "Prospective Client", 150);

        var email = CleanHeader(request.Email, 200);
        if (email.Equals("kiran.efficacious.co.in", StringComparison.OrdinalIgnoreCase))
        {
            email = "kiran@efficacious.co.in";
        }

        if (string.IsNullOrWhiteSpace(fullName) || string.IsNullOrWhiteSpace(email) || !MailAddress.TryCreate(email, out _))
        {
            return new EmailResponse
            {
                Success = false,
                Error = "Valid Name and Email are required."
            };
        }

        var contactPhone = CleanHeader(request.Mobile ?? request.Phone, 40);
        var orgName = CleanHeader(request.SchoolName ?? request.Restaurant ?? request.Company, 150);
        var location = CleanHeader(request.City ?? request.Address, 250);
        var safeMessage = (request.Message ?? string.Empty).Trim();
        if (safeMessage.Length > 10000) safeMessage = safeMessage.Substring(0, 10000);

        var isCareer = string.Equals(request.Type, "career", StringComparison.OrdinalIgnoreCase);
        var isProduct = !string.IsNullOrWhiteSpace(request.Product) 
            || string.Equals(request.Type, "product_contact", StringComparison.OrdinalIgnoreCase);

        string emailSubject;
        string emailText;
        string emailHtml;

        if (isCareer)
        {
            var pos = string.IsNullOrWhiteSpace(request.Position) ? "Open Role" : CleanHeader(request.Position, 120);
            var safeResumeName = Path.GetFileName(CleanHeader(request.ResumeName, 180));
            var safeResumeSize = CleanHeader(request.ResumeSize, 40);
            var cvTag = !string.IsNullOrWhiteSpace(safeResumeName) ? " [CV Attached]" : string.Empty;
            emailSubject = CleanHeader($"{fullName} <{email}> - Application: {pos}{cvTag}", 240);

            emailText = $"New Job Application Received:\n" +
                        $"--------------------------------------------------\n" +
                        $"Candidate Name:   {fullName}\n" +
                        $"Email Address:    {email}\n" +
                        $"Mobile Number:    {(string.IsNullOrWhiteSpace(contactPhone) ? "N/A" : contactPhone)}\n" +
                        $"Location / City:  {(string.IsNullOrWhiteSpace(location) ? "N/A" : location)}\n" +
                        $"Applied Position: {pos}\n" +
                        $"Resume:           {(!string.IsNullOrWhiteSpace(safeResumeName) ? safeResumeName : "None")}\n\n" +
                        $"Cover Letter / Notes:\n{(string.IsNullOrWhiteSpace(safeMessage) ? "No notes provided" : safeMessage)}\n" +
                        $"--------------------------------------------------\n" +
                        $"To: info@efficacious.co.in\nFrom: info@efficacious.co.in";

            emailHtml = $@"<div style=""font-family: Arial, sans-serif; max-width: 620px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;"">
  <div style=""border-bottom: 2px solid #E48100; padding-bottom: 12px; margin-bottom: 16px;"">
    <h2 style=""color: #0f172a; margin: 0; font-size: 20px;"">New Job Application</h2>
    <p style=""color: #64748b; font-size: 13px; margin: 4px 0 0 0;"">Received at: info@efficacious.co.in</p>
  </div>
  <table style=""width: 100%; border-collapse: collapse; font-size: 14px;"">
    <tr><td style=""padding: 8px 0; color: #64748b; width: 140px; font-weight: 600;"">Candidate:</td><td style=""padding: 8px 0; color: #0f172a; font-weight: bold;"">{HtmlSafe(fullName)}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Email:</td><td style=""padding: 8px 0; color: #0284c7;""><a href=""mailto:{HtmlSafe(email)}"" style=""color: #0284c7; text-decoration: none;"">{HtmlSafe(email)}</a></td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Phone:</td><td style=""padding: 8px 0; color: #0f172a;"">{(string.IsNullOrWhiteSpace(contactPhone) ? "Not provided" : HtmlSafe(contactPhone))}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Location:</td><td style=""padding: 8px 0; color: #0f172a;"">{(string.IsNullOrWhiteSpace(location) ? "Not specified" : HtmlSafe(location))}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Position:</td><td style=""padding: 8px 0; color: #d97706; font-weight: bold;"">{HtmlSafe(pos)}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Resume:</td><td style=""padding: 8px 0; color: #0f172a;"">{(!string.IsNullOrWhiteSpace(safeResumeName) ? $"<strong>{HtmlSafe(safeResumeName)}</strong> ({HtmlSafe(safeResumeSize)})" : "No file attached")}</td></tr>
  </table>
  <hr style=""border: 0; border-top: 1px solid #e2e8f0; margin: 16px 0;"" />
  <h4 style=""margin: 0 0 8px 0; color: #0f172a; font-size: 14px;"">Cover Letter / Notes:</h4>
  <div style=""background: #f8fafc; padding: 14px; border-radius: 8px; color: #334155; line-height: 1.6; border: 1px solid #e2e8f0; white-space: pre-wrap; font-size: 14px;"">{(string.IsNullOrWhiteSpace(safeMessage) ? "No notes provided" : HtmlSafe(safeMessage))}</div>
  <div style=""margin-top: 20px; font-size: 12px; color: #94a3b8; text-align: center;"">
    Sent from Efficacious Careers Application Form to info@efficacious.co.in via Efficacious.Api (.NET)
  </div>
</div>";
        }
        else if (isProduct)
        {
            var prodName = !string.IsNullOrWhiteSpace(request.Product) ? CleanHeader(request.Product, 120) : "Product";
            var subj = !string.IsNullOrWhiteSpace(request.Subject) ? CleanHeader(request.Subject, 150) : "Demo / Inquiry";
            var orgPrefix = !string.IsNullOrWhiteSpace(orgName) ? $"{orgName} - " : string.Empty;
            emailSubject = CleanHeader($"{fullName} <{email}> - [{prodName}] {orgPrefix}{subj}", 240);

            emailText = $"New {prodName} Inquiry Received:\n" +
                        $"--------------------------------------------------\n" +
                        $"Product:          {prodName}\n" +
                        $"Full Name:        {fullName}\n" +
                        $"Email Address:    {email}\n" +
                        $"Phone Number:     {(string.IsNullOrWhiteSpace(contactPhone) ? "N/A" : contactPhone)}\n" +
                        $"Organization:     {(string.IsNullOrWhiteSpace(orgName) ? "N/A" : orgName)}\n" +
                        $"City/Location:    {(string.IsNullOrWhiteSpace(location) ? "N/A" : location)}\n" +
                        $"Message / Notes:\n{(string.IsNullOrWhiteSpace(safeMessage) ? "No message provided" : safeMessage)}\n" +
                        $"--------------------------------------------------\n" +
                        $"To: info@efficacious.co.in\nFrom: info@efficacious.co.in";

            emailHtml = $@"<div style=""font-family: Arial, sans-serif; max-width: 620px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;"">
  <div style=""border-bottom: 2px solid #E48100; padding-bottom: 12px; margin-bottom: 16px;"">
    <div style=""display: inline-block; padding: 3px 10px; border-radius: 20px; background: #fff7ed; color: #c2410c; font-size: 12px; font-weight: bold; margin-bottom: 6px;"">{HtmlSafe(prodName)}</div>
    <h2 style=""color: #0f172a; margin: 0; font-size: 20px;"">New Product Inquiry / Demo Request</h2>
    <p style=""color: #64748b; font-size: 13px; margin: 4px 0 0 0;"">Received at: info@efficacious.co.in</p>
  </div>
  <table style=""width: 100%; border-collapse: collapse; font-size: 14px;"">
    <tr><td style=""padding: 8px 0; color: #64748b; width: 140px; font-weight: 600;"">Contact Person:</td><td style=""padding: 8px 0; color: #0f172a; font-weight: bold;"">{HtmlSafe(fullName)}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Email:</td><td style=""padding: 8px 0; color: #0284c7;""><a href=""mailto:{HtmlSafe(email)}"" style=""color: #0284c7; text-decoration: none;"">{HtmlSafe(email)}</a></td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Phone:</td><td style=""padding: 8px 0; color: #0f172a;"">{(string.IsNullOrWhiteSpace(contactPhone) ? "Not provided" : HtmlSafe(contactPhone))}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Organization:</td><td style=""padding: 8px 0; color: #0f172a;"">{(string.IsNullOrWhiteSpace(orgName) ? "Not specified" : HtmlSafe(orgName))}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Location:</td><td style=""padding: 8px 0; color: #0f172a;"">{(string.IsNullOrWhiteSpace(location) ? "Not specified" : HtmlSafe(location))}</td></tr>
  </table>
  <hr style=""border: 0; border-top: 1px solid #e2e8f0; margin: 16px 0;"" />
  <h4 style=""margin: 0 0 8px 0; color: #0f172a; font-size: 14px;"">Notes / Requirements:</h4>
  <div style=""background: #f8fafc; padding: 14px; border-radius: 8px; color: #334155; line-height: 1.6; border: 1px solid #e2e8f0; white-space: pre-wrap; font-size: 14px;"">{(string.IsNullOrWhiteSpace(safeMessage) ? "No message provided" : HtmlSafe(safeMessage))}</div>
  <div style=""margin-top: 20px; font-size: 12px; color: #94a3b8; text-align: center;"">
    Sent from Efficacious Website Product Demo Request to info@efficacious.co.in via Efficacious.Api (.NET)
  </div>
</div>";
        }
        else
        {
            var subj = !string.IsNullOrWhiteSpace(request.Subject) ? CleanHeader(request.Subject, 150) : "General Inquiry";
            emailSubject = CleanHeader($"{fullName} <{email}> - Website Contact: {subj}", 240);

            emailText = $"New Website Contact Form Submission:\n" +
                        $"--------------------------------------------------\n" +
                        $"Name:          {fullName}\n" +
                        $"Email Address: {email}\n" +
                        $"Mobile Number: {(string.IsNullOrWhiteSpace(contactPhone) ? "N/A" : contactPhone)}\n" +
                        $"Location/City: {(string.IsNullOrWhiteSpace(location) ? "N/A" : location)}\n" +
                        $"Subject:       {subj}\n\n" +
                        $"Message:\n{(string.IsNullOrWhiteSpace(safeMessage) ? "No message provided" : safeMessage)}\n" +
                        $"--------------------------------------------------\n" +
                        $"To: info@efficacious.co.in\nFrom: info@efficacious.co.in";

            emailHtml = $@"<div style=""font-family: Arial, sans-serif; max-width: 620px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;"">
  <div style=""border-bottom: 2px solid #E48100; padding-bottom: 12px; margin-bottom: 16px;"">
    <h2 style=""color: #0f172a; margin: 0; font-size: 20px;"">New Website Contact Message</h2>
    <p style=""color: #64748b; font-size: 13px; margin: 4px 0 0 0;"">Received at: info@efficacious.co.in</p>
  </div>
  <table style=""width: 100%; border-collapse: collapse; font-size: 14px;"">
    <tr><td style=""padding: 8px 0; color: #64748b; width: 140px; font-weight: 600;"">Name:</td><td style=""padding: 8px 0; color: #0f172a; font-weight: bold;"">{HtmlSafe(fullName)}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Email:</td><td style=""padding: 8px 0; color: #0284c7;""><a href=""mailto:{HtmlSafe(email)}"" style=""color: #0284c7; text-decoration: none;"">{HtmlSafe(email)}</a></td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Phone:</td><td style=""padding: 8px 0; color: #0f172a;"">{(string.IsNullOrWhiteSpace(contactPhone) ? "Not provided" : HtmlSafe(contactPhone))}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Location:</td><td style=""padding: 8px 0; color: #0f172a;"">{(string.IsNullOrWhiteSpace(location) ? "Not specified" : HtmlSafe(location))}</td></tr>
    <tr><td style=""padding: 8px 0; color: #64748b; font-weight: 600;"">Subject:</td><td style=""padding: 8px 0; color: #0f172a;"">{HtmlSafe(subj)}</td></tr>
  </table>
  <hr style=""border: 0; border-top: 1px solid #e2e8f0; margin: 16px 0;"" />
  <h4 style=""margin: 0 0 8px 0; color: #0f172a; font-size: 14px;"">Message Content:</h4>
  <div style=""background: #f8fafc; padding: 14px; border-radius: 8px; color: #334155; line-height: 1.6; border: 1px solid #e2e8f0; white-space: pre-wrap; font-size: 14px;"">{(string.IsNullOrWhiteSpace(safeMessage) ? "No message provided" : HtmlSafe(safeMessage))}</div>
</div>";
        }

        var message = new MimeMessage();
        var smtpUser = _configuration["Smtp:User"] ?? DefaultSmtpUser;
        var recipient = _configuration["Smtp:Recipient"] ?? DefaultRecipient;
        var host = _configuration["Smtp:Host"] ?? DefaultSmtpHost;
        var port = int.TryParse(_configuration["Smtp:Port"], out var p) ? p : 465;

        var secret = _configuration["Smtp:Secret"] ?? DefaultMasterSecret;
        var configuredPass = _configuration["Smtp:Pass"] ?? DefaultFallbackEncryptedPass;
        var smtpPass = DecryptPassword(configuredPass, secret);

        message.From.Add(new MailboxAddress("Efficacious Website", smtpUser));
        message.To.Add(new MailboxAddress("Efficacious Team", recipient));
        message.ReplyTo.Add(new MailboxAddress(fullName, email));
        message.Subject = emailSubject;

        var bodyBuilder = new BodyBuilder
        {
            TextBody = emailText,
            HtmlBody = emailHtml
        };

        if (!string.IsNullOrWhiteSpace(request.ResumeDataUrl) && !string.IsNullOrWhiteSpace(request.ResumeName))
        {
            try
            {
                var safeFileName = Path.GetFileName(CleanHeader(request.ResumeName, 180));
                var ext = Path.GetExtension(safeFileName);
                if (string.IsNullOrWhiteSpace(ext) || !AllowedAttachmentExtensions.Contains(ext))
                {
                    _logger.LogWarning("Rejected unsafe attachment extension: {FileName}", safeFileName);
                }
                else
                {
                    var commaIdx = request.ResumeDataUrl.IndexOf(',');
                    if (commaIdx > 0)
                    {
                        var meta = request.ResumeDataUrl.Substring(0, commaIdx);
                        var base64Data = request.ResumeDataUrl.Substring(commaIdx + 1);
                        var mimeMatch = Regex.Match(meta, @"^data:(?<type>[^;]+);base64");
                        var mimeType = mimeMatch.Success ? mimeMatch.Groups["type"].Value : "application/octet-stream";
                        var fileBytes = Convert.FromBase64String(base64Data);

                        if (fileBytes.Length > MaxDecodedAttachmentBytes)
                        {
                            _logger.LogWarning("Rejected oversized attachment ({Bytes} bytes)", fileBytes.Length);
                        }
                        else
                        {
                            var contentType = ContentType.Parse(mimeType);
                            bodyBuilder.Attachments.Add(safeFileName, fileBytes, contentType);
                            _logger.LogInformation("Successfully attached resume {FileName} ({Bytes} bytes)", safeFileName, fileBytes.Length);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to decode resume attachment: {FileName}", request.ResumeName);
            }
        }

        message.Body = bodyBuilder.ToMessageBody();

        using var client = new SmtpClient();
        client.Timeout = 15000;

        try
        {
            _logger.LogInformation("Connecting to SMTP {Host}:{Port} with SSL...", host, port);
            await client.ConnectAsync(host, port, SecureSocketOptions.SslOnConnect);
            await client.AuthenticateAsync(smtpUser, smtpPass);
            await client.SendAsync(message);

            await TrySendUserConfirmationAsync(client, smtpUser, recipient, fullName, email, contactPhone, request);

            await client.DisconnectAsync(true);

            _logger.LogInformation("Email sent successfully to {Recipient} for {FullName}", recipient, fullName);
            return new EmailResponse
            {
                Success = true,
                Message = $"Email delivered successfully to {recipient}."
            };
        }
        catch (Exception exSsl)
        {
            _logger.LogWarning(exSsl, "SSL Port 465 failed, attempting TLS port 587 fallback...");
            try
            {
                if (client.IsConnected) await client.DisconnectAsync(false);
                await client.ConnectAsync(host, 587, SecureSocketOptions.StartTls);
                await client.AuthenticateAsync(smtpUser, smtpPass);
                await client.SendAsync(message);

                await TrySendUserConfirmationAsync(client, smtpUser, recipient, fullName, email, contactPhone, request);

                await client.DisconnectAsync(true);

                return new EmailResponse
                {
                    Success = true,
                    Message = $"Email delivered successfully to {recipient}."
                };
            }
            catch (Exception exTls)
            {
                _logger.LogError(exTls, "Both Port 465 and Port 587 delivery failed");
                return new EmailResponse
                {
                    Success = false,
                    Error = "Unable to deliver email at the moment. Please try again later or email info@efficacious.co.in."
                };
            }
        }
    }

    private async Task TrySendUserConfirmationAsync(SmtpClient client, string smtpUser, string recipient, string fullName, string email, string contactPhone, EmailRequest request)
    {
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@') || email.Equals(recipient, StringComparison.OrdinalIgnoreCase))
            return;

        try
        {
            bool isCareer = (request.Type?.Equals("career", StringComparison.OrdinalIgnoreCase) ?? false) || !string.IsNullOrWhiteSpace(request.Position);
            bool isProduct = !string.IsNullOrWhiteSpace(request.Product) || (request.Type?.Equals("product_contact", StringComparison.OrdinalIgnoreCase) ?? false);
            string prodName = CleanHeader(request.Product ?? (request.Type?.Equals("product_contact", StringComparison.OrdinalIgnoreCase) ?? false ? "Smart ERP Solution" : ""), 120);
            string orgName = CleanHeader(request.SchoolName ?? request.Restaurant ?? request.Company, 150);
            string safePos = string.IsNullOrWhiteSpace(request.Position) ? "Open Role" : CleanHeader(request.Position, 120);
            string safeResume = Path.GetFileName(CleanHeader(request.ResumeName, 180));
            string safeSubject = CleanHeader(request.Subject, 150);
            string safeTime = CleanHeader(request.Time, 80);

            string userSubject;
            string userHeading;
            string userGreetingText;
            string userWaitMessage;
            string userSummaryHtml;
            string userPlainText;

            if (isCareer)
            {
                userSubject = CleanHeader($"Application Received: {safePos} - Efficacious India", 200);
                userHeading = "Job Application Received";
                userGreetingText = $"Thank you for applying for the position of <strong>{HtmlSafe(safePos)}</strong> at Efficacious India Limited. We have received your application{(string.IsNullOrWhiteSpace(safeResume) ? "" : $" and resume (<strong>{HtmlSafe(safeResume)}</strong>)")}.";
                userWaitMessage = $"Our talent acquisition team is reviewing your profile and credentials. If your qualifications match our current openings, our HR team will contact you at <strong>{(string.IsNullOrWhiteSpace(contactPhone) ? "your contact number" : HtmlSafe(contactPhone))}</strong> to schedule an interview.";
                userSummaryHtml = $@"
                  <tr><td style=""padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;"">Position Applied:</td><td style=""padding: 6px 0; color: #E48100; font-weight: bold;"">{HtmlSafe(safePos)}</td></tr>
                  <tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Candidate:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(fullName)}</td></tr>
                  <tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Email:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(email)}</td></tr>
                  {(string.IsNullOrWhiteSpace(contactPhone) ? "" : $@"<tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Mobile:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(contactPhone)}</td></tr>")}
                  {(string.IsNullOrWhiteSpace(safeResume) ? "" : $@"<tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Resume:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(safeResume)}</td></tr>")}";
                userPlainText = $"Dear {fullName},\n\nThank you for applying for {safePos} at Efficacious India Limited. Our HR team is reviewing your profile and will contact you soon at {(string.IsNullOrWhiteSpace(contactPhone) ? email : contactPhone)}.\n\nWarm regards,\nEfficacious India Limited";
            }
            else if (isProduct)
            {
                userSubject = CleanHeader($"We've Received Your Demo Request for {prodName} - Efficacious India", 200);
                userHeading = "Demo Request Received";
                userGreetingText = $"Thank you for your interest in <strong>{HtmlSafe(prodName)}</strong>. We have received your request{(string.IsNullOrWhiteSpace(orgName) ? "" : $" for <strong>{HtmlSafe(orgName)}</strong>")}.";
                userWaitMessage = $"Our product specialist will reach out to you at <strong>{(string.IsNullOrWhiteSpace(contactPhone) ? "your contact number" : HtmlSafe(contactPhone))}</strong>{(string.IsNullOrWhiteSpace(safeTime) ? " within 2 business hours" : $" during your preferred time ({HtmlSafe(safeTime)})")} to schedule your personalized live walkthrough.";
                userSummaryHtml = $@"
                  <tr><td style=""padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;"">Product:</td><td style=""padding: 6px 0; color: #E48100; font-weight: bold;"">{HtmlSafe(prodName)}</td></tr>
                  <tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Contact:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(fullName)}</td></tr>
                  {(string.IsNullOrWhiteSpace(orgName) ? "" : $@"<tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Organization:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(orgName)}</td></tr>")}
                  {(string.IsNullOrWhiteSpace(contactPhone) ? "" : $@"<tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Phone:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(contactPhone)}</td></tr>")}";
                userPlainText = $"Dear {fullName},\n\nThank you for requesting a demo of {prodName}. Our team will contact you soon at {(string.IsNullOrWhiteSpace(contactPhone) ? email : contactPhone)} to schedule your demo.\n\nWarm regards,\nEfficacious India Limited";
            }
            else
            {
                userSubject = "We've Received Your Inquiry - Efficacious India Limited";
                userHeading = "Inquiry Received";
                userGreetingText = $"Thank you for contacting Efficacious India Limited. We have received your message{(string.IsNullOrWhiteSpace(safeSubject) ? "" : $" regarding <strong>{HtmlSafe(safeSubject)}</strong>")}.";
                userWaitMessage = $"Our support and solutions team has received your inquiry. A representative will review your message and contact you at <strong>{(string.IsNullOrWhiteSpace(contactPhone) ? HtmlSafe(email) : HtmlSafe(contactPhone))}</strong> shortly.";
                userSummaryHtml = $@"
                  <tr><td style=""padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;"">Name:</td><td style=""padding: 6px 0; color: #0f172a; font-weight: bold;"">{HtmlSafe(fullName)}</td></tr>
                  <tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Email:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(email)}</td></tr>
                  {(string.IsNullOrWhiteSpace(contactPhone) ? "" : $@"<tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Phone:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(contactPhone)}</td></tr>")}
                  {(string.IsNullOrWhiteSpace(safeSubject) ? "" : $@"<tr><td style=""padding: 6px 0; color: #64748b; font-weight: 600;"">Subject:</td><td style=""padding: 6px 0; color: #0f172a;"">{HtmlSafe(safeSubject)}</td></tr>")}";
                userPlainText = $"Dear {fullName},\n\nThank you for reaching out to Efficacious India Limited. We have received your inquiry and our team will contact you soon at {(string.IsNullOrWhiteSpace(contactPhone) ? email : contactPhone)}.\n\nWarm regards,\nEfficacious India Limited";
            }

            var userMsg = new MimeMessage();
            userMsg.From.Add(new MailboxAddress("Efficacious Team", smtpUser));
            userMsg.To.Add(new MailboxAddress(fullName, email));
            if (email.Equals("kiran@efficacious.co.in", StringComparison.OrdinalIgnoreCase))
            {
                userMsg.Cc.Add(new MailboxAddress("Kiran (Gmail)", "kiran.efficacious@gmail.com"));
            }
            userMsg.ReplyTo.Add(new MailboxAddress("Efficacious Support", recipient));
            userMsg.Subject = userSubject;

            var userHtml = $@"<div style=""font-family: Arial, sans-serif; max-width: 600px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;"">
  <div style=""border-bottom: 2px solid #E48100; padding-bottom: 12px; margin-bottom: 16px;"">
    <h2 style=""color: #0f172a; margin: 0; font-size: 20px;"">{HtmlSafe(userHeading)}</h2>
    <p style=""color: #64748b; font-size: 13px; margin: 4px 0 0 0;"">Efficacious India Limited</p>
  </div>
  <p style=""font-size: 14px; color: #334155; line-height: 1.6;"">Dear <strong>{HtmlSafe(fullName)}</strong>,</p>
  <p style=""font-size: 14px; color: #334155; line-height: 1.6;"">{userGreetingText}</p>
  <div style=""background: #fff7ed; border-left: 4px solid #E48100; padding: 14px; margin: 16px 0; border-radius: 4px;"">
    <p style=""margin: 0; font-size: 13px; color: #9a3412; font-weight: bold;"">Please wait, our team will contact you soon!</p>
    <p style=""margin: 4px 0 0 0; font-size: 13px; color: #7c2d12;"">{userWaitMessage}</p>
  </div>
  <table style=""width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px;"">
    {userSummaryHtml}
  </table>
  <p style=""font-size: 13px; color: #64748b; line-height: 1.6; margin-top: 16px;"">If you have any questions or need immediate assistance, feel free to reply directly to this email or call our team at <strong>+91 84549 43806</strong>.</p>
  <div style=""margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8;"">
    Warm regards,<br/>
    <strong>Efficacious India Limited Team</strong><br/>
    <a href=""https://efficacious.co.in"" style=""color: #E48100; text-decoration: none;"">https://efficacious.co.in</a>
  </div>
</div>";

            userMsg.Body = new BodyBuilder
            {
                TextBody = userPlainText,
                HtmlBody = userHtml
            }.ToMessageBody();

            await client.SendAsync(userMsg);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to send user confirmation email copy to {Email}", email);
        }
    }
}
