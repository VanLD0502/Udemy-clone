using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ChangeAsset : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Assets_Lectures_LectureId",
                table: "Assets");

            migrationBuilder.DropForeignKey(
                name: "FK_Lectures_Assets_AssetId",
                table: "Lectures");

            migrationBuilder.DropIndex(
                name: "IX_Lectures_AssetId",
                table: "Lectures");

            migrationBuilder.DropColumn(
                name: "AssetId",
                table: "Lectures");

            migrationBuilder.AlterColumn<long>(
                name: "LectureId",
                table: "Assets",
                type: "bigint",
                nullable: false,
                defaultValue: 0L,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Assets_Lectures_LectureId",
                table: "Assets",
                column: "LectureId",
                principalTable: "Lectures",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Assets_Lectures_LectureId",
                table: "Assets");

            migrationBuilder.AddColumn<long>(
                name: "AssetId",
                table: "Lectures",
                type: "bigint",
                nullable: true);

            migrationBuilder.AlterColumn<long>(
                name: "LectureId",
                table: "Assets",
                type: "bigint",
                nullable: true,
                oldClrType: typeof(long),
                oldType: "bigint");

            migrationBuilder.CreateIndex(
                name: "IX_Lectures_AssetId",
                table: "Lectures",
                column: "AssetId");

            migrationBuilder.AddForeignKey(
                name: "FK_Assets_Lectures_LectureId",
                table: "Assets",
                column: "LectureId",
                principalTable: "Lectures",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Lectures_Assets_AssetId",
                table: "Lectures",
                column: "AssetId",
                principalTable: "Assets",
                principalColumn: "Id");
        }
    }
}
