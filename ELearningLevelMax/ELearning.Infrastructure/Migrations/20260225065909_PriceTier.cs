using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class PriceTier : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Courses_CurrencyConfigs_CurrencyId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "CurrencyConfig",
                table: "Courses");

            migrationBuilder.RenameColumn(
                name: "CurrencyId",
                table: "Courses",
                newName: "PriceTierId");

            migrationBuilder.RenameIndex(
                name: "IX_Courses_CurrencyId",
                table: "Courses",
                newName: "IX_Courses_PriceTierId");

            migrationBuilder.CreateTable(
                name: "Coupons",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Code = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DiscountValue = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    CourseId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    UsageLimit = table.Column<int>(type: "int", nullable: false),
                    UsedCount = table.Column<int>(type: "int", nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExpiryDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedBy = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Coupons", x => x.Id);
                });

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_PriceTiers_PriceTierId",
                table: "Courses",
                column: "PriceTierId",
                principalTable: "PriceTiers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Courses_PriceTiers_PriceTierId",
                table: "Courses");

            migrationBuilder.DropTable(
                name: "Coupons");

            migrationBuilder.RenameColumn(
                name: "PriceTierId",
                table: "Courses",
                newName: "CurrencyId");

            migrationBuilder.RenameIndex(
                name: "IX_Courses_PriceTierId",
                table: "Courses",
                newName: "IX_Courses_CurrencyId");

            migrationBuilder.AddColumn<int>(
                name: "CurrencyConfig",
                table: "Courses",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_CurrencyConfigs_CurrencyId",
                table: "Courses",
                column: "CurrencyId",
                principalTable: "CurrencyConfigs",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
