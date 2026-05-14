using System.Text.RegularExpressions;

namespace ELearning.Application.Common.Helper;

public static class FieldsetParser
{
    private static readonly Regex FieldsetRegex = new Regex(@"fields\[(\w+)\]", RegexOptions.Compiled | RegexOptions.IgnoreCase);

    /**
     * Parse query parameters into a dictionary of fieldsets.
     * Example: ?fields[course]=title,subtitle&fields[instructor]=fullName
     * Result: { "course": ["title", "subtitle"], "instructor": ["fullName"] }
     */
    public static Dictionary<string, List<string>> Parse(IDictionary<string, string> queryParams, string defaultEntity = "default")
    {
        var result = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);

        foreach (var param in queryParams)
        {
            var match = FieldsetRegex.Match(param.Key);
            if (match.Success)
            {
                var entityName = match.Groups[1].Value;
                var fields = param.Value.Split(',').Select(f => f.Trim()).Where(f => !string.IsNullOrEmpty(f)).ToList();
                result[entityName] = fields;
            }
            else if (param.Key.Equals("fields", StringComparison.OrdinalIgnoreCase))
            {
                // Hỗ trợ cú pháp cũ ?fields=a,b,c
                var fields = param.Value.Split(',').Select(f => f.Trim()).Where(f => !string.IsNullOrEmpty(f)).ToList();
                result[defaultEntity] = fields;
            }
        }

        return result;
    }
}

