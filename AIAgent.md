Hãy đóng vai một Senior Frontend Developer & UI/UX Designer giàu kinh nghiệm. Hãy thiết kế và viết mã nguồn hoàn chỉnh cho một trang web chúc mừng sinh nhật người yêu sử dụng hệ sinh thái Vue hiện đại với các yêu cầu kỹ thuật và giao diện chi tiết sau:

1. CÔNG NGHỆ & KIẾN TRÚC DỰ ÁN:
- Framework: Vue 3 (Composition API với `<script setup lang="ts">`), khởi tạo bằng Vite + TypeScript.
- Styling: Tailwind CSS v4 (cấu hình qua plugin `@tailwindcss/vite`, sử dụng `@import "tailwindcss";` và khai báo biến màu/font trong `@theme inline`).
- UI Component Library: `shadcn-vue` (xây dựng trên Reka UI, ưu tiên phong cách bo tròn mềm mại như preset/style `maia`). Dùng đúng các component hiện hành của shadcn-vue:
  - `Card`, `Button`, `Badge`, `Tooltip`
  - `InputOTP` (không dùng `pin-input` cũ) cho ô nhập mật mã 8 số
  - `Carousel` để vuốt 5 tấm ảnh chính mượt mà trên điện thoại
  - `Dialog` để phóng to ảnh (lightbox) hoặc xem lại lời chúc/ghi chú chi tiết
  - `Sonner` (không dùng `toast` cũ) để hiển thị thông báo ngọt ngào khi nhập sai/đúng mật mã hoặc trạng thái nhạc nền
- Icons: `@lucide/vue` (không dùng `lucide-vue-next` cũ).
- Quản lý dữ liệu tập trung: Tách toàn bộ thông tin dễ thay đổi (mật khẩu, mảng 15 ảnh nền kiểu Netflix, mảng 5 ảnh chính kèm chú thích & ngày kỷ niệm, nội dung lời chúc, đường dẫn nhạc MP3) vào một file riêng `src/config/birthday.ts` có chú thích tiếng Việt rõ ràng.
- Cấu trúc component gọn gàng:
  - `src/components/NetflixMarqueeBg.vue` (nền 15 ảnh cuộn ngang)
  - `src/components/PasswordGate.vue` (khung nhập mật khẩu)
  - `src/components/FeaturedMemories.vue` (5 tấm ảnh chính có hiệu ứng chuyển động)
  - `src/components/ScrollingWish.vue` (đoạn text chạy từ dưới lên kiểu credit phim)
  - `src/components/FloatingMusicPlayer.vue` (nút icon nhạc cố định)
  - `src/components/FloatingDecor.vue` (cánh hoa, trái tim, hạt sáng bay chậm)

2. PHONG CÁCH & BẢNG MÀU TỔNG THỂ:
- Chủ đề: Lãng mạn, ngọt ngào, ấm áp, mang cảm giác điện ảnh (cinematic) dịu nhẹ.
- Ghi đè CSS variables của `shadcn-vue` trong `src/style.css` bằng bảng màu pastel hài hòa:
  - Hồng nhạt pastel: `#FFD6E0`, `#FFE5EC`, `#F9B5C4`
  - Vàng nhạt kem: `#FFF6CC`, `#FFF9E6`, `#FDE4A6`
  - Màu chữ nâu trầm / hồng đất đậm: `#5C3A41`, `#7A4E57` (đảm bảo độ tương phản dễ đọc, không bị chói)
- Hiệu ứng thị giác: Glassmorphism (kính mờ `backdrop-blur`), bo góc mềm, đổ bóng hồng/vàng dịu, thêm hạt sáng, ngôi sao nhỏ, trái tim hoặc cánh hoa bay chậm ở lớp nền.

3. KIỂU CHỮ (TYPOGRAPHY) HỖ TRỢ ĐẦY ĐỦ TIẾNG VIỆT:
- Nhúng Google Fonts có subset `vietnamese` trong `index.html` và map vào `@theme inline` của Tailwind CSS v4:
  - Font tiêu đề & họa tiết: `Dancing Script` hoặc `Charm` (nét viết tay bay bổng, giàu họa tiết, ưa nhìn).
  - Font nội dung & đoạn chữ chạy: `Cormorant Garamond`, `Playfair Display` hoặc `Mali` (dịu dàng, dễ đọc trên cả màn hình nhỏ).
- Trang trí tiêu đề bằng đường viền mảnh, icon ngôi sao/trái tim từ `@lucide/vue` và ánh nhũ vàng nhạt tinh tế.

