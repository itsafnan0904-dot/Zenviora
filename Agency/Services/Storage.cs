using Microsoft.Data.Sqlite;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Security.Cryptography;
using System.Globalization;

public record Post(string Title, string Category, string Slug, string Summary, string Body,
                   string Seo="", string Description="", string Date="")
{
    [JsonIgnore] public string DisplayDate => DateOnly.Parse(Date, CultureInfo.InvariantCulture).ToString("dd MMM yyyy", CultureInfo.InvariantCulture);
    [JsonIgnore] public int Minutes => Math.Max(1, (Body.Split((char[]?)null,StringSplitOptions.RemoveEmptyEntries).Length+199)/200);
}
public record Inquiry(string Name, string? Phone, string Email, string Service, string Message);

public class Storage
{
    readonly string folder;
    readonly JsonSerializerOptions json = new(JsonSerializerDefaults.Web);
    public string OwnerKey { get; }
    public string[] Routes { get; }

    public Storage(IWebHostEnvironment env, IConfiguration config)
    {
        folder = config["DataFolder"] ?? Path.Combine(env.ContentRootPath,"App_Data");
        Directory.CreateDirectory(folder);
        var keyFile = Path.Combine(folder,"blog-owner-key.txt");
        if (!File.Exists(keyFile)) File.WriteAllText(keyFile, Convert.ToHexString(RandomNumberGenerator.GetBytes(32)));
        OwnerKey = config["BlogKey"] ?? File.ReadAllText(keyFile).Trim();
        string Load(string file) => File.ReadAllText(Path.Combine(env.ContentRootPath,"Data",file));
        Routes = JsonSerializer.Deserialize<string[]>(Load("routes.json"))!;
        using var db = Open("articles");
        using var command = db.CreateCommand();
        command.CommandText = "CREATE TABLE IF NOT EXISTS posts(slug TEXT UNIQUE,data TEXT NOT NULL)";
        command.ExecuteNonQuery();
        if (Posts().Count == 0)
            foreach (var post in JsonSerializer.Deserialize<Post[]>(Load("articles.json"),json)!.Reverse())
                Publish(post);
        using var inbox = Open("inquiries");
        using var init = inbox.CreateCommand();
        init.CommandText = "CREATE TABLE IF NOT EXISTS inquiries(id INTEGER PRIMARY KEY,data TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP,sent INTEGER DEFAULT 0,confirmed INTEGER DEFAULT 0)";
        init.ExecuteNonQuery();
    }

    public SqliteConnection Open(string name)
    {
        var db = new SqliteConnection(new SqliteConnectionStringBuilder {DataSource=Path.Combine(folder,name+".sqlite3")}.ToString());
        db.Open();
        return db;
    }

    public List<Post> Posts()
    {
        using var db = Open("articles");
        using var command = db.CreateCommand();
        command.CommandText = "SELECT data FROM posts ORDER BY rowid DESC";
        using var reader = command.ExecuteReader();
        var posts = new List<Post>();
        while(reader.Read()) posts.Add(JsonSerializer.Deserialize<Post>(reader.GetString(0),json)!);
        return posts;
    }

    public void Publish(Post post)
    {
        using var db = Open("articles");
        using var command = db.CreateCommand();
        command.CommandText = "INSERT INTO posts(slug,data) VALUES($slug,$data)";
        command.Parameters.AddWithValue("$slug",post.Slug);
        command.Parameters.AddWithValue("$data",JsonSerializer.Serialize(post,json));
        command.ExecuteNonQuery();
    }

    public long Save(Inquiry q)
    {
        using var db = Open("inquiries");
        using var tx = db.BeginTransaction();
        using var command = db.CreateCommand();
        command.Transaction = tx;
        command.CommandText = "SELECT count(*) FROM inquiries WHERE created>datetime('now','-10 minutes') AND json_extract(data,'$[2]')=$email COLLATE NOCASE";
        command.Parameters.AddWithValue("$email",q.Email);
        if ((long)command.ExecuteScalar()! >= 4) return 0;
        command.CommandText = "INSERT INTO inquiries(data) VALUES($data);SELECT last_insert_rowid()";
        command.Parameters.AddWithValue("$data",JsonSerializer.Serialize(new[]{q.Name,q.Phone??"",q.Email,q.Service,q.Message}));
        var id = (long)command.ExecuteScalar()!;
        tx.Commit();
        return id;
    }
}
