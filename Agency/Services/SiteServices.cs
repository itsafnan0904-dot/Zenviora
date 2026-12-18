public static class SiteServices
{
    public static IReadOnlyList<(string Slug, string Name)> All { get; } = new (string, string)[]
    {
        ("web-development", "Web Development"),
        ("crm", "CRM Systems"),
        ("software-development", "Software Development"),
        ("saas-development", "SaaS Development"),
        ("ai-agents", "AI Agents"),
        ("business-automation", "Business Automation"),
        ("e-commerce-development", "E-Commerce Development")
    };
}
