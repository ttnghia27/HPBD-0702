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
    badge: "Chút đôi lời gửi cho em",
    subtitle: "Nhập đúng ngày đặc biệt của em để vào xem nha",
    /** Gợi ý ẩn mặc định — chỉ hiện khi bấm nút "Cần gợi ý?" */
    hint: "Gợi ý nhỏ: Ngày sinh của em theo dạng DDMMYYYY (8 chữ số) ♡",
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
      "Trình duyệt chưa cho tự phát nhạc, em bấm vô hình cái đĩa góc màn hình nhen!",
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
  wishHeader: "Anh Có Vài Điều Muốn Nhắn Nhủ Với Em",
  wishParagraphs: [
    { heading: true, text: "Gửi em" },
    {
      text: "Chúc em tuổi mới luôn có thiệt nhiều người luôn quý mến và bên cạnh. Mong em gặp được nhiều người bạn tốt và đối xử với em hết lòng. Đi tới đâu em cũng được trân trọng, lắng nghe và lúc nào cũng thấy vui vẻ, bình yên nha.",
    },
    {
      text: "Đừng có ôm hết chuyện vô đầu rồi tự rầu một mình nhen. Bữa nào thấy oải quá thì cứ gác qua một bên, ngủ một giấc cho đã hoặc đi ăn món gì ngon ngon. Có chuyện gì bực mình cứ kể anh nghe, anh ngồi nghe em sấy thoải mái luôn.",
    },
    {
      text: "Hôm nay sinh nhật mà, cho phép bản thân được thong thả chút nha. Ăn miếng bánh kem, thổi nến rồi ước điều em thích nhất đi. Mong những điều tốt đẹp nhất sẽ luôn chờ em ở phía trước.",
    },
    { heading: true, text: "Chúc em sinh nhật vui vẻ nha!" },
  ] satisfies WishParagraph[],

  /**
   * -------------------------------------------------------------------
   * 6. HIỆU ỨNG MỞ PHONG BÌ THƯ (SAU KHI NHẬP ĐÚNG MẬT KHẨU)
   * -------------------------------------------------------------------
   */
  envelope: {
    badge: "Đã mở khóa thành công",
    title: "Có Một Bức Thư Nhỏ Gửi Em",
    subtitle: "Bấm vô con dấu trái tim hoặc nút bên dưới để mở thư nhen ♡",
    openLabel: "Mở thiệp ngay",
  },

  /**
   * -------------------------------------------------------------------
   * 7. ĐẾM NGƯỢC SINH NHẬT & MỐC NGÀY ĐẶC BIỆT
   * -------------------------------------------------------------------
   * Chỉnh ngày/tháng/năm sinh ở đây để countdown tự động tính chính xác.
   */
  countdown: {
    birthMonth: 2,
    birthDay: 7,
    birthYear: 2006,
    todayTitle: "Hôm Nay Là Sinh Nhật Em Đó!",
    todaySubtitle: "Chúc em một ngày thiệt vui, thiệt trọn vẹn và ngập tràn niềm cười nhen ♡",
    upcomingLabel: "Đếm ngược tới sinh nhật tiếp theo (07/02)",
    milestoneLabel: "Em đã mang niềm vui tới thế giới này được",
  },

  /**
   * -------------------------------------------------------------------
   * 8. BÁNH SINH NHẬT & TƯƠNG TÁC THỔI NẾN ƯỚC NGUYỆN
   * -------------------------------------------------------------------
   */
  cake: {
    badge: "Nghi thức sinh nhật",
    title: "Ước Một Điều Rồi Thổi Nến Nha",
    instruction: "Chạm trực tiếp vào từng ngọn nến hoặc bấm nút bên dưới để thổi tắt hết nến.",
    blowButtonLabel: "Ước một điều & thổi nến",
    relightButtonLabel: "Thắp lại nến",
    candleCount: 5,
    wishUnlockedTitle: "Điều ước đã được gửi lên mây rồi ✨",
    wishUnlockedText:
      "Chúc điều em vừa ước sớm thành sự thật. Mong cả năm mới của em nhẹ nhàng, bình yên và gặp toàn chuyện dễ thương nha!",
  },

  /**
   * -------------------------------------------------------------------
   * 9. LỌ ĐIỀU ƯỚC — RÚT NGẪU NHIÊN MẨU NHẮN NHỎ
   * -------------------------------------------------------------------
   * Bạn có thể thêm, bớt hoặc sửa từng câu nhắn ngắn trong mảng `notes`.
   */
  wishJar: {
    badge: "Lọ điều ước nhỏ",
    title: "Rút Một Lời Chúc Nhỏ",
    subtitle: "Mỗi lần bấm là một mẩu nhắn ngẫu nhiên khác nhau, thử rút coi hôm nay trúng câu gì nè!",
    drawButtonLabel: "Rút một lời chúc nhỏ",
    notes: [
      "Hôm nay em nhớ uống đủ nước và ăn đúng bữa nghe chưa!",
      "Mỗi khi thấy mệt, nghỉ 10 phút hít thở sâu rồi tính tiếp nha.",
      "Cười một cái coi nào — cười lên là nhìn sáng bừng liền á.",
      "Chúc em đi học, đi làm suôn sẻ, deadline né em xa thiệt xa.",
      "Mong em luôn gặp người thật lòng, tử tế và dịu dàng với em.",
      "Tối nay nhớ ngủ sớm chút nha, đừng có thức khuya bấm điện thoại hoài.",
      "Chúc em luôn giữ được sự tự tin và niềm vui từ những điều nhỏ xíu.",
      "Bữa nào thèm món gì ngon thì tự thưởng cho mình một bữa liền đi!",
      "Em giỏi hơn em nghĩ nhiều lắm á, cứ vững bụng mà bước tiếp nhen.",
      "Có chuyện gì khó chịu thì kể anh nghe, không cần giữ trong lòng một mình.",
      "Chúc túi tiền của em lúc nào cũng rủng rỉnh, mua gì cũng vừa ý.",
      "Mong năm mới của em có thật nhiều nắng đẹp và những ngày nhẹ đầu.",
    ],
  },

  /**
   * -------------------------------------------------------------------
   * 10. BẤT NGỜ ẨN — TÁI BÚT (P.S.)
   * -------------------------------------------------------------------
   * Mở ra khi em đọc hết khung lời chúc HOẶC bấm đủ `unlockTaps` lần
   * vào biểu tượng bánh kem / trái tim ở cuối trang.
   */
  secretPostscript: {
    triggerHint: "Bấm đủ 5 lần vào biểu tượng nhỏ ở trên (hoặc đọc hết thư) để mở bí mật nha",
    unlockTaps: 5,
    badge: "Bí mật nhỏ vừa mở",
    title: "Tái bút (P.S.)",
    paragraphs: [
      "Nếu em đọc được tới dòng này nghĩa là em đã kiên nhẫn đi hết góc nhỏ anh làm rồi đó.",
      "Cảm ơn em đã dành chút thời gian mở quà, coi hình và đọc hết mấy dòng lủng củng này nha.",
      "Chúc em tuổi mới luôn bình an, rạng rỡ và vui vẻ mỗi ngày — sinh nhật thật vui nhen!",
    ],
  },

  /**
   * -------------------------------------------------------------------
   * 11. THÔNG TIN KHI BẤM CHIA SẺ TRANG
   * -------------------------------------------------------------------
   */
  share: {
    title: "Chúc Mừng Sinh Nhật Em Thơ ♡",
    text: "Một góc nhỏ lưu giữ lời chúc và vài tấm hình dễ thương gửi tặng ngày sinh nhật em.",
  },
} as const;
