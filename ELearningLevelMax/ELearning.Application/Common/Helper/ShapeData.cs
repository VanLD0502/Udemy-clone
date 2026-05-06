
using System.Dynamic;
using System.Reflection;
using System.Text.Json;

namespace ELearning.Application.Common.Helper;

public static class DataShaper<T>
{
    public static object ShapeData(T source, Dictionary<string, List<string>> fieldsets, string currentEntity = "default")
    {
        if (source == null) return null!;

        // Nếu là một tập hợp, xử lý từng item
        if (source is System.Collections.IEnumerable enumerable && !(source is string))
        {
            var list = new System.Collections.Generic.List<object>();
            foreach (var item in enumerable)
            {
                // Lấy kiểu dữ liệu thực tế của item trong list
                var itemType = item.GetType().Name.ToLower();
                list.Add(ShapeSingleObject(item, fieldsets, itemType));
            }
            return list;
        }

        return ShapeSingleObject(source, fieldsets, currentEntity);
    }

    private static IDictionary<string, object> ShapeSingleObject(object source, Dictionary<string, List<string>> fieldsets, string entityName)
    {
        var result = new ExpandoObject() as IDictionary<string, object>;
        var policy = JsonNamingPolicy.CamelCase;

        if (!fieldsets.TryGetValue(entityName, out var fields) || fields == null || !fields.Any())
        {
            // Nếu không định nghĩa fields cho entity này, trả về object rỗng hoặc có thể trả về toàn bộ (tùy thiết kế)
            // Ở đây ta chọn trả về toàn bộ các property public để an toàn
            fields = source.GetType().GetProperties(BindingFlags.Public | BindingFlags.Instance).Select(p => p.Name).ToList();
        }

        foreach (var field in fields)
        {
            var property = source.GetType().GetProperty(
                field,
                BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance
            );

            if (property == null) continue;

            var value = property.GetValue(source);
            var camelCaseName = policy.ConvertName(property.Name);

            if (value == null)
            {
                result.Add(camelCaseName, null!);
                continue;
            }

            // Kiểm tra xem value có phải là một complex type (Entity khác) không
            var valType = value.GetType();
            if (valType.IsClass && valType != typeof(string))
            {
                // Đệ quy để lọc tiếp cho object con
                var subEntityName = valType.IsGenericType && typeof(System.Collections.IEnumerable).IsAssignableFrom(valType)
                    ? valType.GetGenericArguments()[0].Name.ToLower()
                    : valType.Name.ToLower();
                
                result.Add(camelCaseName, ShapeDataInternal(value, fieldsets, subEntityName));
            }
            else
            {
                result.Add(camelCaseName, value);
            }
        }

        return result;
    }

    // Helper nội bộ để gọi từ đệ quy mà không cần lo về kiểu generic T ban đầu
    private static object ShapeDataInternal(object source, Dictionary<string, List<string>> fieldsets, string entityName)
    {
        if (source is System.Collections.IEnumerable enumerable && !(source is string))
        {
            var list = new System.Collections.Generic.List<object>();
            foreach (var item in enumerable)
            {
                var itemType = item.GetType().Name.ToLower();
                list.Add(ShapeSingleObject(item, fieldsets, itemType));
            }
            return list;
        }
        return ShapeSingleObject(source, fieldsets, entityName);
    }
}

