using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdatePayoutRequestSystem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PayoutRequests_InstructorPaymentMethods_InstructorPaymentMethodId",
                table: "PayoutRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_PayoutRequests_Users_InstructorId",
                table: "PayoutRequests");

            migrationBuilder.AlterColumn<string>(
                name: "Status",
                table: "PayoutRequests",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<string>(
                name: "AccountName",
                table: "PayoutRequests",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AccountNumber",
                table: "PayoutRequests",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "BankName",
                table: "PayoutRequests",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "TransactionId",
                table: "PayoutRequests",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_PayoutRequests_InstructorPaymentMethods_InstructorPaymentMethodId",
                table: "PayoutRequests",
                column: "InstructorPaymentMethodId",
                principalTable: "InstructorPaymentMethods",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_PayoutRequests_Users_InstructorId",
                table: "PayoutRequests",
                column: "InstructorId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PayoutRequests_InstructorPaymentMethods_InstructorPaymentMethodId",
                table: "PayoutRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_PayoutRequests_Users_InstructorId",
                table: "PayoutRequests");

            migrationBuilder.DropColumn(
                name: "AccountName",
                table: "PayoutRequests");

            migrationBuilder.DropColumn(
                name: "AccountNumber",
                table: "PayoutRequests");

            migrationBuilder.DropColumn(
                name: "BankName",
                table: "PayoutRequests");

            migrationBuilder.DropColumn(
                name: "TransactionId",
                table: "PayoutRequests");

            migrationBuilder.AlterColumn<int>(
                name: "Status",
                table: "PayoutRequests",
                type: "int",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddForeignKey(
                name: "FK_PayoutRequests_InstructorPaymentMethods_InstructorPaymentMethodId",
                table: "PayoutRequests",
                column: "InstructorPaymentMethodId",
                principalTable: "InstructorPaymentMethods",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_PayoutRequests_Users_InstructorId",
                table: "PayoutRequests",
                column: "InstructorId",
                principalTable: "Users",
                principalColumn: "Id");
        }
    }
}
