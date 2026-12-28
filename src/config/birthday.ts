/**
 * =====================================================================
 * FILE CẤU HÌNH TẬP TRUNG CHO TRANG WEB SINH NHẬT
 * =====================================================================
 * Bạn chỉ cần chỉnh sửa file này để thay đổi:
 *  - Mật khẩu mở quà
 *  - Tên người yêu / tiêu đề / thông báo
 *  - 15 tấm ảnh nền cuộn ngang kiểu Netflix
 *  - 5 tấm ảnh kỷ niệm chính (kèm ngày chụp, chú thích & lời nhắn riêng)
 *  - Toàn bộ đoạn thư chúc mừng sinh nhật chạy từ dưới lên
 *  - Đường dẫn nhạc nền MP3
 *
 * 💡 Mẹo dùng ảnh cá nhân:
 *  1. Chép ảnh của bạn vào thư mục `public/images/` (ví dụ: `public/images/bg-01.webp`)
 *  2. Thay URL bên dưới thành `/images/bg-01.webp`
 */

export interface BackgroundPhoto {
  /** Mã định danh duy nhất */
  id: number;
  /** Đường dẫn ảnh (URL ngoài hoặc đường dẫn trong thư mục public/) */
  src: string;
  /** Mô tả ngắn cho ảnh (hỗ trợ trợ năng alt) */
  alt: string;
}

export interface FeaturedMemory {
  /** Mã định danh duy nhất */
  id: number;
  /** Đường dẫn ảnh chất lượng cao */
  src: string;
  /** Tiêu đề ngắn trên khung Polaroid */
  title: string;
  /** Ngày kỷ niệm hoặc ngày chụp */
  date: string;
  /** Địa điểm nhỏ (tùy chọn) */
  location: string;
  /** Lời nhắn ngắn hiện khi di chuột / trong khung lightbox */
  caption: string;
  /** Góc nghiêng nghệ thuật trên màn hình máy tính (đơn vị: độ) */
  tilt: number;
  /** Độ dịch chuyển dọc tạo bố cục vòng cung kỷ niệm trên desktop (px) */
  arcOffset: number;
}

export interface WishParagraph {
  /** Nếu true sẽ hiển thị kiểu tiêu đề nhỏ nhấn mạnh */
  heading?: boolean;
  /** Nếu true sẽ hiển thị kiểu chữ ký cuối thư */
  signature?: boolean;
  /** Nội dung dòng / đoạn văn */
  text: string;
}

