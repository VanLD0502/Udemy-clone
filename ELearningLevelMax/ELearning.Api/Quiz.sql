SELECT * FROM AuthTokens;
SELECT * from dbo.AspNetUserRoles;
SELECT * from dbo.AspNetRoles;
INSERT into dbo.AspNetRoles (Name, NormalizedName) VALUES ('Admin', 'ADMIN');
INSERT into dbo.AspnetRoles (Name, NormalizedName) VALUES ('ReviewManager', 'REVIEWMANAGER');
INSERT into dbo.AspnetRoles (Name, NormalizedName) VALUES ('DataAnalyzer', 'DATAANALYZER');
INSERT into dbo.AspNetRoles (Name, NormalizedName) VALUES ('EventManager', 'EVENTMANAGER');
INSert into dbo.AspNetUserRoles (UserId, RoleId) VALUES (16, 10);

Select * from dbo.AspNetRoleClaims
SELECT * from dbo.AspNetRoles;
Select * from dbo.Enrollments;
-- 11 - admin
SELECT* from dbo.Users;
UPDATE dbo.Users SET CurrencyCode = 'USD' WHERE Id % 4 = 0;
UPDATE dbo.Users SET CurrencyCode = 'VND' WHERE Id % 4 = 1;
UPDATE dbo.Users SET CurrencyCode = 'EUR' WHERE Id % 4 = 2;
UPDATE dbo.Users SET CurrencyCode = 'JPY' WHERE Id % 4 = 3;
DELETE FROM dbo.Courses where Id >= 9;
UPDATE dbo.Users SET AvatarUrl = '';
UPDATE dbo.Users SET CurrencyCode = 'USD' WHERE Id = 11;
SELECT * from dbo.AspNetRoleClaims;
SELECT * from dbo.Courses;
UPDATE dbo.Courses SET InstructorId = 14;
Select * from dbo.Topics;
SELECT * from dbo.Categories;
DELETE from Courses where id >= 4;
SELECT * from dbo.Courses;



-- UPDATE Courses
-- SET Slug = REPLACE(LOWER(TRIM(
--     CAST(Title AS VARCHAR(MAX)) COLLATE SQL_Latin1_General_CP1253_CI_AI
-- )), ' ', '-')
-- WHERE Title IS NOT NULL;

Update dbo.Courses set [Status] = 3
SELECT * from dbo.CourseReviews;
DELETE  from dbo.CourseReviews where id = 4;
DELETE from dbo.CourseReviews where Id = 1;
SELECT * from dbo.Categories;
SELECT * from dbo.CurriculumIndexes;
SELECT * from dbo.Assets;
UPDATE dbo.Courses SET ReviewFeedback = '';
SELECT * FROM dbo.Lectures;
SELECT * FROM dbo.Chapters;

DELETE from dbo.__EFMigrationsHistory;
SELECT * FROM dbo.CurriculumIndexes;

SELECT* from dbo.PriceTiers;
DELEte from dbo.PriceTiers;
SELECT* from dbo.Currencies;
UPDATE dbo.Lectures Set CourseId = 1;
INSERT INTO dbo.PriceTiers (Price) VALUES (0);
-- DELETE from dbo.Assets;
-- DELETE  from dbo.CurriculumIndexes;
-- DELETE from dbo.Chapters;
-- DELETE from dbo.Lectures;

-- UPDATE dbo.Courses SET PriceTierId = NULL; -- Chạy dòng này trước
-- DELETE FROM dbo.PriceTiers;                -- Sau đó mới chạy dòng này


SELECT * from dbo.Orders;

SELECT * from dbo.Carts;
SELECT * from dbo.CartItems;
SELECT * from dbo.Coupons;
SELECT * from dbo.Enrollments;
Delete from dbo.Enrollments;
DELETE FROM dbo.Orders;
DELETE from dbo.OrderItems;

SELECT* from dbo.Assets;
DELETE FROM dbo.Assets;
-- DELETE FROM dbo.Assets;
-- INSERT INTO dbo.Coupons (Code, DiscountValue, [Type], StartDate, ExpiryDate, UsageLimit, UsedCount, IsActive) VALUES ('GLOBAL10', 10, 1, GETDATE(), DATEADD(day, 30, GETDATE()), 0, 0, 1);

-- -- 1. Khai báo biến để chứa ID của Role
-- DECLARE @AdminRoleId BIGINT, @UserRoleId BIGINT;

-- -- 2. Lấy ID cho Admin Role
-- SELECT @AdminRoleId = Id FROM dbo.AspNetRoles WHERE Name = 'Admin';
-- IF @AdminRoleId IS NULL
-- BEGIN
--     INSERT INTO dbo.AspNetRoles (Name, NormalizedName, ConcurrencyStamp) VALUES ('Admin', 'ADMIN', NEWID());
--     SET @AdminRoleId = SCOPE_IDENTITY();
-- END

-- -- 3. Lấy ID cho User Role (Như bạn nói: User nào cũng là Instructor)
-- SELECT @UserRoleId = Id FROM dbo.AspNetRoles WHERE Name = 'User';
-- IF @UserRoleId IS NULL
-- BEGIN
--     INSERT INTO dbo.AspNetRoles (Name, NormalizedName, ConcurrencyStamp) VALUES ('User', 'USER', NEWID());
--     SET @UserRoleId = SCOPE_IDENTITY();
-- END

-- -- 4. Xóa các Claim cũ để nạp mới (Reset)
-- DELETE FROM dbo.AspNetRoleClaims WHERE ClaimType = 'Permission';

-- -- 5. Nạp quyền cho ADMIN (Full toàn bộ hệ thống)
-- INSERT INTO dbo.AspNetRoleClaims (RoleId, ClaimType, ClaimValue)
-- VALUES 
-- (@AdminRoleId, 'Permission', 'Permissions.Courses.View'),
-- (@AdminRoleId, 'Permission', 'Permissions.Courses.Create'),
-- (@AdminRoleId, 'Permission', 'Permissions.Courses.Edit'),
-- (@AdminRoleId, 'Permission', 'Permissions.Courses.Delete'),
-- (@AdminRoleId, 'Permission', 'Permissions.Courses.Review'),
-- (@AdminRoleId, 'Permission', 'Permissions.Courses.Publish'),
-- (@AdminRoleId, 'Permission', 'Permissions.Users.View'),
-- (@AdminRoleId, 'Permission', 'Permissions.Users.Manage'),
-- (@AdminRoleId, 'Permission', 'Permissions.Roles.View'),
-- (@AdminRoleId, 'Permission', 'Permissions.Roles.Manage');

-- -- 6. Nạp quyền cho USER (Chủ yếu là các quyền liên quan đến Khóa học/Instructor)
-- INSERT INTO dbo.AspNetRoleClaims (RoleId, ClaimType, ClaimValue)
-- VALUES 
-- (@UserRoleId, 'Permission', 'Permissions.Courses.View'),
-- (@UserRoleId, 'Permission', 'Permissions.Courses.Create'),
-- (@UserRoleId, 'Permission', 'Permissions.Courses.Edit'),
-- (@UserRoleId, 'Permission', 'Permissions.Courses.Delete');

-- -- 7. Kiểm tra kết quả
-- SELECT r.Name as RoleName, rc.ClaimValue as Permission
-- FROM dbo.AspNetRoles r
-- JOIN dbo.AspNetRoleClaims rc ON r.Id = rc.RoleId;
