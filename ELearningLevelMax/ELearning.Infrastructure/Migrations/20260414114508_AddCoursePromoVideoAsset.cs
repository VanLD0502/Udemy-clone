using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCoursePromoVideoAsset : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "PromoVideoAssetId",
                table: "Courses",
                type: "bigint",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Courses_PromoVideoAssetId",
                table: "Courses",
                column: "PromoVideoAssetId");

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_Assets_PromoVideoAssetId",
                table: "Courses",
                column: "PromoVideoAssetId",
                principalTable: "Assets",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Courses_Assets_PromoVideoAssetId",
                table: "Courses");

            migrationBuilder.DropIndex(
                name: "IX_Courses_PromoVideoAssetId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "PromoVideoAssetId",
                table: "Courses");
        }
    }
}

