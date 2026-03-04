// filepath: d:\AMyProjectWeb\ELearning\backend\Helper\QuestionParser.cs
using System.Text.RegularExpressions;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;

public static class QuestionParser
{
    public static List<Question> Parse(string rawText)
    {
        rawText = rawText.Replace("\r\n", "\n").Trim();
        if (string.IsNullOrWhiteSpace(rawText)) return new List<Question>();

        var questions = new List<Question>();
        var questionRegex = new Regex(@"^\s*(?:Câu|Cau)\s*\d*\s*[:.]?\s*(.*)$", RegexOptions.IgnoreCase);
        var optionStartRegex = new Regex(@"^\s*(\*?[A-D])[\.\)]\s*(.*)$", RegexOptions.IgnoreCase);
        var inlineOptionSplitRegex = new Regex(@"(\*?[A-D][\.\)])", RegexOptions.IgnoreCase);
        var pureOptionMarkerRegex = new Regex(@"^\*?[A-D][\.\)]$", RegexOptions.IgnoreCase);

        Question? currentQuestion = null;
        int? currentOptionIndex = null;

        var lines = rawText.Split('\n');

        foreach (var rawLine in lines)
        {
            var line = Regex.Replace(rawLine, @"\s+$", ""); // trim end only
            var trimmed = line.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
            {
                if (currentOptionIndex != null && currentQuestion?.Options.Count > currentOptionIndex)
                {
                    currentQuestion.Options[currentOptionIndex.Value].Content += "\n";
                }
                else if (currentQuestion != null)
                {
                    currentQuestion.Content += "\n";
                }
                continue;
            }

            // ===== QUESTION =====
            var qMatch = questionRegex.Match(trimmed);
            if (qMatch.Success && trimmed.StartsWith("câu", StringComparison.OrdinalIgnoreCase))
            {
                currentQuestion = new Question
                {
                    Id = questions.Count + 1,
                    Content = qMatch.Groups[1].Value ?? string.Empty
                };
                questions.Add(currentQuestion);
                currentOptionIndex = null;
                continue;
            }

            // ===== OPTION =====
            var optionLineMatch = optionStartRegex.Match(trimmed);
            if (optionLineMatch.Success)
            {
                if (currentQuestion == null) continue;

                var parts = inlineOptionSplitRegex.Split(trimmed).Where(p => !string.IsNullOrWhiteSpace(p)).ToList();

                for (int i = 0; i < parts.Count; i++)
                {
                    var part = parts[i].Trim();

                    if (pureOptionMarkerRegex.IsMatch(part))
                    {
                        var content = (i + 1 < parts.Count ? parts[i + 1] : "").Trim();

                        currentQuestion.Options.Add(new Option
                        {
                            Label = part.Replace("*", "").Replace(".", "").Replace(")", ""),
                            IsCorrect = part.StartsWith("*"),
                            Content = content
                        });

                        currentOptionIndex = currentQuestion.Options.Count - 1;
                        i++; // skip content part
                    }
                }
                continue;
            }

            // ===== CONTINUE LINE =====
            if (currentQuestion != null)
            {
                if (currentOptionIndex != null && currentQuestion.Options.Count > currentOptionIndex)
                {
                    var opt = currentQuestion.Options[currentOptionIndex.Value];
                    opt.Content += (string.IsNullOrEmpty(opt.Content) ? "" : "\n") + line;
                }
                else
                {
                    currentQuestion.Content += (string.IsNullOrEmpty(currentQuestion.Content) ? "" : "\n") + line;
                }
            }
        }

        // ===== VALIDATE =====
        int order = 1;
        foreach (var q in questions)
        {
            if (string.IsNullOrWhiteSpace(q.Content))
                throw new Exception($"Câu {order} không có nội dung");

            if (q.Options.Count < 2)
                throw new Exception($"Câu {order} phải có ít nhất 2 đáp án");

            if (q.Options.Count(o => o.IsCorrect) != 1)
                throw new Exception($"Câu {order} phải có đúng 1 đáp án đúng");

            order++;
        }

        return questions;
    }
}