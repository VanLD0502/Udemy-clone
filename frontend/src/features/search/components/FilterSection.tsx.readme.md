# Documentation: FilterSection.tsx

## Mục đích
Component dùng chung cho các khu vực lọc (Filter) bên Sidebar. Hỗ trợ hiển thị danh sách lựa chọn với logic "Toggle-Radio".

## Input / Output
- **Props:**
    - `title`: Tiêu đề mục lọc (ví dụ: "Category", "Level").
    - `options`: Mảng các đối tượng chứa `id`, `label`, `count` (số lượng kết quả), `icon`.
    - `selectedValue`: Giá trị hiện đang được chọn.
    - `onChange`: Callback khi người dùng thay đổi lựa chọn.
    - `defaultOpen`: Trạng thái đóng/mở mặc định của accordion.

## Logic phức tạp
- **Toggle-Radio Logic**: Khác với Radio button thông thường (phải chọn 1 mục khác mới bỏ được mục cũ), logic này cho phép "bỏ chọn" chính mục đang chọn nếu nhấn lại vào nó. 
    - Nếu `new_id === selected_id` -> `onChange(null)`.
    - Ngược lại -> `onChange(new_id)`.
- **Accordion Animation**: Sử dụng `framer-motion` (`AnimatePresence` + `Layout`) để xử lý hiệu ứng co giãn mượt mà khi đóng/mở các mục lọc.

## Liên kết
- File liên quan: `[SearchPage](../../pages/SearchPage.tsx)`
