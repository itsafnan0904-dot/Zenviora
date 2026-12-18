using System.Text.RegularExpressions;
using System.Security.Cryptography;
using System.Text;
using System.Xml.Linq;
using Microsoft.Data.Sqlite;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorPages();
builder.Services.AddSingleton<Storage>();
builder.Services.AddHostedService<MailQueue>();
var app = builder.Build();
app.UseStaticFiles();
app.MapRazorPages();
app.MapGet("/robots.txt",(HttpRequest r)=> Results.Text($"User-agent: *\nAllow: /\nSitemap: {SiteUrls.Base(r)}/sitemap.xml"));
app.MapGet("/sitemap.xml",(HttpRequest r,Storage store)=>{
    XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";
    var paths = store.Routes.Concat(store.Posts().Select(p=>"/blog/"+p.Slug));
    return Results.Text(new XElement(ns+"urlset",paths.Select(path=>new XElement(ns+"url",new XElement(ns+"loc",SiteUrls.Base(r)+path)))).ToString(),"application/xml");
});
app.MapPost("/api/blog", (Post post, HttpRequest request, Storage store) => {
    var header=request.Headers.Authorization.ToString();
    if (string.IsNullOrWhiteSpace(store.OwnerKey) || !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(header),Encoding.UTF8.GetBytes("Bearer "+store.OwnerKey)))
        return Results.Json(new {error="Enter the correct owner key to publish."},statusCode:403);
    bool Invalid(string? value,int limit)=>string.IsNullOrWhiteSpace(value)||value.Length>limit;
    if(Invalid(post.Title,140)||Invalid(post.Category,50)||Invalid(post.Slug,110)||Invalid(post.Summary,320)||Invalid(post.Body,60000)
        ||post.Seo?.Length>100||post.Description?.Length>200||!Regex.IsMatch(post.Slug,@"^[a-z0-9]+(-[a-z0-9]+)*\z"))
        return Results.BadRequest(new {error="Check required fields, lengths and URL format."});
    try { store.Publish(post with { Date=DateTime.UtcNow.ToString("yyyy-MM-dd") }); }
    catch(SqliteException e) when(e.SqliteErrorCode==19){return Results.Conflict(new {error="This URL is taken."});}
    return Results.Json(new {path="/blog/"+post.Slug},statusCode:201);
});
app.MapPost("/api/contact",(Inquiry q,Storage store,IConfiguration config)=>{
    if(string.IsNullOrWhiteSpace(q.Name)||q.Name.Length>100||string.IsNullOrWhiteSpace(q.Email)||q.Email.Length>254||
       !Regex.IsMatch(q.Email,@"^[a-zA-Z0-9._%+'-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\z")||
       (!string.IsNullOrEmpty(q.Phone)&&(!Regex.IsMatch(q.Phone,@"^\+?[0-9 ()-]{7,24}\z")||q.Phone.Count(char.IsDigit) is <7 or >15))||
       !(q.Service == "Other" || SiteServices.All.Any(service => service.Name == q.Service))||string.IsNullOrWhiteSpace(q.Message)||q.Message.Length>20000||
       q.Message.Split((char[]?)null,StringSplitOptions.RemoveEmptyEntries).Length>500)
        return Results.BadRequest(new {error="Check your name, email, phone, service and 500-word limit."});
    var id=store.Save(q);
    if(id==0)return Results.Json(new {error="Please wait before sending another inquiry."},statusCode:429);
    MailQueue.Wake();
    return Results.Json(new {id,queued=!string.IsNullOrEmpty(config["Mail:Password"])},statusCode:201);
});
app.Run();

public static class SiteUrls
{
    public static string Base(HttpRequest r) => (r.HttpContext.RequestServices.GetRequiredService<IConfiguration>()["SiteUrl"] ?? $"{r.Scheme}://{r.Host}").TrimEnd('/');
}
