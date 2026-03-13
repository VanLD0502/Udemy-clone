using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    public partial class FixCourse : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // 1. Xóa các cột cũ (đang là Guid)
            migrationBuilder.DropColumn(
                name: "SubCategoryId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "Courses");

            // 2. Thêm lại các cột mới với kiểu int
            migrationBuilder.AddColumn<int>(
                name: "SubCategoryId",
                table: "Courses",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CategoryId",
                table: "Courses",
                type: "int",
                nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Đảo ngược lại quá trình nếu cần Rollback (Xóa int, thêm lại Guid)
            migrationBuilder.DropColumn(
                name: "SubCategoryId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "Courses");

            migrationBuilder.AddColumn<Guid>(
                name: "SubCategoryId",
                table: "Courses",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CategoryId",
                table: "Courses",
                type: "uniqueidentifier",
                nullable: true);
        }
    }
}