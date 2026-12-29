Bạn là Senior Frontend Developer và UI/UX Designer giàu kinh nghiệm. Hãy đọc toàn bộ mã nguồn được đóng gói trong file `repomix-output.xml` của dự án trước khi thực hiện thay đổi.

Đây là trang web chúc mừng sinh nhật bằng Vue 3, Composition API, `<script setup lang="ts">`, Vite, TypeScript, Tailwind CSS và các component shadcn-vue/Reka UI. Hãy giữ nguyên công nghệ, phong cách lãng mạn/pastel và cấu trúc dự án hiện tại.

## Mục tiêu

1. Tối ưu hiệu năng để trang web mượt trên điện thoại yếu, laptop và PC.
2. Giảm lag, giật, mức sử dụng RAM/GPU và thời gian tải trang.
3. Thêm các chức năng, tương tác cảm xúc và hiệu ứng phù hợp với chủ đề sinh nhật mà không làm trang trở nên nặng hay rối mắt.
4. Giữ nguyên toàn bộ chức năng hiện tại: màn hình nhập mật khẩu, 15 ảnh nền marquee, 5 ảnh kỷ niệm, lightbox, lời chúc chạy, điều khiển nhạc và giao diện responsive.

## Yêu cầu tối ưu hiệu năng & kỹ thuật

- Ưu tiên CSS `transform` và `opacity`; tránh animation liên tục trên `top`, `left`, `width`, `height`, `filter`, `blur`, `box-shadow` hoặc `background-position`.
- Tối ưu ảnh: dùng `loading="lazy"`, `decoding="async"`, kích thước phù hợp, `content-visibility` khi hợp lý, tránh tải nhiều ảnh lớn cùng lúc và đặt rõ `aspect-ratio` hoặc kích thước khung để tránh nhảy bố cục (CLS).
- Giảm số lượng DOM node, animation và particle đang hoạt động đồng thời.
- Nếu dùng `<canvas>` cho confetti hoặc hạt bay, chỉ dùng duy nhất 1 lớp canvas `pointer-events: none`, giới hạn `devicePixelRatio` tối đa `1.5` trên mobile và giới hạn số hạt tối đa (khoảng 25–40 hạt trên mobile, 60–80 hạt trên desktop).
- Dùng `requestAnimationFrame` có giới hạn frame rate phù hợp, tự động tạm dừng animation khi tab không visible (`visibilitychange`).
- Dùng `IntersectionObserver` để chỉ chạy animation hoặc tải tài nguyên khi phần tử xuất hiện; với hiệu ứng reveal chạy 1 lần, gọi `unobserve()` ngay sau khi kích hoạt.
- Dừng các marquee, hiệu ứng bay, confetti hoặc animation không cần thiết khi người dùng bật `prefers-reduced-motion: reduce`.
- Hạn chế import toàn bộ thư viện nặng; ưu tiên dynamic import cho chức năng ít dùng và không thêm thư viện animation nặng nếu CSS hoặc API trình duyệt có thể đáp ứng.
- Chỉ giữ audio preload cần thiết và không tự phát âm thanh nếu trình duyệt không cho phép.
- Kiểm tra lại việc dùng `backdrop-filter`, glow, blur, `box-shadow` và gradient có thể gây lag trên điện thoại.
- Dùng `100dvh` thay vì `100vh` cho các màn hình full-height (màn hình mật khẩu, lightbox) và áp dụng `env(safe-area-inset-bottom)` cho các nút nổi để không bị thanh điều hướng của Safari/Chrome che khuất.
- Dọn dẹp tài nguyên nghiêm ngặt: hủy toàn bộ `IntersectionObserver`, `ResizeObserver`, `requestAnimationFrame`, timer và event listener trong `onUnmounted` hoặc `onScopeDispose` để tránh memory leak.
- Đảm bảo thao tác vuốt, cuộn, click và mở ảnh đáp ứng nhanh.
- Tối ưu dựa trên nguyên nhân thực tế trong mã nguồn thay vì tối ưu theo suy đoán.
- Không thay đổi mật khẩu, cấu hình ảnh, nhạc hoặc nội dung sinh nhật sẵn có trừ khi cần sửa lỗi.

## Các chức năng & hiệu ứng bổ sung

### 1. Điểm nhấn cảm xúc & Tương tác sinh nhật (nhẹ, không cần thư viện ngoài)
- **Mở thư / mở quà khi mở khóa:** Hiệu ứng mở thư hoặc mở quà nhẹ nhàng sau khi nhập đúng mật khẩu.
- **Nâng cấp màn hình mật khẩu:** Thêm nút gợi ý mật khẩu tinh tế (ẩn mặc định), hiệu ứng rung nhẹ bằng CSS `transform: translateX` kèm lời nhắn dễ thương khi nhập sai, và ghi nhớ trạng thái đã mở khóa trong `sessionStorage` (kèm nút "Khóa lại để xem từ đầu").
- **Tương tác thổi nến ước nguyện:** Thêm một khu vực nhỏ với bánh sinh nhật SVG/CSS tối giản và vài ngọn nến đang cháy nhẹ. Khi người dùng chạm vào nến (hoặc bấm nút "Ước một điều & thổi nến"), nến tắt kèm hiệu ứng khói mờ nhẹ, bắn một đợt pháo giấy pastel ngắn trên Canvas 2D và hiện ra một lời chúc đặc biệt.
- **Lọ điều ước / Nút "Rút một lời chúc nhỏ":** Cho phép bấm để mở ngẫu nhiên các mẩu nhắn ngắn dễ thương, tạo lý do để người nhận tương tác nhiều lần.
- **Countdown:** Đếm ngược đến ngày sinh nhật hoặc đếm ngày đến/từ một mốc kỷ niệm.
- **Bất ngờ ẩn (Easter Egg):** Khi người dùng đọc hết lời chúc hoặc nhấn đủ số lần vào biểu tượng bánh kem/trái tim ở cuối trang, mở ra một đoạn "Tái bút (P.S.)" bí mật nhẹ nhàng.
- **Phần cuối trang:** Có nút trở lại đầu trang, lời chúc nhỏ và hiệu ứng chạm thả tim/lấp lánh nhẹ (tap-to-sparkle) với cơ chế giới hạn số hạt tối đa (object pooling) để tuyệt đối không tụt FPS.

