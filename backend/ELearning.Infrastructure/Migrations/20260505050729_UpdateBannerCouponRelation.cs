using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateBannerCouponRelation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "CouponId",
                table: "Banners",
                type: "bigint",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Banners_CouponId",
                table: "Banners",
                column: "CouponId");

            migrationBuilder.AddForeignKey(
                name: "FK_Banners_Coupons_CouponId",
                table: "Banners",
                column: "CouponId",
                principalTable: "Coupons",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Banners_Coupons_CouponId",
                table: "Banners");

            migrationBuilder.DropIndex(
                name: "IX_Banners_CouponId",
                table: "Banners");

            migrationBuilder.DropColumn(
                name: "CouponId",
                table: "Banners");
        }
    }
}
