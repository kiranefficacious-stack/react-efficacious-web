using Efficacious.Api.Data;
using Efficacious.Api.Models;
using Efficacious.Api.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;

namespace Efficacious.Api.Controllers;

[Route("[controller]")]
[ApiController]
public class ContactController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IOutputCacheStore _cacheStore;

    public ContactController(AppDbContext context, IOutputCacheStore cacheStore)
    {
        _context = context;
        _cacheStore = cacheStore;
    }

    [HttpGet]
    [OutputCache(PolicyName = "PublicContent")]
    public async Task<ActionResult<Contact>> GetContact()
    {
        var contact = await _context.Contacts.AsNoTracking().FirstOrDefaultAsync();
        if (contact == null)
        {
            return NotFound();
        }
        return contact;
    }

    [HttpPost]
    [AdminAuthorize]
    public async Task<ActionResult<Contact>> PostContact(Contact contact)
    {
        var existing = await _context.Contacts.FirstOrDefaultAsync();
        if (existing != null)
        {
            existing.Address = contact.Address;
            existing.Phone = contact.Phone;
            existing.Email = contact.Email;
            existing.SocialLinks = contact.SocialLinks;
            existing.Website = contact.Website;
            await _context.SaveChangesAsync();
            await _cacheStore.EvictByTagAsync("public-content", default);
            return Ok(existing);
        }
        else
        {
            _context.Contacts.Add(contact);
            await _context.SaveChangesAsync();
            await _cacheStore.EvictByTagAsync("public-content", default);
            return CreatedAtAction("GetContact", new { id = contact.Id }, contact);
        }
    }
}
