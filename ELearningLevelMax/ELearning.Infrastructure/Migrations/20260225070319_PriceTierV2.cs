using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class PriceTierV2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Courses_PriceTiers_PriceTierId",
                table: "Courses");

            migrationBuilder.AlterColumn<int>(
                name: "PriceTierId",
                table: "Courses",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_PriceTiers_PriceTierId",
                table: "Courses",
                column: "PriceTierId",
                principalTable: "PriceTiers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Courses_PriceTiers_PriceTierId",
                table: "Courses");

            migrationBuilder.AlterColumn<int>(
                name: "PriceTierId",
                table: "Courses",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_PriceTiers_PriceTierId",
                table: "Courses",
                column: "PriceTierId",
                principalTable: "PriceTiers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