### 2. Nâng cấp trải nghiệm xem ảnh, đọc lời chúc & nghe nhạc
- **Chuyện đằng sau 5 ảnh kỷ niệm:** Hỗ trợ hiển thị caption ngắn và ngày kỷ niệm tinh tế (kiểu khung Polaroid hoặc trong Lightbox) để bộ ảnh mang cảm giác kể chuyện.
- **Cải thiện Carousel & Lightbox:** Cảm giác vuốt tự nhiên trên điện thoại; Lightbox hỗ trợ vuốt trái/phải, xem ảnh trước/kế tiếp, nút đóng lớn dễ bấm và khóa cuộn nền.
- **Điều khiển lời chúc:** Thêm nút "Đọc lại", "Tạm dừng", "Cuộn nhanh" và nút sao chép lời chúc hoặc chia sẻ trang.
- **Trải nghiệm nhạc tinh tế:** Thông báo nhạc nhẹ nhàng, không gây phiền; hiển thị tên bài hát đang phát; biểu tượng đĩa nhạc xoay mượt bằng CSS `transform: rotate` (dùng `animation-play-state: paused` khi dừng để tiết kiệm CPU) và hiệu ứng tăng âm lượng dần (fade-in) khi bắt đầu phát.

### 3. Tiện ích giao diện, chế độ hiển thị & Storytelling
- **Chế độ "Ánh nến" (Candlelight / Soft Night Theme):** Chuyển nhanh giữa tông pastel sáng ban ngày và tông pastel trầm ấm dịu mắt (phù hợp khi mở web lúc nửa đêm), lưu lựa chọn vào `localStorage`.
- **Kiểm soát hiệu năng cho người dùng:** Nút "Bật/tắt hiệu ứng" để giảm tải thiết bị và chế độ "Tiết kiệm pin" tự động giảm particle/marquee trên điện thoại cấu hình thấp.
- **Nhịp điệu hiển thị:** Thanh tiến trình đọc siêu mảnh ở mép trên cùng cập nhật bằng `transform: scaleX(...)` (không gây reflow) và hiệu ứng Scroll Reveal nhẹ bằng `opacity` + `translateY`.
- **Hỗ trợ truy cập (Accessibility):** Hỗ trợ bàn phím (Escape, mũi tên trái/phải...), focus rõ ràng, `aria-label`, độ tương phản tốt và vùng chạm thân thiện trên màn hình cảm ứng.

### Nguyên tắc tích hợp tính năng
- Chỉ chọn và tích hợp hài hòa những tính năng thực sự phù hợp với bố cục sẵn có trong `repomix-output.xml`; không nhồi nhét làm rối giao diện, giữ đúng tinh thần tinh tế, lãng mạn và gọn gàng.
- Gom toàn bộ nội dung mẫu mới thêm vào (câu chúc ngẫu nhiên, lời nhắn bí mật, gợi ý mật khẩu, caption kỷ niệm, mốc countdown) vào một file config/data riêng (hoặc nối tiếp file config sẵn có), có ghi chú rõ để chủ web tự thay nội dung cá nhân.

## Quy trình làm việc

1. Phân tích toàn bộ cấu trúc và các file quan trọng trong `repomix-output.xml`.
2. Liệt kê ngắn gọn các vấn đề hiệu năng hiện tại và các điểm sẽ cải thiện.
3. Áp dụng thay đổi trực tiếp vào mã nguồn hiện tại (ưu tiên xử lý dứt điểm tối ưu hiệu năng trước, sau đó tích hợp các tính năng mới trên nền đã tối ưu).
4. Giữ code TypeScript, Vue và Tailwind nhất quán với project.
5. Tách hoặc tái sử dụng component/composable khi cần để code gọn, sạch và dễ bảo trì.
6. Không tạo file prompt hoặc tài liệu thừa.
7. Không xóa hoặc thay đổi nội dung cá nhân ngoài yêu cầu.
8. Kiểm tra build bằng `npm run build`.
9. Nếu có lỗi TypeScript hoặc runtime, sửa cho đến khi build thành công hoàn toàn.
10. Tóm tắt rõ các file đã thay đổi và lý do thay đổi.

## Yêu cầu kiểm thử

- Kiểm tra giao diện trên điện thoại 360px–430px, tablet và desktop.
- Kiểm tra hoạt động khi bật `prefers-reduced-motion: reduce`, chế độ Ánh nến và chế độ Tiết kiệm pin.
- Kiểm tra khi ẩn tab rồi quay lại (animation và tài nguyên phải dừng/khôi phục đúng).
- Kiểm tra đầy đủ: mật khẩu (đúng/sai/gợi ý/khóa lại), mở thư, carousel, lightbox, nhạc, cuộn lời chúc, thổi nến và lọ điều ước.
- Đảm bảo không bị tràn ngang, không nhảy bố cục và không bị treo khi đổi kích thước màn hình.
- Đảm bảo không có lỗi TypeScript, console error hoặc memory leak rõ ràng.

Ưu tiên hàng đầu: trang phải đẹp và giàu cảm xúc, nhưng quan trọng nhất là **mượt, nhẹ, ổn định** và dùng tốt trên cả điện thoại yếu lẫn laptop/PC.