4. MÀN HÌNH KHÓA ĐẦU VÀO (PASSWORD GATE):
- Nền phía sau thiết kế theo phong cách trang duyệt phim của Netflix: gồm 3–4 hàng ngang hiển thị tổng cộng **15 tấm ảnh** (dùng URL ảnh placeholder hợp lệ để xem trước ngay), xếp thẳng hoặc nghiêng nhẹ, tự động cuộn ngang vô tận ngược chiều nhau (CSS infinite marquee mượt 60fps, GPU-accelerated). Phủ thêm lớp gradient mờ pha hồng nhạt và vàng nhạt để làm nổi bật khung nhập ở giữa.
- Hộp nhập mật khẩu ở chính giữa dùng `Card` kính mờ của `shadcn-vue`:
  - Lời chào dễ thương (ví dụ: "Chào mừng đến với thế giới nhỏ của chúng mình — Nhập mật mã đặc biệt để mở quà nhé!").
  - Kết hợp `InputOTP` (8 ô nhập, có thể hiển thị dạng chấm/trái tim bí mật hoặc hiện số) và bàn phím số (numpad tròn thiết kế bằng `Button`) để dễ bấm trên điện thoại lẫn laptop.
  - Mật khẩu chính xác: **07022006**.
  - Khi nhập SAI: rung nhẹ khung `Card` (shake keyframe), hiển thị thông báo `Sonner` dễ thương ("Ơ kìa, thử nhớ lại ngày đặc biệt xem nào!"), tự xóa sau 0.8s để nhập lại.
  - Khi nhập ĐÚNG: bắn pháo hoa giấy màu pastel (confetti bằng Canvas thuần nhẹ hoặc `canvas-confetti`), chuyển cảnh mượt bằng Vue `<Transition>` sang màn hình chính và cố gắng tự phát nhạc nền (nếu trình duyệt chặn autoplay thì dùng `Sonner` nhắc nhẹ bấm icon nhạc).

5. NỘI DUNG MÀN HÌNH CHÍNH (SAU KHI MỞ KHÓA):
- Giữ nền gradient hồng - vàng dịu mắt có chiều sâu kèm hiệu ứng hạt sáng/trái tim bay nhẹ.
- Khu vực hiển thị **5 tấm ảnh chính nổi bật**:
  - Trên laptop/desktop: bố cục cân đối kiểu Polaroid nghệ thuật / vòng cung kỷ niệm với hiệu ứng lần lượt xuất hiện (staggered fade-in + bay lên), nổi nhẹ (floating) và zoom chậm kiểu Ken Burns. Di chuột sẽ phóng to nhẹ và hiện chú thích/ngày chụp.
  - Trên điện thoại: chuyển sang `Carousel` vuốt ngang của `shadcn-vue` mượt mà để không chiếm quá nhiều chiều dọc.
  - Bấm vào bất kỳ tấm ảnh nào sẽ mở `Dialog` phóng to (lightbox) hiển thị ảnh sắc nét kèm dòng kỷ niệm riêng.
- Khu vực **đoạn văn bản chúc mừng chạy từ dưới lên** (credit phim điện ảnh):
  - Đặt trong `Card` kính mờ có viền mảnh trang nhã, chữ thoáng, căn lề đẹp.
  - Tự động cuộn mượt từ dưới lên (dùng CSS keyframes hoặc `requestAnimationFrame` để không giật lag), hỗ trợ lặp vô hạn hoặc nút "Đọc lại từ đầu" / "Tạm dừng - Tiếp tục".
  - Chạm/di chuột vào khung chữ sẽ tự động **tạm dừng** để đọc kỹ, và cho phép tự kéo tay (scroll) nếu muốn đọc nhanh hoặc tua lại.
  - Dùng sẵn một đoạn lời chúc sinh nhật ngọt ngào, dễ thay trong `src/config/birthday.ts`.

6. NÚT ĐIỀU KHIỂN NHẠC (FLOATING MUSIC ICON):
- Đặt cố định ở góc màn hình (dễ bấm bằng ngón tay cái trên điện thoại, kèm `Tooltip` trên desktop).
- Dùng `Button` bo tròn của `shadcn-vue` kết hợp icon đĩa nhạc/nốt nhạc từ `@lucide/vue`: khi phát nhạc sẽ xoay tròn mượt và tỏa vòng sóng pastel (pulse ring); khi tắt sẽ đứng yên.
- Nhúng thẻ `<audio loop>` trỏ tới file `/music.mp3` (trong thư mục `public/`) và chú thích rõ cách thay bài hát.

7. TƯƠNG THÍCH ĐA THIẾT BỊ (RESPONSIVE):
- Thiết kế mobile-first bằng các breakpoint của Tailwind (`sm`, `md`, `lg`, `xl`), hiển thị cân đối từ điện thoại dọc (360px–430px), tablet đến laptop/màn hình rộng.
- Khung mật khẩu không bị tràn màn hình điện thoại; bàn phím số bấm thoải mái (tối thiểu 44×44px mỗi nút).

8. YÊU CẦU ĐẦU RA:
- Xuất đầy đủ cấu trúc thư mục, lệnh cài đặt các package/component cần thiết và code hoàn chỉnh từng file (`index.html`, `src/style.css`, `src/config/birthday.ts`, `src/App.vue` và toàn bộ các component trong `src/components/`).
- Không dùng thư viện animation nặng không cần thiết; ưu tiên CSS transition/keyframes mượt mà 60fps.
- Đảm bảo chạy ngay không lỗi TypeScript sau khi `npm install` và `npm run dev`.