using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    public partial class AddCourseRatingSummary : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CourseRatingSummaries",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<long>(type: "bigint", nullable: false),
                    Rating1Count = table.Column<int>(type: "int", nullable: false),
                    Rating2Count = table.Column<int>(type: "int", nullable: false),
                    Rating3Count = table.Column<int>(type: "int", nullable: false),
                    Rating4Count = table.Column<int>(type: "int", nullable: false),
                    Rating5Count = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseRatingSummaries", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseRatingSummaries_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CourseRatingSummaries_CourseId",
                table: "CourseRatingSummaries",
                column: "CourseId",
                unique: true);

            migrationBuilder.Sql(@"
                INSERT INTO CourseRatingSummaries (CourseId, Rating1Count, Rating2Count, Rating3Count, Rating4Count, Rating5Count, CreatedAt)
                SELECT 
                    C.Id,
                    ISNULL(T.R1, 0),
                    ISNULL(T.R2, 0),
                    ISNULL(T.R3, 0),
                    ISNULL(T.R4, 0),
                    ISNULL(T.R5, 0),
                    GETDATE()
                FROM Courses C
                LEFT JOIN (
                    SELECT 
                        CourseId,
                        COUNT(CASE WHEN Rating = 1 THEN 1 END) as R1,
                        COUNT(CASE WHEN Rating = 2 THEN 1 END) as R2,
                        COUNT(CASE WHEN Rating = 3 THEN 1 END) as R3,
                        COUNT(CASE WHEN Rating = 4 THEN 1 END) as R4,
                        COUNT(CASE WHEN Rating = 5 THEN 1 END) as R5
                    FROM StudentReviews
                    GROUP BY CourseId
                ) T ON C.Id = T.CourseId;
            ");

            migrationBuilder.Sql(@"
                EXEC('CREATE TRIGGER TRG_UpdateCourseRatingSummary
                ON StudentReviews
                AFTER INSERT, UPDATE, DELETE
                AS
                BEGIN
                    SET NOCOUNT ON;
                    DECLARE @AffectedCourses TABLE (Id BIGINT);
                    
                    INSERT INTO @AffectedCourses (Id)
                    SELECT CourseId FROM inserted WHERE CourseId IS NOT NULL
                    UNION
                    SELECT CourseId FROM deleted WHERE CourseId IS NOT NULL;

                    -- Cập nhật bảng Summary
                    UPDATE T
                    SET 
                        Rating1Count = S.R1,
                        Rating2Count = S.R2,
                        Rating3Count = S.R3,
                        Rating4Count = S.R4,
                        Rating5Count = S.R5,
                        UpdatedAt = GETDATE()
                    FROM CourseRatingSummaries T
                    INNER JOIN (
                        SELECT 
                            CourseId,
                            COUNT(CASE WHEN Rating = 1 THEN 1 END) as R1,
                            COUNT(CASE WHEN Rating = 2 THEN 1 END) as R2,
                            COUNT(CASE WHEN Rating = 3 THEN 1 END) as R3,
                            COUNT(CASE WHEN Rating = 4 THEN 1 END) as R4,
                            COUNT(CASE WHEN Rating = 5 THEN 1 END) as R5
                        FROM StudentReviews
                        WHERE CourseId IN (SELECT Id FROM @AffectedCourses)
                        GROUP BY CourseId
                    ) S ON T.CourseId = S.CourseId;

                    INSERT INTO CourseRatingSummaries (CourseId, Rating1Count, Rating2Count, Rating3Count, Rating4Count, Rating5Count, CreatedAt)
                    SELECT S.CourseId, S.R1, S.R2, S.R3, S.R4, S.R5, GETDATE()
                    FROM (
                        SELECT 
                            CourseId,
                            COUNT(CASE WHEN Rating = 1 THEN 1 END) as R1,
                            COUNT(CASE WHEN Rating = 2 THEN 1 END) as R2,
                            COUNT(CASE WHEN Rating = 3 THEN 1 END) as R3,
                            COUNT(CASE WHEN Rating = 4 THEN 1 END) as R4,
                            COUNT(CASE WHEN Rating = 5 THEN 1 END) as R5
                        FROM StudentReviews
                        WHERE CourseId IN (SELECT Id FROM @AffectedCourses)
                        GROUP BY CourseId
                    ) S
                    WHERE NOT EXISTS (SELECT 1 FROM CourseRatingSummaries WHERE CourseId = S.CourseId);

                    -- Cập nhật ngược lại bảng Courses
                    UPDATE C
                    SET 
                        C.Rating = ISNULL(T.AvgR, 0),
                        C.NumReviews = ISNULL(T.Total, 0)
                    FROM Courses C
                    LEFT JOIN (
                        SELECT 
                            CourseId,
                            AVG(CAST(Rating AS FLOAT)) as AvgR,
                            COUNT(*) as Total
                        FROM StudentReviews
                        WHERE CourseId IN (SELECT Id FROM @AffectedCourses)
                        GROUP BY CourseId
                    ) T ON C.Id = T.CourseId
                    WHERE C.Id IN (SELECT Id FROM @AffectedCourses);
                END')
            ");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS TRG_UpdateCourseRatingSummary");
            migrationBuilder.DropTable(
                name: "CourseRatingSummaries");
        }
    }
}
