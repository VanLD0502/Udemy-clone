using ELearning.Application.Interfaces;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace ELearning.Infrastructure.Services;

public class CertificatePdfGenerator : ICertificateGenerator
{
    public Task<byte[]> GenerateAsync(
        string studentName,
        string courseName,
        string instructorName,
        string certificateNumber,
        DateTime issuedAt,
        List<string> curriculumItems)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(0);
                page.PageColor("#0a1628"); // Dark theme background

                page.Content()
                    .Padding(30)
                    .Border(3).BorderColor("#c9a84c") // Gold border
                    .Padding(8)
                    .Border(1).BorderColor("#c9a84c80") // Inner thin border
                    .Padding(40)
                    .Column(column =>
                    {
                        column.Spacing(8);

                        // ── Header: Platform name ──
                        column.Item().AlignCenter().Text("LEARNSPHERE")
                            .FontSize(14)
                            .FontColor("#c9a84c")
                            .LetterSpacing(0.3f);

                        column.Item().PaddingTop(10).AlignCenter().Text("CERTIFICATE OF COMPLETION")
                            .FontSize(28)
                            .Bold()
                            .FontColor("#ffffff")
                            .LetterSpacing(0.15f);

                        // ── Decorative divider ──
                        column.Item().PaddingVertical(15).AlignCenter().Row(row =>
                        {
                            row.AutoItem().Width(80).Height(1).Background("#c9a84c");
                            row.AutoItem().PaddingHorizontal(10).Text("✦").FontSize(10).FontColor("#c9a84c");
                            row.AutoItem().Width(80).Height(1).Background("#c9a84c");
                        });

                        // ── Congratulations ──
                        column.Item().AlignCenter().Text("This is to certify that")
                            .FontSize(12)
                            .FontColor("#b0c4de");

                        // ── Student Name ──
                        column.Item().PaddingTop(5).AlignCenter().Text(studentName)
                            .FontSize(30)
                            .Bold()
                            .FontColor("#ffffff");

                        column.Item().PaddingTop(10).AlignCenter().Text("has successfully completed the course")
                            .FontSize(12)
                            .FontColor("#b0c4de");

                        // ── Course Name ──
                        column.Item().PaddingTop(5).AlignCenter().Text(courseName)
                            .FontSize(20)
                            .SemiBold()
                            .FontColor("#c9a84c");

                        // ── Curriculum summary ──
                        if (curriculumItems.Any())
                        {
                            column.Item().PaddingTop(12).AlignCenter().Text(text =>
                            {
                                text.Span("Covering: ").FontSize(10).FontColor("#8899aa");
                                text.Span(string.Join(" • ", curriculumItems.Take(5)))
                                    .FontSize(10).FontColor("#aabbcc");
                                if (curriculumItems.Count > 5)
                                    text.Span($" and {curriculumItems.Count - 5} more topics")
                                        .FontSize(10).FontColor("#8899aa").Italic();
                            });
                        }

                        // ── Spacer to push footer down ──
                        column.Item().PaddingTop(30);

                        // ── Footer: Instructor + Date + Certificate Number ──
                        column.Item().Row(row =>
                        {
                            // Left: Instructor
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().AlignCenter().Text("Instructor")
                                    .FontSize(9).FontColor("#8899aa");
                                col.Item().PaddingTop(4).AlignCenter()
                                    .Width(150).Height(1).Background("#c9a84c");
                                col.Item().PaddingTop(6).AlignCenter().Text(instructorName)
                                    .FontSize(13).SemiBold().FontColor("#ffffff");
                            });

                            // Center: Date
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().AlignCenter().Text("Date of Completion")
                                    .FontSize(9).FontColor("#8899aa");
                                col.Item().PaddingTop(4).AlignCenter()
                                    .Width(150).Height(1).Background("#c9a84c");
                                col.Item().PaddingTop(6).AlignCenter()
                                    .Text(issuedAt.ToString("MMMM dd, yyyy"))
                                    .FontSize(13).SemiBold().FontColor("#ffffff");
                            });

                            // Right: Certificate Number
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().AlignCenter().Text("Certificate ID")
                                    .FontSize(9).FontColor("#8899aa");
                                col.Item().PaddingTop(4).AlignCenter()
                                    .Width(150).Height(1).Background("#c9a84c");
                                col.Item().PaddingTop(6).AlignCenter()
                                    .Text(certificateNumber[..8].ToUpper())
                                    .FontSize(11).FontColor("#c9a84c");
                            });
                        });

                        // ── Spacer ──
                        column.Item().PaddingTop(15);

                        // ── Verification notice ──
                        column.Item().AlignCenter()
                            .Text($"Verify at: learnsphere.com/certificate/{certificateNumber}")
                            .FontSize(8).FontColor("#667788");
                    });
            });
        });

        var pdfBytes = document.GeneratePdf();
        return Task.FromResult(pdfBytes);
    }
}

