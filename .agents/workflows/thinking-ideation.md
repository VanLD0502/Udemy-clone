---
name: thinking-ideation
description: >
  Structured brainstorming and ideation workflow for LearnSphere.
  Analyzes requirements, researches approaches, proposes multiple
  options with tradeoff analysis, and lets the user decide. Use when
  exploring new ideas, designing features, or making architectural
  decisions that have multiple valid approaches.
---

# Workflow: Thinking & Ideation

## Mục Đích
Quy trình tư duy có cấu trúc khi cần brainstorm ý tưởng hoặc đưa ra quyết định thiết kế có nhiều lựa chọn.

## Khi Nào Dùng
- User hỏi "nên làm thế nào?"
- Có nhiều cách tiếp cận hợp lệ cho 1 vấn đề
- Quyết định kiến trúc hoặc công nghệ
- Thiết kế feature mới chưa có trong roadmap
- Tối ưu hóa performance hoặc UX

## Các Bước

### Bước 1: Phân Tích Yêu Cầu
- Tóm tắt lại yêu cầu bằng ngôn ngữ của mình
- Xác định: Constraints (ràng buộc), Goals (mục tiêu), Non-goals (không làm)
- Check KI: roadmap có đề cập không? Đã có precedent chưa?
- Hỏi clarifying questions nếu yêu cầu mơ hồ

### Bước 2: Research
- Search web cho best practices, case studies
- Đọc code hiện tại để hiểu patterns đang dùng
- Xác định dependencies và impacts
- Tìm xem cộng đồng giải quyết bài toán tương tự thế nào

### Bước 3: Đề Xuất 2-3 Phương Án
Trình bày mỗi phương án với format:

```markdown
### Phương án A: [Tên]
**Mô tả:** [1-2 câu]
**Ưu điểm:**
- ...
**Nhược điểm:**
- ...
**Effort:** [Low / Medium / High]
**Risk:** [Low / Medium / High]
```

### Bước 4: Bảng So Sánh Tradeoff
| Tiêu chí | Phương án A | Phương án B | Phương án C |
|:---------|:------------|:------------|:------------|
| Complexity | ... | ... | ... |
| Performance | ... | ... | ... |
| Maintainability | ... | ... | ... |
| Time to implement | ... | ... | ... |
| Scalability | ... | ... | ... |

### Bước 5: Khuyến Nghị
- Đưa ra recommendation có lý do rõ ràng
- Nói rõ: "Nếu ưu tiên X thì chọn A, nếu ưu tiên Y thì chọn B"
- **⏸️ DỪNG — CHỜ USER QUYẾT ĐỊNH**

### Bước 6: Thực Hiện (sau khi user chọn)
- Chuyển sang workflow phù hợp (new-feature, refactor, etc.)
- Hoặc tạo implementation plan chi tiết