export const BIRTHDAY_CONFIG = {
  /**
   * -------------------------------------------------------------------
   * 1. MẬT KHẨU MỞ KHÓA (đúng 8 chữ số)
   * -------------------------------------------------------------------
   * Ví dụ: ngày sinh nhật dạng DDMMYYYY -> "07022006"
   */
  passcode: "07022006",

  /** Tên gọi thân mật của người thương */
  recipientName: "Em",

  /** Tên người gửi (hiển thị ở chữ ký cuối thư) */
  senderName: "Anh của em",

  /** Ngày đặc biệt hiển thị trên huy hiệu (badge) */
  specialDate: "07 · 02 · 2006",

  /** Gợi ý nhẹ nhàng dưới khung nhập mật mã */

  /** Nội dung chữ trên màn hình khóa */
  gate: {
    badge: "Chút đôi lời gửi cho em Thơ",
    subtitle: "Nhập đúng ngày đặc biệt của em Thơ để vào xem nha",
    wrongToastTitle: "Sai rồi đó thấy chưa liuliu",
    wrongToastDescription:
      "Nhớ lại coi ngày sinh của ai dễ thương nhất á hì hì",
    successToastTitle: "Đúng rồi nè",
    successToastDescription:
      "Vô coi mấy tấm hình với vài dòng anh viết cho em nhe.",
  },

  /** Tiêu đề phần màn hình chính sau khi mở khóa */
  hero: {
    badge: "Sinh nhật vui vẻ nhaaaa 07/02",
    title: "Chúc Mừng Sinh Nhật Em Thơ 12 Tuổi",
    subtitle:
      "Gom mấy tấm hình dễ thương của em kèm theo vài dòng anh viết cho em.",
  },

  /**
   * -------------------------------------------------------------------
   * 2. NHẠC NỀN MP3
   * -------------------------------------------------------------------
   * Cách thay bài hát:
   *  1. Chọn file nhạc định dạng .mp3 bạn thích
   *  2. Đổi tên thành `music.mp3` rồi đặt vào thư mục `public/` (`public/music.mp3`)
   *  3. Hoặc đổi giá trị `src` bên dưới thành đường dẫn file khác trong `public/`
   */
  music: {
    // Dùng raw `&` (không encode thành %26) vì Vite dev server không decode %26 trong thư mục public/
    src: "/Music/Christina Perri - A Thousand Years (Piano & Cello Cover) - The Piano Guys.mp3",
    title: "A Thousand Years (Piano & Cello Cover) — The Piano Guys",
    autoplayBlockedTitle: "Bật nhạc lên nghe cho vui tai nha ♪",
    autoplayBlockedDescription:
      "Trình duyệt chưa cho tự phát nhạc, em bấm vô hình cái đĩa góc màn hình nghen!",
    missingFileDescription:
      "Chưa phát được file nhạc trong public/Music/ — kiểm tra lại tên file MP3 nha!",
  },

  /**
   * -------------------------------------------------------------------
   * 3. MẢNG 15 ẢNH NỀN PHONG CÁCH NETFLIX (CHIA 3 HÀNG × 5 ẢNH)
   * -------------------------------------------------------------------
   * Đã kết nối trực tiếp tới các ảnh trong `public/Images/BG/` (sắp theo thứ tự 6 → 20).
   */
  backgroundPhotos: [
    // Hàng 1 (cuộn sang trái)
    { id: 1, src: "/Images/BG/89d9112d2e70ad2ef46114.webp", alt: "1" },
    { id: 2, src: "/Images/BG/246e7750490dca53931c10.webp", alt: "2" },
    { id: 3, src: "/Images/BG/e1bcd028ef756c2b356412.webp", alt: "3" },
    { id: 4, src: "/Images/BG/b2685c3a6367e039b97616.webp", alt: "4" },
    { id: 5, src: "/Images/BG/79de6a03555ed6008f4f11.webp", alt: "5" },

    // Hàng 2 (cuộn sang phải)
    { id: 6, src: "/Images/BG/c444774a4d17ce49970620.webp", alt: "6" },
    { id: 7, src: "/Images/BG/e58e0ee330beb3e0eaaf6.webp", alt: "7" },
    { id: 8, src: "/Images/BG/023c01193d44be1ae75517.webp", alt: "8" },
    { id: 9, src: "/Images/BG/8637553a6967ea39b37618.webp", alt: "9" },
    { id: 10, src: "/Images/BG/4950b37a8d270e7957368.webp", alt: "10" },

    // Hàng 3 (cuộn sang trái chậm hơn)
    { id: 11, src: "/Images/BG/e48570074f5acc04954b15.webp", alt: "11" },
    { id: 12, src: "/Images/BG/c62f5f77612ae274bb3b9.webp", alt: "12" },
    { id: 13, src: "/Images/BG/8a2745787b25f87ba1347.webp", alt: "13" },
    { id: 14, src: "/Images/BG/beb963ba5de7deb987f613.webp", alt: "14" },
    { id: 15, src: "/Images/BG/4199cd94f1c972972bd819.webp", alt: "15" },
  ] satisfies BackgroundPhoto[],

  /**
   * -------------------------------------------------------------------
   * 4. MẢNG 5 ẢNH CHÍNH NỔI BẬT (BỐ CỤC POLAROID / CAROUSEL)
   * -------------------------------------------------------------------
   * Đã kết nối trực tiếp tới các ảnh trong `public/Images/Main/` (sắp theo thứ tự 1 → 5).
   */
  featuredMemories: [
    {
      id: 1,
      src: "/Images/Main/cac20799-4c9a-4d07-8bfa-3d22d02db1b8.webp",
      title: "Chúc Em Xinh Đẹp",
      date: "Lời chúc 1",
      location: "Ngày nào cũng xinh",
      caption:
        "Mong em ngày càng xinh đẹp, luôn tự tin và rạng rỡ. Lúc nào cũng tươi tắn, yêu đời và nhớ chăm chút cho bản thân em nhiều hơn đó nghe chưa.",
      tilt: 6.2,
      arcOffset: 28,
    },
    {
      id: 2,
      src: "/Images/Main/8f82805889050a5b53144.webp",
      title: "Chúc Em May Mắn",
      date: "Lời chúc 2",
      location: "Bình yên hằng ngày",
      caption:
        "Mong em gặp nhiều may mắn, đi đâu cũng gặp người tốt và làm gì cũng thuận lợi. Hy vọng mỗi ngày trôi qua đều có thêm vài điều khiến em vui.",
      tilt: 2.8,
      arcOffset: 8,
    },
    {
      id: 3,
      src: "/Images/Main/56563072382fbb71e23e3.webp",
      title: "Chúc Em Vững Vàng",
      date: "Lời chúc 3",
      location: "Chuyện gì cũng xong",
      caption:
        "Mong những dự định em đang ấp ủ đều sớm thành hiện thực. Dù đôi lúc có khó khăn, cứ bình tĩnh từng bước, anh tin em sẽ làm được. Cố lên!!!",
      tilt: 0,
      arcOffset: -12,
    },
    {
      id: 4,
      src: "/Images/Main/83bf8e53-8f7e-4f36-bc65-e073264f7b7f.webp",
      title: "Chúc Em Hay Cười",
      date: "Lời chúc 4",
      location: "Cứ vui lên nha",
      caption:
        "Mong em luôn vui vẻ và giữ nụ cười như hiện tại. Dù có những ngày không được như ý, hy vọng em vẫn tìm thấy niềm vui từ những điều nhỏ bé.",
      tilt: -2.5,
      arcOffset: 8,
    },
    {
      id: 5,
      src: "/Images/Main/be8d1478-3e58-40cb-8979-f6de92f1ed2e.webp",
      title: "Chúc Em Khỏe Mạnh",
      date: "Lời chúc 5",
      location: "Luôn khỏe mạnh nha",
      caption:
        "Tuổi mới mong em luôn khỏe mạnh, ăn uống đầy đủ và ngủ nghỉ đúng giờ. Có mệt thì nhớ nghỉ ngơi, đừng cố quá mà quên chăm sóc bản thân nha.",
      tilt: -6,
      arcOffset: 28,
    },
  ] satisfies FeaturedMemory[],

  /**
   * -------------------------------------------------------------------
   * 5. NỘI DUNG LỜI CHÚC SINH NHẬT (CHẠY TỪ DƯỚI LÊN KIỂU CREDIT PHIM)
   * -------------------------------------------------------------------
   * Bạn có thể thêm, bớt hoặc sửa từng đoạn bên dưới tùy ý.
   */
  wishHeader: "Anh Có Vài Điều Muốn Nhắn Nhủ Với Em Thơ",
  wishParagraphs: [
    { heading: true, text: "Gửi em nè," },
    {
      text: "Mới đây mà lại tới tháng hai, đúng ngày sinh nhật của em rồi. Anh hổng khéo tay cũng hổng rành nói lời hay ý đẹp, nên làm cái web nhỏ này gom mấy tấm hình với vài dòng tâm sự gửi tặng em.",
    },
    {
      text: "Từ hồi có em, tự nhiên thấy mấy ngày đi làm hay đi học bình thường cũng vui hơn hẳn. Chiều tối về chỉ cần nhắn nhau vài câu, kể chuyện tào lao trong ngày rồi nghe em cười là thấy nhẹ người liền.",
    },
    {
      text: "Anh thương cái tánh em hay lo cho người khác, thương mấy lúc em hơi quạu chút xíu mà lát sau cũng nguôi mất tiêu, với thích nhất là những lúc hai đứa ngồi ăn chung, chẳng cần nói gì nhiều vẫn thấy thoải mái.",
    },
    { heading: true, text: "Qua tuổi mới rồi, anh chỉ dặn nhỏ:" },
    {
      text: "Đừng có ôm hết chuyện vô đầu rồi tự rầu một mình nghen em. Bữa nào thấy oải quá thì cứ gác qua một bên, ngủ một giấc cho đã hoặc đi ăn món gì ngon ngon. Có chuyện bực mình cứ kể anh nghe, anh ngồi nghe em xả thoải mái.",
    },
    {
      text: "Chúc em thiệt nhiều sức khỏe, làm gì cũng suôn sẻ, đi tới đâu cũng gặp người hiền lành dễ thương. Em cứ sống đúng cái nết tự nhiên của em thôi, vậy là dễ thương dữ lắm rồi.",
    },
    {
      text: "Hôm nay sinh nhật mà, cho phép mình thong thả chút nha. Ăn miếng bánh kem, thổi nến rồi ước điều em thích nhất đi. Còn chuyện sau này, cứ thong dong hai đứa cùng tính tiếp.",
    },
    { heading: true, text: "Sinh nhật vui vẻ nha em, thương em nhiều ♡" },
    { signature: true, text: "Có chuyện gì cứ kêu anh,\nAnh của em" },
  ] satisfies WishParagraph[],
} as const;
