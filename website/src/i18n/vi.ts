// Gói tiếng Việt – BẢN GỐC của mọi câu giao diện đã chuyển sang khung dịch. Thêm câu mới: thêm khoá ở đây trước, rồi
// TypeScript sẽ báo các gói en/zh/ja/ko còn thiếu. Thẻ trong câu: <b>đậm</b>, <l>link</l>, <a>link ngoài</a>, <i></i> biểu tượng
// (xem Rich.tsx). {ten} là chỗ điền giá trị.
import type { Lang } from "./index";
import { PRIVACY_SECTIONS, type PrivacySection } from "@/content/privacy";
import { TERMS_SECTIONS, type TermsSection } from "@/content/terms";

const UI = {
  // chung
  "common.loading": "Đang tải…",
  "common.loadingGame": "Đang tải màn chơi…",
  "common.skip": "Bỏ qua đến nội dung chính",
  "common.refTranslation": "Đây là bản dịch tham khảo. Bản tiếng Việt là bản chính thức.",
  "common.flipTap": "Chạm để lật",
  "common.flipBack": "Chạm để xem lại",
  "src.title": "Nguồn tham khảo",
  "src.checked": "Đã đối chiếu ngày {d}",
  "src.pending": "Nội dung đang chờ thầy cô đối chiếu văn bản gốc",
  "site.tagline": "Đi học an toàn – hiểu đúng điểm mù xe lớn",
  "site.owner": "Dự án học sinh",
  "site.notGov": "Không phải trang thông tin của cơ quan nhà nước.",

  // nút chọn ngôn ngữ
  "lang.aria": "Chọn ngôn ngữ",
  "lang.note": "Một số trang chưa dịch sẽ hiện tiếng Việt.",

  // menu
  "nav.main": "Điều hướng chính",
  "nav.mainPages": "Trang chính",
  "nav.open": "Mở menu",
  "nav.close": "Đóng menu",
  "nav.homeAria": "{name} – Trang chủ",
  "nav.home": "Trang chủ",
  "nav.knowledge": "Kiến thức",
  "nav.basics": "Bài học cơ bản",
  "nav.blindSpot": "Điểm mù xe lớn",
  "nav.driverView": "Góc nhìn tài xế",
  "nav.multiView": "Góc nhìn đa tình huống",
  "nav.vehicles": "Nhận biết các loại xe",
  "nav.anatomy": "Cấu tạo xe (bóc tách 3D)",
  "nav.check": "Kiểm tra xe trước khi đi",
  "nav.charging": "Sạc pin xe điện an toàn",
  "nav.helmet": "Mũ bảo hiểm",
  "nav.practice": "Luyện tập",
  "nav.situations": "Tình huống trên đường",
  "nav.yield": "Xe nào đi trước?",
  "nav.builder": "Tự dựng ngã tư",
  "nav.sahinh": "Sa hình A1",
  "nav.play": "Chơi",
  "nav.quick": "Chơi nhanh",
  "nav.road": "Con đường đến trường",
  "nav.match": "Ghép biển – ghép xe",
  "nav.achievements": "Thành tích",
  "nav.leaderboard": "Bảng thành tích",
  "nav.badges": "Huy hiệu",
  "nav.contest": "Thi đấu",
  "nav.activity": "Hoạt động",
  "nav.transparency": "Minh bạch",
  "nav.sources": "Nguồn & độ chính xác",
  "nav.privacy": "Chính sách dữ liệu",
  "nav.terms": "Điều khoản sử dụng",
  "nav.deleteData": "Hướng dẫn xoá dữ liệu",

  // tài khoản, thông báo đầu trang
  "acc.demoShort": "Demo",
  "acc.demo": "Chế độ demo",
  "acc.demoTitle": "Chưa kết nối máy chủ: chơi được nhưng không lưu điểm",
  "acc.login": "Đăng nhập",
  "acc.profile": "Hồ sơ",
  "banner.notSaved": "Điểm của bạn chưa được lưu – tài khoản còn thiếu vài bước.",
  "banner.whatToDo": "Xem cần làm gì",
  "banner.locked": "<b>Tài khoản đã bị khoá nên bạn đã được đăng xuất.</b> Lý do: {reason} Cần hỗ trợ, nhờ thầy cô liên hệ ban quản trị.",
  "banner.understood": "Đã hiểu",

  // nút tiếng
  "sound.onAria": "Đang bật tiếng – bấm để tắt",
  "sound.offAria": "Đang tắt tiếng – bấm để bật",
  "sound.mute": "Tắt tiếng",
  "sound.unmute": "Bật tiếng",

  // chân trang
  "footer.facebook": "Facebook Giao thông học đường",
  "footer.linksAria": "Liên kết cuối trang",
  "footer.infoAria": "Thông tin",
  "footer.explore": "Khám phá kiến thức",
  "footer.situations": "Tình huống trên đường đến trường",
  "footer.myCerts": "Chứng nhận của tôi",
  "footer.verify": "Tra cứu chứng nhận",
  "footer.teachers": "Góc thầy cô & phụ huynh",
  "footer.hazards": "Điểm nguy hiểm quanh trường",
  "footer.faq": "Hỏi – đáp an toàn giao thông",
  "footer.transparency": "Tính minh bạch – nguồn & độ chính xác",
  "footer.resources": "Nguồn tài liệu & tài nguyên",

  // trang chủ
  "home.badge": "An toàn giao thông cho học sinh",
  "home.h1a": "Nhìn thấy – và",
  "home.h1mark": "được nhìn thấy",
  "home.h1b": "trên đường đến trường",
  "home.lead": "{name} giúp bạn hiểu luật giao thông qua bài học ngắn, rồi tự trải nghiệm <b>điểm mù của xe lớn</b> qua các trò chơi 3D.",
  "home.ctaQuick": "Chơi nhanh",
  "home.ctaKnowledge": "Khám phá kiến thức",
  "home.ctaBlind": "Điểm mù là gì?",
  "home.hello": "Chào bạn! Mình là {mascot} 👋",
  "home.helloText": "Cùng mình tìm hiểu vì sao tài xế xe lớn có thể không nhìn thấy bạn nhé!",
  "home.bannerAria": "Thông báo",
  "home.why.eyebrow": "Vì sao quan trọng?",
  "home.why.title": "Đường đến trường của bạn có gì?",
  "home.why.intro": "Mỗi ngày bạn đi cùng đường với rất nhiều loại xe. Hiểu luật và biết quan sát là cách tốt nhất để tự bảo vệ mình.",
  "home.why1.title": "Xe đạp điện",
  "home.why1.text": "Nhiều bạn tự đi xe đạp điện đến trường – đi chung đường với xe tải, xe buýt, xe container.",
  "home.why2.title": "Xe máy điện, xe gắn máy",
  "home.why2.text": "Xe nhanh và nặng hơn nên cần đủ tuổi theo quy định, đủ kỹ năng và đi đúng luật.",
  "home.why3.title": "Xe lớn có điểm mù",
  "home.why3.text": "Có những vùng quanh xe lớn mà tài xế không thể nhìn thấy, kể cả khi đã nhìn gương.",
  "home.dyk.badge": "Bạn có biết?",
  "home.dyk.title": "Xe lớn nào cũng có điểm mù – mỗi loại một kiểu",
  "home.dyk.text":
    "Phía trước mũi xe, hai bên hông và phía sau. Ở nước ta, tài xế ngồi bên trái nên <b>vùng mù bên phải rộng hơn bên trái</b>. Chọn một loại xe để xem:",
  "home.help.eyebrow": "Website giúp gì cho bạn?",
  "home.help.title": "Học – Chơi – Nhận chứng nhận",
  "home.step1.title": "Học kiến thức",
  "home.step1.text": "Bài học ngắn, thẻ lật và câu hỏi nhanh để tự kiểm tra.",
  "home.step2.title": "Chơi tình huống",
  "home.step2.text": "Ngồi ghế tài xế, đứng giữa ngã tư – tự trải nghiệm điểm mù.",
  "home.step3.title": "Nhận chứng nhận",
  "home.step3.text": "Hoàn thành các màn chơi để nhận chứng nhận hàng tuần.",
  "home.journey.eyebrow": "Hành trình của bạn",
  "home.journey.title": "Đi từ tổng quan đến chuyên sâu",
  "home.journey.intro": "Bạn không cần vội vào game ngay – học trước, chơi sau sẽ hiểu sâu hơn nhiều.",
  "home.journey.part": "Phần {n}",
  "home.journey1.title": "Giới thiệu",
  "home.journey1.text": "Vì sao an toàn giao thông quan trọng với bạn.",
  "home.journey2.title": "Khám phá kiến thức",
  "home.journey2.text": "Biển báo, mũ bảo hiểm, đi đúng làn, qua giao lộ.",
  "home.journey3.title": "Điểm mù & trò chơi",
  "home.journey3.text": "6 loại xe lớn trong 3D và 3 màn chơi tình huống.",
  "home.journey4.title": "Thành tích",
  "home.journey4.text": "Bảng xếp hạng tuần và chứng nhận của bạn.",
  "home.cta.title": "Sẵn sàng lên đường chưa?",
  "home.cta.text": "Bắt đầu với bài học đầu tiên – chỉ mất khoảng 3 phút.",
  "home.cta.go": "Khám phá ngay",
  "home.cta.board": "Bảng xếp hạng",

  // đăng nhập
  "login.title": "Đăng nhập",
  "login.intro": "Đăng nhập để lưu điểm, lên bảng xếp hạng và nhận chứng nhận hàng tuần. Không đăng nhập vẫn chơi được – chỉ là điểm không được lưu.",
  "login.demoTitle": "Chế độ demo",
  "login.demoText": "Website chưa kết nối máy chủ nên chưa đăng nhập được. Bạn vẫn có thể học và chơi đầy đủ.",
  "login.quick": "Đăng nhập nhanh",
  "login.quickText": "Dùng Google hoặc Facebook – không cần tạo mật khẩu. Lần đầu sẽ tạo tài khoản mới.",
  "login.or": "hoặc",
  "login.tabsAria": "Loại tài khoản",
  "login.tabStudent": "Mã học sinh",
  "login.tabEmail": "Email",
  "login.studentIntro":
    "Dùng mã học sinh và mật khẩu thầy cô phát. Lần đầu đăng nhập, em sẽ tự đặt mật khẩu mới. Trường không cấp mã? Dùng Google hoặc tab “Email”.",
  "login.code": "Mã học sinh",
  "login.password": "Mật khẩu",
  "login.submit": "Đăng nhập",
  "login.noCode": "<b>Chưa có mã?</b> Thầy cô chủ nhiệm sẽ phát mã học sinh và mật khẩu. Quên mật khẩu thì nhờ thầy cô cấp lại.",
  "login.playAnyway": "Không đăng nhập vẫn <l>chơi được</l> – chỉ là điểm không được lưu.",
  "login.err.code": "Mã học sinh chưa đúng dạng. Ví dụ: HN-ND-7A2-05.",
  "login.err.pwStudent": "Nhập mật khẩu thầy cô phát nhé.",
  "login.err.captcha": "Bạn đợi ô xác minh “không phải người máy” hiện dấu tích nhé.",
  "login.err.generic": "Chưa đăng nhập được.",
  "login.err.email": "Email chưa đúng định dạng",
  "login.err.pwEmpty": "Nhập mật khẩu.",
  "login.err.pwShort": "Mật khẩu cần ít nhất 8 ký tự (không tính khoảng trắng).",
  "login.err.pwMismatch": "Hai lần nhập mật khẩu chưa giống nhau.",
  "login.sent.magicTitle": "Kiểm tra email",
  "login.sent.magic": "Nếu {email} có tài khoản, bạn sẽ nhận email có nút “Đăng nhập”.",
  "login.sent.signupTitle": "Kiểm tra email để xác nhận",
  "login.sent.signup":
    "Nếu {email} chưa có tài khoản, bạn sẽ nhận email xác nhận – bấm nút trong thư rồi hoàn tất hồ sơ. Nếu đã có tài khoản, hãy đăng nhập hoặc dùng “Quên mật khẩu”.",
  "login.sent.resetTitle": "Đã gửi hướng dẫn đặt lại mật khẩu",
  "login.sent.reset": "Nếu {email} có tài khoản, bạn sẽ nhận email có nút “Đặt lại mật khẩu”. Đường dẫn chỉ dùng được một lần.",
  "login.spam": "Không thấy thư? Xem thêm trong mục Spam / Quảng cáo.",
  "login.back": "Quay lại đăng nhập",
  "login.mode.password": "Đăng nhập bằng mật khẩu",
  "login.mode.magic": "Nhận đường dẫn đăng nhập qua email",
  "login.mode.signup": "Tạo tài khoản bằng email",
  "login.mode.forgot": "Quên mật khẩu",
  "login.submit.magic": "Gửi đường dẫn đăng nhập",
  "login.submit.signup": "Tạo tài khoản",
  "login.submit.forgot": "Gửi email đặt lại mật khẩu",
  "login.howAria": "Cách đăng nhập",
  "login.optPassword": "Mật khẩu",
  "login.optMagic": "Đường dẫn email",
  "login.magicText": "Không cần nhớ mật khẩu: website gửi một nút đăng nhập vào email của bạn.",
  "login.signupText": "Cần xác minh email trước khi lưu điểm. Thầy cô tạo tài khoản ở đây, sau đó quản trị viên sẽ cấp quyền giáo viên và gán trường.",
  "login.forgotText": "Nhập email đã dùng để đăng ký, website sẽ gửi đường dẫn đặt mật khẩu mới.",
  "login.email": "Email",
  "login.pwHint": "Ít nhất 8 ký tự.",
  "login.pw2": "Nhập lại mật khẩu",
  "login.forgotLink": "Quên mật khẩu?",
  "login.signupLink": "Chưa có tài khoản? Tạo tài khoản",
  "login.google": "Tiếp tục với Google",
  "login.googleOff": "Đăng nhập Google chưa được bật trên máy chủ.",
  "login.googleFail": "Chưa mở được Google, thử lại sau.",
  "login.facebook": "Tiếp tục với Facebook",
  "login.facebookOff": "Đăng nhập Facebook chưa được bật trên máy chủ.",
  "login.facebookFail": "Chưa mở được Facebook, thử lại sau.",
  "pw.show": "Hiện mật khẩu",
  "pw.hide": "Ẩn mật khẩu",

  // lỗi đăng nhập (src/lib/authMessages.ts) – chung chung, không lộ email nào đã có tài khoản
  "auth.genericStudent": "Mã học sinh hoặc mật khẩu chưa đúng. Quên mật khẩu thì nhờ thầy cô cấp lại nhé.",
  "auth.genericEmail": "Email hoặc mật khẩu không đúng.",
  "auth.bannedStudent": "Tài khoản này đã bị khoá (chuyển trường hoặc hết năm học). Hỏi thầy cô mã mới nhé.",
  "auth.banned": "Tài khoản này đang bị khoá.",
  "auth.unconfirmed": "Email chưa được xác minh. Mở thư xác nhận và bấm nút trong thư (xem cả mục Spam).",
  "auth.captcha": "Xác minh “không phải người máy” chưa đạt, thử lại nhé.",
  "auth.rate": "Thử quá nhiều lần, đợi vài phút rồi thử lại nhé.",
  "auth.weak": "Mật khẩu quá yếu, chọn mật khẩu dài hơn.",
  "auth.signupOff": "Website đang tạm dừng đăng ký tài khoản mới.",
  "auth.unknown": "Chưa thực hiện được, thử lại sau ít phút.",

  // chính sách dữ liệu, điều khoản
  "privacy.title": "Chính sách dữ liệu",
  "privacy.intro": "{name} giữ thông tin của em ít nhất có thể. Đây là toàn bộ những gì em và bố mẹ cần biết.",
  "privacy.footer":
    "Phiên bản {v}. Xem thêm <l>Điều khoản sử dụng</l>. Lưu ý cho nhóm dự án: trước khi triển khai thật, cần đối chiếu quy định hiện hành về bảo vệ dữ liệu cá nhân (đặc biệt với trẻ em) và xin ý kiến nhà trường.",
  "terms.title": "Điều khoản sử dụng",
  "terms.intro": "Vài điều cần biết khi dùng website – ngắn gọn, dễ hiểu.",
  "terms.footer": "Phiên bản {v}. <l>Chính sách dữ liệu</l>",

  // minh bạch
  "tr.eyebrow": "Tính minh bạch",
  "tr.title": "Nội dung này lấy từ đâu – và có thể sai ở đâu",
  "tr.intro":
    "Thoát Điểm Mù là sản phẩm giáo dục do học sinh và thầy cô thực hiện, không phải trang của cơ quan nhà nước. Chúng tôi cố gắng dẫn đúng luật, nhưng vẫn có thể sai – vì vậy mọi nguồn, mọi đoạn trích và mọi chỗ chưa kiểm chứng đều được ghi rõ ở đây.",
  "tr.lawsVerbatim": "Các đoạn trích luật bên dưới giữ nguyên văn tiếng Việt.",
  "tr.summary": "Tóm tắt",
  "tr.sum1":
    "<b>{laws} đoạn trích Luật 36/2024/QH15</b> đang dùng ở {areas} phần của web, <b>{other} đoạn trích luật khác</b> (Luật Đường bộ, Luật Đường sắt, Luật Giao thông đường thủy nội địa), {drive} trích dẫn trong lời giải thích lỗi của chế độ Lái xe và {art} ({artTitle}) của phần thi đấu: máy tự so <b>từng chữ</b> với tệp luật nhóm dự án có, và kiểm đúng <b>điều, khoản, điểm</b>. Danh sách “nơi dùng” bên dưới được máy quét lại mỗi lần cập nhật web (cập nhật trang 26/11/2026).",
  "tr.sum2": "Câu tóm tắt dễ hiểu đặt cạnh mỗi đoạn trích là do nhóm dự án viết – có thể chưa sát nghĩa. Khi đọc, hãy dựa vào <b>đoạn nguyên văn</b>.",
  "tr.sum3": "<b>{pending}/{total} nguồn</b> đang <b>chờ thầy cô đối chiếu với văn bản gốc</b> (đánh dấu <i></i> bên dưới).",
  "tr.sum4": "Hình 3D, kích thước xe, vùng mù và mọi con số của trò chơi là <b>minh hoạ</b> – xem mục “Không phải quy định” bên dưới.",
  "tr.lawsTitle": "Các điều luật đang trích – Luật 36/2024/QH15",
  "tr.lawsHelp": "Mỗi dòng: điều, khoản (điểm) – câu đầu của đoạn nguyên văn – nơi dùng trên web (bấm để mở).",
  "tr.driveCite": "Chế độ Lái xe – lời giải thích lỗi “{title}”",
  "tr.dieu27": "Chế độ Thi đấu – câu hỏi thứ tự và chức năng xe ưu tiên ({doc})",
  "tr.unused": "Đã chép sẵn nhưng chưa đặt vào trang nào ({n} đoạn):",
  "tr.verbatimOk": "Nguyên văn khớp tệp luật (máy kiểm mỗi lần cập nhật web)",
  "tr.pendingGazette": "Tệp luật do nhóm dự án cung cấp – chờ thầy cô đối chiếu với văn bản đăng trên Công báo",
  "tr.otherTitle": "Các luật khác đang trích",
  "tr.otherNote": "Nguyên văn khớp tệp luật nhóm dự án cung cấp – chờ thầy cô đối chiếu với văn bản đăng trên Công báo",
  "tr.sourcesTitle": "Tất cả nguồn nội dung",
  "tr.notRule.title": "Không phải quy định – chỉ là minh hoạ hoặc luật chơi",
  "tr.notRule1":
    "<b>Hình dạng vùng mù</b> của từng loại xe là ước lượng minh hoạ theo chiều cao cabin, vị trí gương, thân xe – xe thật khác nhau theo đời xe và cách chỉnh gương. Ở các màn chơi, chỗ tài xế thấy / không thấy được <b>tính bằng hình học</b> của cabin và gương trong trò chơi, không vẽ tay.",
  "tr.notRule2":
    "<b>Kích thước xe</b> (xe tải hạng trung ~8,6 m, container 16 m, xe trộn bê tông, xe bồn, xe buýt, xe khách…) là thông số ước lượng theo xe phổ biến, không trích quy chuẩn.",
  "tr.notRule3":
    "<b>Điểm số, sao, chứng nhận</b>, mức trừ điểm của màn chơi và chế độ Lái xe (vd. chạy song song sát hông xe lớn) là <b>luật chơi</b> do nhóm dự án đặt, không phải mức phạt của pháp luật. Web không nêu mức xử phạt.",
  "tr.notRule4":
    "<b>Sa hình A1</b>: sân được phóng to so với tỉ lệ thật cho dễ chơi; bảng lỗi ({n} mục) theo Thông tư 108/2026/TT-BCA nhưng chưa đối chiếu nguyên văn; điểm do trình duyệt chấm. Đây là thi <b>mô phỏng</b>, không thay cho sát hạch thật.",
  "tr.notRule5":
    "Khuyến cáo an toàn (vd. “đừng lách lên bên phải xe lớn”, “đi sau xe tải thì lùi xa và lệch sang một bên”) là kỹ năng an toàn – trang ghi rõ khi một câu là lời khuyên chứ không phải câu chữ của luật.",
  "tr.map.title": "Nguồn bản đồ và dữ liệu Game 3D (phố đi bộ Nguyễn Huệ)",
  "tr.map1":
    "<b>Đường phố, mặt bằng nhà, ranh giới tỉnh/thành, biên giới Việt Nam, lối qua đường, đường một chiều</b>: © OpenStreetMap contributors, giấy phép ODbL (<a>openstreetmap.org/copyright</a>); một phần mặt bằng nhà vùng xa: Overture Maps Foundation (ODbL).",
  "tr.map2":
    "<b>Đất liền, đảo nhỏ (Hoàng Sa, Trường Sa), biên giới các nước</b> ở phần mở đầu: Natural Earth (public domain), theo góc nhìn Việt Nam, bỏ các đoạn đang tranh chấp. Phần mở đầu tự vẽ, không dùng ảnh vệ tinh.",
  "tr.map3": "<b>Minh họa, không phải số đo</b>: hình dáng công trình, độ cao nhà, cây xanh, vị trí cột biển báo, pha đèn tín hiệu trong game.",
  "tr.report.title": "Thấy sai? Báo cho chúng tôi",
  "tr.report":
    "Gửi thư tới <a>{email}</a> – ghi trang (đường dẫn), câu bị sai và văn bản / nguồn đúng. Thầy cô đối chiếu xong, nguồn được đánh dấu “Đã đối chiếu” kèm ngày.",
  "tr.reportSubject": "Báo sai sót nội dung",
  "tr.assets": "Nguồn của hình 3D, phông chữ, thư viện: <l>Nguồn tài liệu & tài nguyên</l>.",
};

export type UiKey = keyof typeof UI;

/** Một gói ngôn ngữ: câu giao diện + nội dung dài (giữ đúng số mục, thứ tự và id neo như bản tiếng Việt). */
export interface Pack {
  lang: Lang;
  ui: Record<UiKey, string>;
  privacy: readonly PrivacySection[];
  terms: readonly TermsSection[];
}

export const VI: Pack = { lang: "vi", ui: UI, privacy: PRIVACY_SECTIONS, terms: TERMS_SECTIONS };
