# English Adventure 🦉 – Luyện thi vào lớp 6 mỗi ngày

Website cho bé ~10 tuổi luyện tiếng Anh 15–20 phút/ngày, dựa trên các đề **Mock Test – Entrance Exam to Grade 6** (kèm đáp án & giải thích tiếng Việt).

## Mỗi ngày một nhiệm vụ (~15 câu)
1. ✏️ **Làm bài** – trọng âm (nghe từng từ), phát âm (có phần gạch chân), xếp từ thành câu (bấm chọn từ), ngữ pháp/từ vựng, đọc hiểu (có nghe bài đọc + bản dịch). Sau mỗi câu có giải thích tiếng Việt.
2. 👂 **Góc Nghe** – nghe 3 câu rồi xếp lại thành câu hoàn chỉnh.
3. 🎤 **Góc Nói** – nghe mẫu, đọc theo; trình duyệt chấm điểm và tô đỏ từ đọc chưa rõ.

Có thêm: chuỗi ngày học, sao thưởng, bản đồ 4 "thế giới", ôn lại các câu làm sai, giọng đọc chậm 🐢.

## Chạy thử
```bash
python3 -m http.server 8000   # rồi mở http://localhost:8000
```
Không cần build; có thể đưa lên GitHub Pages. Dùng Chrome/Edge để nghe giọng đọc và chấm điểm phần nói. Tiến độ lưu trong trình duyệt của bé (localStorage).

## Dữ liệu
`data/exam.js` được tạo tự động từ các file PDF (Mock Test 1, 2, 4, 5 – 240 câu). File "Mock Test 3" đã gửi trùng nội dung Mock Test 2 nên chưa đưa vào.
Thêm đề mới: thêm một phần tử vào `window.EXAM` theo cùng cấu trúc rồi thêm vào `WORLDS` trong `js/app.js`.
