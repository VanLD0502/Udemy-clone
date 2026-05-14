namespace ELearning.Application.Common.Security;

public static class Permissions
{
    public static class Courses
    {
        public const string View = "Permissions.Courses.View";
        public const string Create = "Permissions.Courses.Create";
        public const string Edit = "Permissions.Courses.Edit";
        public const string Delete = "Permissions.Courses.Delete";
        public const string Review = "Permissions.Courses.Review";
        public const string Publish = "Permissions.Courses.Publish";
    }

    public static class Users
    {
        public const string View = "Permissions.Users.View";
        public const string Manage = "Permissions.Users.Manage";
    }

    public static class Roles
    {
        public const string View = "Permissions.Roles.View";
        public const string Manage = "Permissions.Roles.Manage";
    }

    public static class Categories
    {
        public const string View = "Permissions.Categories.View";
        public const string Manage = "Permissions.Categories.Manage";
    }
}

