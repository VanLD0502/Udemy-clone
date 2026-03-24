
using System.Dynamic;
using System.Reflection;
using System.Text.Json;

namespace ELearning.Application.Common.Helper;

public static class DataShaper<T>
{
    public static IDictionary<string, object> ShapeData(T source, IEnumerable<string> fields)
    {
        var result = new ExpandoObject() as IDictionary<string, object>;
        var policy = JsonNamingPolicy.CamelCase;

        foreach (var field in fields)
        {
            var property = source!.GetType().GetProperty(
                field,
                BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance
            );

            if (property == null) continue;

            var value = property.GetValue(source);

            var camelCaseName = policy.ConvertName(property.Name);

            result.Add(camelCaseName, value!);
        }

        return result;
    }
}
