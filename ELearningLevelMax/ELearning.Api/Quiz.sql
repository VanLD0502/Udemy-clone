SELECT * FROM AuthTokens;

DELETE FROM AuthTokens;
SELECT* from dbo.Users;

SELECT * from dbo.AspNetRoleClaims;

SELECT * from dbo.Courses;
UPDATE dbo.Courses SET PriceTierId = 1;

SELECT * from dbo.Categories;

SELECT * from dbo.Courses;

SELECT * from dbo.Categories;


SELECT * from dbo.Assets;

SELECT * FROM dbo.Lectures;
SELECT * FROM dbo.Chapters;

UPDATE dbo.Lectures SET CourseId = 2;
UPDATE dbo.Chapters SET CourseId = 2;

SELECT * FROM dbo.CurriculumIndexes;

SELECT* from dbo.PriceTiers;
SELECT * from dbo.Currencies;

INSERT INTO dbo.PriceTiers (Price) VALUES (0);

SELECT * from dbo.Orders;
SELECT * from dbo.Carts;
SELECT * from dbo.CartItems;
SELECT * from dbo.Coupons;
SELECT * from dbo.Enrollments;
DELETE FROM dbo.Orders;
DELETE from dbo.OrderItems;
-- INSERT INTO dbo.Coupons (Code, DiscountValue, [Type], StartDate, ExpiryDate, UsageLimit, UsedCount, IsActive) VALUES ('GLOBAL10', 10, 1, GETDATE(), DATEADD(day, 30, GETDATE()), 0, 0, 1);