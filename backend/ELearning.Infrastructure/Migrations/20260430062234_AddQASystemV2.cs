using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddQASystemV2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LectureComments");

            migrationBuilder.CreateTable(
                name: "LectureDiscussions",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<long>(type: "bigint", nullable: false),
                    LectureId = table.Column<long>(type: "bigint", nullable: true),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    ParentId = table.Column<long>(type: "bigint", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Content = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    IsInstructorResponse = table.Column<bool>(type: "bit", nullable: false),
                    UpvoteCount = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LectureDiscussions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LectureDiscussions_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_LectureDiscussions_LectureDiscussions_ParentId",
                        column: x => x.ParentId,
                        principalTable: "LectureDiscussions",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_LectureDiscussions_Lectures_LectureId",
                        column: x => x.LectureId,
                        principalTable: "Lectures",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_LectureDiscussions_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "LectureDiscussionFollows",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    LectureDiscussionId = table.Column<long>(type: "bigint", nullable: false),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LectureDiscussionFollows", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LectureDiscussionFollows_LectureDiscussions_LectureDiscussionId",
                        column: x => x.LectureDiscussionId,
                        principalTable: "LectureDiscussions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_LectureDiscussionFollows_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "LectureDiscussionUpvotes",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    LectureDiscussionId = table.Column<long>(type: "bigint", nullable: false),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LectureDiscussionUpvotes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LectureDiscussionUpvotes_LectureDiscussions_LectureDiscussionId",
                        column: x => x.LectureDiscussionId,
                        principalTable: "LectureDiscussions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_LectureDiscussionUpvotes_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussionFollows_LectureDiscussionId_UserId",
                table: "LectureDiscussionFollows",
                columns: new[] { "LectureDiscussionId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussionFollows_UserId",
                table: "LectureDiscussionFollows",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussions_CourseId",
                table: "LectureDiscussions",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussions_LectureId",
                table: "LectureDiscussions",
                column: "LectureId");

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussions_ParentId",
                table: "LectureDiscussions",
                column: "ParentId");

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussions_UserId",
                table: "LectureDiscussions",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussionUpvotes_LectureDiscussionId_UserId",
                table: "LectureDiscussionUpvotes",
                columns: new[] { "LectureDiscussionId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LectureDiscussionUpvotes_UserId",
                table: "LectureDiscussionUpvotes",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LectureDiscussionFollows");

            migrationBuilder.DropTable(
                name: "LectureDiscussionUpvotes");

            migrationBuilder.DropTable(
                name: "LectureDiscussions");

            migrationBuilder.CreateTable(
                name: "LectureComments",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    LectureId = table.Column<long>(type: "bigint", nullable: false),
                    ParentCommentId = table.Column<long>(type: "bigint", nullable: true),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    Content = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsInstructorReply = table.Column<bool>(type: "bit", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LectureComments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LectureComments_LectureComments_ParentCommentId",
                        column: x => x.ParentCommentId,
                        principalTable: "LectureComments",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_LectureComments_Lectures_LectureId",
                        column: x => x.LectureId,
                        principalTable: "Lectures",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_LectureComments_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_LectureComments_LectureId",
                table: "LectureComments",
                column: "LectureId");

            migrationBuilder.CreateIndex(
                name: "IX_LectureComments_ParentCommentId",
                table: "LectureComments",
                column: "ParentCommentId");

            migrationBuilder.CreateIndex(
                name: "IX_LectureComments_UserId",
                table: "LectureComments",
                column: "UserId");
        }
    }
}
