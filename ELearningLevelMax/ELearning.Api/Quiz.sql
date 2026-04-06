SELECT * FROM AuthTokens;
SELECT * from dbo.AspNetUserRoles;
SELECT * from dbo.AspNetRoles;

INSERT into dbo.AspNetRoles (Name, NormalizedName) VALUES ('Admin', 'ADMIN');
INSERT into dbo.AspnetRoles (Name, NormalizedName) VALUES ('ReviewManager', 'REVIEWMANAGER');
INSERT into dbo.AspnetRoles (Name, NormalizedName) VALUES ('DataAnalyzer', 'DATAANALYZER');
INSERT into dbo.AspNetRoles (Name, NormalizedName) VALUES ('EventManager', 'EVENTMANAGER');
INSert into dbo.AspNetUserRoles (UserId, RoleId) VALUES (11, 1);
insert into dbo.AspNetUserRoles (UserId, RoleId) VALUES (12, 2);
insert into dbo.AspNetUserRoles (UserId, RoleId) VALUES (12, 3);
DELETE FROM AuthTokens;
-- 11 - admin
SELECT* from dbo.Users;
DELETE FROM dbo.Users where Id = 15;
UPDATE dbo.Users SET AvatarUrl = '';
UPDATE dbo.Users SET CurrencyCode = 'USD' WHERE Id = 11;
SELECT * from dbo.AspNetRoleClaims;
SELECT * from dbo.Courses;
UPDATE dbo.Courses SET InstructorId = 14;

SELECT * from dbo.Categories;

SELECT * from dbo.Courses;

SELECT * from dbo.Categories;
SELECT * from dbo.CurriculumIndexes;
SELECT * from dbo.Assets;

SELECT * FROM dbo.Lectures;
SELECT * FROM dbo.Chapters;


SELECT * FROM dbo.CurriculumIndexes;

SELECT* from dbo.PriceTiers;
SELECT* from dbo.Currencies;
UPDATE dbo.Lectures Set CourseId = 1;
INSERT INTO dbo.PriceTiers (Price) VALUES (0);

DELETE from dbo.Assets;
DELETE  from dbo.CurriculumIndexes;
DELETE from dbo.Chapters;
DELETE from dbo.Lectures;

SELECT * from dbo.Orders;

SELECT * from dbo.Carts;
SELECT * from dbo.CartItems;
SELECT * from dbo.Coupons;
SELECT * from dbo.Enrollments;
DELETE FROM dbo.Orders;
DELETE from dbo.OrderItems;

SELECT* from dbo.Assets;
DELETE FROM dbo.Assets;
-- DELETE FROM dbo.Assets;
-- INSERT INTO dbo.Coupons (Code, DiscountValue, [Type], StartDate, ExpiryDate, UsageLimit, UsedCount, IsActive) VALUES ('GLOBAL10', 10, 1, GETDATE(), DATEADD(day, 30, GETDATE()), 0, 0, 1);