# English Adventure 🦉

Website luyện tiếng Anh mỗi ngày (15–20 phút) cho trẻ 10 tuổi: từ vựng có hình, nghe, nói (chấm phát âm), ngữ pháp.

## Chạy thử
```bash
python3 -m http.server 8000   # rồi mở http://localhost:8000
```
Không cần build. Dùng Chrome/Edge để chấm điểm phần nói (Web Speech API). Có thể đưa lên GitHub Pages.

## Thêm nội dung
Sửa `data/lessons.js` – mỗi bài gồm `vocab`, `listenSentences`, `speak`, `quiz`. Hình dùng emoji hoặc đường dẫn ảnh (`"img/cat.png"`).
Tiến độ (sao, chuỗi ngày) lưu trong trình duyệt của bé (localStorage).
