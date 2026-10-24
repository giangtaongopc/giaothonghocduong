-- =====================================================================
-- 032 – TÌNH HUỐNG TRÊN ĐƯỜNG · QUẢN LÝ NỘI DUNG (THÊM / SỬA / ẨN / XOÁ) TRÊN TRANG QUẢN TRỊ (người dùng 24/10).
--   Chạy SAU 031. Chạy lại được (không ghi đè chữ quản trị đã sửa).
--   Mỗi tình huống = PHẦN CHỮ (lưu ở đây, quản trị sửa được) + KỊCH BẢN 3D (đường đi, tốc độ, thời điểm va chạm – nằm
--   trong code src/situations, test kiểm hình học). Cột base_id = kịch bản 3D dùng cho tình huống:
--   * 29 tình huống có sẵn (builtin): base_id = chính nó; sửa chữ, ẩn / hiện được; KHÔNG xoá (chỉ ẩn).
--   * Tình huống thêm mới: chọn một kịch bản 3D có sẵn + viết chữ mới (tên, lời dẫn, câu hỏi, 3 cách xử lý, giải thích,
--     bài học, căn cứ). Kết quả an toàn / suýt / va chạm của từng cách theo kịch bản gốc → máy chủ tự thêm vào danh mục
--     sit_choices (031) để lưu kết quả học sinh. Xoá được; đã có học sinh làm thì chỉ ẩn (giữ số liệu).
--   * Căn cứ luật: chỉ mã đoạn trích có sẵn (law36.ts – nguyên văn đã đối chiếu); không cho gõ tay nội dung luật.
--
-- SECURITY:
--   * Ai cũng đọc được tình huống ĐANG HIỆN (sit_catalog) – nội dung công khai. Không đọc thẳng bảng.
--   * Thêm / sửa / ẩn / xoá: quản trị có quyền "contest_bank" (Kho đề – nội dung) + đăng nhập 2 lớp (contest_require).
--   * Máy chủ kiểm tra độ dài từng trường, đúng 3 cách xử lý trùng khớp 3 lựa chọn của kịch bản gốc, mã luật đúng dạng.
-- =====================================================================

begin;

create table if not exists public.sit_items (
  id          text primary key check (id ~ '^[a-z]{2}-[a-z0-9-]{2,40}$'),
  base_id     text not null check (base_id ~ '^[a-z]{2}-[a-z0-9-]{2,40}$'),
  builtin     boolean not null default false,
  stage       text not null check (stage in ('khu-dan-cu', 'cong-truong-tieu-hoc', 'vong-xoay', 'nga-tu-den', 'cau-duong-ray', 'cong-truong')),
  no          smallint not null check (no between 1 and 99),
  title       text not null check (char_length(title) between 3 and 120),
  brief       text not null check (char_length(brief) between 10 and 600),
  question    text not null check (char_length(question) between 5 and 300),
  lesson      text not null check (char_length(lesson) between 5 and 400),
  skill       text check (skill is null or char_length(skill) <= 600),
  laws        jsonb not null default '[]'::jsonb check (jsonb_typeof(laws) = 'array' and jsonb_array_length(laws) <= 4),
  choices     jsonb not null check (jsonb_typeof(choices) = 'array' and jsonb_array_length(choices) = 3),
  published   boolean not null default true,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) on delete set null
);
alter table public.sit_items enable row level security;
revoke all on public.sit_items from anon, authenticated;
grant select, insert, update, delete on public.sit_items to service_role;

-- SEED: 29 tình huống có sẵn (sinh tự động từ src/situations – đừng sửa tay). Chạy lại: không ghi đè chữ đã sửa.
insert into public.sit_items (id, base_id, builtin, stage, no, title, brief, question, lesson, skill, laws, choices)
select x ->> 'id', x ->> 'base_id', true, x ->> 'stage', (x ->> 'no')::smallint, x ->> 'title', x ->> 'brief', x ->> 'question',
       x ->> 'lesson', x ->> 'skill', x -> 'laws', x -> 'choices'
  from jsonb_array_elements($seed$[
 {
  "id": "kd-hem-lao-ra",
  "base_id": "kd-hem-lao-ra",
  "stage": "khu-dan-cu",
  "no": 1,
  "title": "Xe lao ra từ hẻm khuất",
  "brief": "Em đi xe đạp điện qua khu dân cư lúc sáng sớm. Phía trước bên phải là một miệng hẻm, tường nhà che kín không nhìn thấy gì bên trong.",
  "question": "Sắp tới miệng hẻm bị tường nhà che khuất. Em làm gì?",
  "lesson": "Tới gần miệng hẻm, cổng nhà bị che khuất: giảm tốc, rà phanh, sẵn sàng dừng – không cậy mình đi đường chính.",
  "skill": "Ở giao lộ khuất tầm nhìn có thể bấm còi hoặc nháy đèn báo trước (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D12_K3_C",
    "gist": "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   },
   {
    "key": "D12_K3_D",
    "gist": "Nơi đường bộ giao nhau, đường hẹp phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "ra-phanh",
    "text": "Giảm tốc, rà phanh, đi chậm qua miệng hẻm và sẵn sàng dừng.",
    "explain": "Đúng! Không nhìn thấy trong hẻm thì coi như sắp có xe lao ra. Em đi chậm nên dừng kịp khi xe trong hẻm phóng ra."
   },
   {
    "id": "giu-toc",
    "text": "Giữ tốc độ – em đang đi trên đường chính mà.",
    "explain": "Xe trong hẻm phóng ra tạt ngang đầu em – em không thấy trước nên không kịp phanh."
   },
   {
    "id": "nep-le",
    "text": "Nép sát lề phải cho an toàn rồi đi tiếp.",
    "explain": "Nép sát lề phải là càng sát miệng hẻm – xe lao ra đâm ngay vào em."
   }
  ]
 },
 {
  "id": "kd-bong-lan",
  "base_id": "kd-bong-lan",
  "stage": "khu-dan-cu",
  "no": 2,
  "title": "Quả bóng lăn ra đường",
  "brief": "Bên trái đường có mấy em nhỏ đang chơi bóng trước cửa nhà. Bỗng quả bóng lăn ra giữa đường.",
  "question": "Quả bóng vừa lăn ra trước mặt em. Em làm gì?",
  "lesson": "Thấy bóng lăn ra đường, chó mèo chạy ngang, người đứng tụ tập ở lề: giảm tốc ngay, sẵn sàng dừng.",
  "skill": "Không tăng tốc đột ngột khi thấy lề đường có người, trẻ em đứng tụ tập; giữ khoảng cách với lề đường bên phải (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D12_K3_E",
    "gist": "Khu vực đông dân cư phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   },
   {
    "key": "D12_K3_B",
    "gist": "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "dung",
    "text": "Phanh giảm tốc ngay và dừng lại – có bóng lăn ra là sắp có em nhỏ chạy theo.",
    "explain": "Đúng! Quả bóng là dấu hiệu báo trước. Em dừng kịp, em nhỏ lao ra nhặt bóng an toàn."
   },
   {
    "id": "lach",
    "text": "Lách qua quả bóng rồi đi tiếp.",
    "explain": "Em vừa lách qua quả bóng thì em nhỏ lao ra theo – đâm thẳng vào em nhỏ."
   },
   {
    "id": "coi",
    "text": "Bấm còi, giảm tốc một chút rồi đi tiếp.",
    "explain": "Em nhỏ mải nhìn quả bóng, không nghe còi – em lướt qua trong gang tấc. Thấy bóng lăn ra phải dừng hẳn."
   }
  ]
 },
 {
  "id": "kd-xe-do-chiem",
  "base_id": "kd-xe-do-chiem",
  "stage": "khu-dan-cu",
  "no": 3,
  "title": "Ô tô đỗ chiếm làn",
  "brief": "Trước quán ăn sáng, một ô tô đỗ chiếm gần hết làn của em. Chiều ngược lại có xe máy đang tới.",
  "question": "Muốn đi tiếp phải lấn sang làn ngược chiều để vòng qua ô tô. Em làm gì?",
  "lesson": "Phía trước có xe đỗ chắn làn: dừng lại, xi nhan, nhường xe chiều ngược lại đi trước rồi mới vòng qua.",
  "skill": "Trước khi vòng qua vật cản: nhìn gương, bật xi nhan trái, không đánh lái gấp sang làn ngược chiều (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D17_K2_C",
    "gist": "Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước."
   },
   {
    "key": "D12_K3_B",
    "gist": "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "nhuong",
    "text": "Giảm tốc, dừng sau ô tô, bật xi nhan trái, chờ xe chiều ngược lại qua rồi mới vòng qua.",
    "explain": "Đúng! Phía trước em có vật cản thì em phải nhường xe chiều ngược lại. Chờ vài giây, đường trống mới vòng qua."
   },
   {
    "id": "danh-lai",
    "text": "Đánh lái sang làn ngược chiều vượt luôn cho nhanh.",
    "explain": "Em lấn sang làn ngược chiều đúng lúc xe máy chiều kia tới – đâm trực diện."
   },
   {
    "id": "tang-toc",
    "text": "Bấm còi, tăng tốc vòng qua trước khi xe kia tới gần.",
    "explain": "Em vòng qua trước đầu xe kia trong gang tấc – xe kia phải phanh gấp. Lấn làn ngược chiều để tranh đường rất nguy hiểm."
   }
  ]
 },
 {
  "id": "kd-nguoc-chieu",
  "base_id": "kd-nguoc-chieu",
  "stage": "khu-dan-cu",
  "no": 4,
  "title": "Xe ngược chiều sát lề",
  "brief": "Em đang đi sát lề phải. Phía trước, một xe máy đi NGƯỢC CHIỀU ngay trong làn của em, bám sát lề để rẽ vào hẻm.",
  "question": "Xe đi ngược chiều đang lao về phía em, ngay sát lề. Em làm gì?",
  "lesson": "Luôn để mắt mép đường bên phải; không ôm sát lề ở gần miệng hẻm. Gặp xe đi sai: giảm tốc, tránh xa, đừng tranh đường.",
  "skill": "Quan sát kỹ mép đường bên phải, không ôm cua sát dải lề, vỉa hè (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D10_K1",
    "gist": "Người tham gia giao thông phải đi bên phải theo chiều đi của mình – xe đi ngược chiều là vi phạm."
   },
   {
    "key": "D12_K3_H",
    "gist": "Tránh xe đi ngược chiều phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   }
  ],
  "choices": [
   {
    "id": "giam-toc",
    "text": "Giảm tốc, nhích vào giữa làn, giữ khoảng cách để xe kia đi qua.",
    "explain": "Đúng! Gặp xe đi sai, em giảm tốc và tránh xa mép đường – hai xe qua nhau an toàn. Đúng hay sai, va chạm vẫn đau như nhau."
   },
   {
    "id": "om-le",
    "text": "Giữ nguyên, cứ ôm sát lề phải – em đi đúng chiều mà.",
    "explain": "Em đi đúng chiều nhưng xe kia vẫn lao tới ngay mép đường – đâm trực diện."
   },
   {
    "id": "bam-coi",
    "text": "Bấm còi bắt xe kia tránh, chỉ nhích sang trái một chút.",
    "explain": "Hai xe lướt qua nhau sát rạt – chỉ cần một bên loạng choạng là va chạm."
   }
  ]
 },
 {
  "id": "kd-cho-hang",
  "base_id": "kd-cho-hang",
  "stage": "khu-dan-cu",
  "no": 5,
  "title": "Xe thồ ống nước dài",
  "brief": "Em đang đi sau một xe máy thồ bó ống nước dài gần 6 m. Đường hẹp, phía trước bên trái có hẻm.",
  "question": "Xe chở ống nước bật xi nhan trái, chậm lại. Em làm gì?",
  "lesson": "Gặp xe chở hàng cồng kềnh, hàng dài: giữ khoảng cách phía sau, không lách hông, không vượt khi xe đang rẽ.",
  "skill": "Không chạy gần hoặc lách qua bên hông xe chở hàng dài trên đường hẹp; giữ khoảng cách an toàn từ phía sau (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D14_K2",
    "gist": "Xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái thì không vượt bên trái."
   },
   {
    "key": "D12_K3_H",
    "gist": "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "cho",
    "text": "Giảm tốc, giữ khoảng cách phía sau, chờ xe rẽ hẳn vào hẻm rồi mới đi.",
    "explain": "Đúng! Hàng dài quét cả mặt đường khi xe vào cua. Em chờ phía sau, xe rẽ xong em mới đi."
   },
   {
    "id": "vuot-trai",
    "text": "Tăng tốc vượt lên bên trái cho nhanh.",
    "explain": "Xe đang rẽ trái – em vượt bên trái là lao vào đúng bó ống nước đang quét ngang."
   },
   {
    "id": "bam-sat",
    "text": "Cứ bám sát phía sau, xe kia rẽ là mình đi tiếp ngay.",
    "explain": "Xe chậm hẳn lại để rẽ – em suýt húc vào đuôi bó ống nước chìa ra phía sau."
   }
  ]
 },
 {
  "id": "kd-xe-rac",
  "base_id": "kd-xe-rac",
  "stage": "khu-dan-cu",
  "no": 6,
  "title": "Xe ép rác dừng thu gom",
  "brief": "Một xe ép rác dừng chắn gần hết làn của em, mặt đường phía sau xe ướt nhẹp nước rỉ. Công nhân vệ sinh đang làm việc quanh xe.",
  "question": "Em sắp vòng qua đuôi xe ép rác. Em làm gì?",
  "lesson": "Gặp xe ép rác, xe công ích đang dừng: giảm tốc, giữ tay lái vững trên đường trơn, quan sát người quanh xe trước khi vượt.",
  "skill": "Không phanh gấp, đánh lái gấp trên vệt nước rỉ trơn trượt (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D12_K3_B",
    "gist": "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   },
   {
    "key": "D12_K2",
    "gist": "Phải giữ tốc độ phù hợp điều kiện của đường (mặt đường trơn ướt) để bảo đảm an toàn."
   }
  ],
  "choices": [
   {
    "id": "cham-quan-sat",
    "text": "Giảm tốc từ xa, giữ tay lái vững, dừng lại quan sát người quanh xe rác rồi mới vượt.",
    "explain": "Đúng! Đuôi xe rác là chỗ khuất, đường lại trơn. Em chậm lại, dừng xa nên thấy công nhân bước ra kịp thời."
   },
   {
    "id": "vuot-nhanh",
    "text": "Vượt nhanh qua sát đuôi xe rác cho đỡ mùi.",
    "explain": "Công nhân bước ra đúng lúc em lướt qua đuôi xe – em không kịp tránh, lại phanh trên đường trơn."
   },
   {
    "id": "vuot-cham",
    "text": "Vượt qua nhưng đi chậm hơn một chút, bấm còi báo.",
    "explain": "Công nhân giật mình lùi lại, em lướt qua sát người – suýt va chạm. Phải dừng hẳn, quan sát rồi mới vượt."
   }
  ]
 },
 {
  "id": "th-quay-dau",
  "base_id": "th-quay-dau",
  "stage": "cong-truong-tieu-hoc",
  "no": 1,
  "title": "Xe vừa trả con bỗng quay đầu",
  "brief": "Em đi xe đạp điện ngang qua trường tiểu học giờ cao điểm. Phía trước, một phụ huynh vừa dừng sát lề trước cổng trường trả con.",
  "question": "Xe phụ huynh đang đứng sát lề ngay trước mặt em. Em làm gì?",
  "lesson": "Qua cổng trường giờ đưa đón: đi chậm, giữ khoảng cách với xe đang dừng phía trước – xe đó có thể quay đầu bất ngờ.",
  "skill": "Giữ khoảng cách khoảng 3 – 5 m với xe phía trước ở chỗ đông xe (khuyến cáo của tài liệu, không phải con số trong luật).",
  "laws": [
   {
    "key": "D12_K3_E",
    "gist": "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   },
   {
    "key": "D12_K3_H",
    "gist": "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "giam-toc",
    "text": "Giảm tốc, giữ khoảng cách với xe đang dừng phía trước, sẵn sàng dừng lại.",
    "explain": "Đúng! Gần cổng trường giờ đưa đón, xe phía trước có thể quay đầu, mở cửa, dừng bất ngờ. Em đi chậm, cách xa nên kịp dừng."
   },
   {
    "id": "di-tiep",
    "text": "Cứ đi tiếp – xe đó đang đứng yên mà.",
    "explain": "Xe phụ huynh bất ngờ vòng trái quay đầu, cắt ngang đúng làn em đang đi – em không kịp phanh."
   },
   {
    "id": "lach-trai",
    "text": "Bấm còi rồi lách sang trái vượt lên cho nhanh.",
    "explain": "Lách sang trái là lao vào đúng đường xe đang quay đầu – hai xe sượt qua nhau trong gang tấc. Còi không làm xe kia dừng kịp."
   }
  ]
 },
 {
  "id": "th-mo-cua",
  "base_id": "th-mo-cua",
  "stage": "cong-truong-tieu-hoc",
  "no": 2,
  "title": "Cửa ô tô bật mở",
  "brief": "Một ô tô vừa đỗ sát lề trước cổng trường để phụ huynh cho con xuống. Em đang đi sát bên hông ô tô.",
  "question": "Em sắp chạy ngang qua thân ô tô đang đỗ. Em làm gì?",
  "lesson": "Đi ngang ô tô đang dừng, đỗ: giảm tốc, giữ cách thân xe hơn một cánh cửa – cửa có thể bật mở bất cứ lúc nào.",
  "skill": "Giữ khoảng cách ngang ít nhất khoảng 1 – 1,2 m với ô tô đang dừng, đỗ (khuyến cáo của tài liệu). Nhìn qua kính sau xem trong xe có người sắp xuống không.",
  "laws": [
   {
    "key": "D19_K2",
    "gist": "Người mở cửa xe phải quan sát phía trước, phía sau và bên phía mở cửa, thấy an toàn mới mở – người trong ô tô vi phạm khi mở ẩu."
   },
   {
    "key": "D12_K3_E",
    "gist": "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "cach-xa",
    "text": "Giảm tốc và đi cách thân ô tô ra xa hơn một cánh cửa (khoảng 1 – 1,2 m trở lên).",
    "explain": "Đúng! Ô tô vừa đỗ là lúc người trong xe hay mở cửa. Em đi cách xa hơn một cánh cửa nên cửa có bật ra cũng không chạm em."
   },
   {
    "id": "sat-suon",
    "text": "Cứ đi sát sườn ô tô cho nhanh – xe đỗ yên rồi mà.",
    "explain": "Cửa xe bật mở ngay trước mặt – em đâm thẳng vào cánh cửa. Đây là kiểu tai nạn rất hay gặp trước cổng trường."
   },
   {
    "id": "nhich-it",
    "text": "Chỉ nhích sang trái một chút (nửa mét) rồi đi tiếp.",
    "explain": "Nửa mét chưa đủ: cánh cửa chìa ra gần 1 m, em lướt sát mép cửa trong gang tấc."
   }
  ]
 },
 {
  "id": "th-be-chay-qua",
  "base_id": "th-be-chay-qua",
  "stage": "cong-truong-tieu-hoc",
  "no": 3,
  "title": "Em bé lao ra từ khe hai ô tô",
  "brief": "Bên kia đường có hai ô tô đỗ sát nhau, phụ huynh vừa thả con xuống. Cổng trường ở phía bên phải em.",
  "question": "Một em bé vừa chạy ra từ khe giữa hai ô tô, băng qua đường về phía cổng trường. Em làm gì?",
  "lesson": "Thấy biển “Trẻ em”, xe đỗ dọc đường gần cổng trường: chạy chậm, để ý khe giữa các xe – trẻ có thể lao ra bất cứ lúc nào.",
  "skill": "Chú ý khoảng trống giữa các xe đang đỗ; còi không thay được phanh.",
  "laws": [
   {
    "key": "D12_K3_E",
    "gist": "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   },
   {
    "key": "D30_K2_A",
    "gist": "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt – phụ huynh không nên thả con tự chạy qua đường."
   }
  ],
  "choices": [
   {
    "id": "phanh",
    "text": "Phanh giảm tốc ngay, dừng lại nhường em bé qua hết rồi mới đi.",
    "explain": "Đúng! Thấy trẻ em gần trường là phải sẵn sàng dừng. Em dừng kịp, em bé qua đường an toàn."
   },
   {
    "id": "bam-coi",
    "text": "Bấm còi thật to và giữ tốc độ – em bé nghe thấy sẽ tự dừng lại.",
    "explain": "Trẻ nhỏ đang chạy thường không dừng lại, có khi còn hoảng mà chạy tiếp – em không kịp phanh."
   },
   {
    "id": "tang-toc",
    "text": "Tăng tốc vượt qua trước khi em bé chạy tới làn mình.",
    "explain": "Em vượt qua trước trong gang tấc – chỉ cần em bé chạy nhanh hơn một chút là va chạm. Tranh đường với trẻ em là cực kỳ nguy hiểm."
   }
  ]
 },
 {
  "id": "th-xe-banh-mi",
  "base_id": "th-xe-banh-mi",
  "stage": "cong-truong-tieu-hoc",
  "no": 4,
  "title": "Đám đông che vạch qua đường",
  "brief": "Ở góc cổng trường có xe bán đồ ăn sáng, rất nhiều xe máy dừng mua che kín vỉa hè và mép đường – em không nhìn thấy đầu vạch qua đường bên phải.",
  "question": "Sắp tới vạch qua đường mà bên phải bị che khuất hoàn toàn. Em làm gì?",
  "lesson": "Tầm nhìn quanh vạch qua đường bị che khuất: giảm hẳn tốc độ, tay đặt sẵn trên phanh, sẵn sàng dừng.",
  "skill": "Tài liệu khuyến cáo giảm xuống dưới khoảng 20 km/h khi hai bên vạch qua đường bị che khuất (khuyến cáo, không phải con số trong luật).",
  "laws": [
   {
    "key": "D12_K3_A",
    "gist": "Tại nơi có vạch kẻ đường dành cho người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại."
   },
   {
    "key": "D12_K3_C",
    "gist": "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "cham-lai",
    "text": "Giảm hẳn tốc độ, đặt tay sẵn trên phanh, sẵn sàng dừng trước vạch qua đường.",
    "explain": "Đúng! Không nhìn thấy thì phải coi như có người sắp bước ra. Em chạy chậm nên dừng kịp trước vạch."
   },
   {
    "id": "giu-toc",
    "text": "Giữ tốc độ – vạch qua đường phía trước đang trống mà.",
    "explain": "Bạn nhỏ bước ra từ sau đám xe đúng lúc em tới vạch – em không thấy trước nên không kịp phanh."
   },
   {
    "id": "bam-coi",
    "text": "Bấm còi thật dài rồi tăng ga vượt qua vạch thật nhanh.",
    "explain": "Em lướt qua sát mặt bạn nhỏ vừa bước ra – suýt va chạm. Còi không giúp em nhìn thấy người sau đám xe."
   }
  ]
 },
 {
  "id": "th-roi-mu",
  "base_id": "th-roi-mu",
  "stage": "cong-truong-tieu-hoc",
  "no": 5,
  "title": "Bé làm rơi mũ bảo hiểm",
  "brief": "Em đang chạy ngay sau một xe máy chở bé đi học. Bé ngồi sau cứ cầm mũ bảo hiểm trên tay, ngó nghiêng.",
  "question": "Em đang bám khá sát sau xe chở bé. Em làm gì?",
  "lesson": "Đi sau xe chở trẻ nhỏ: không bám đuôi, giữ khoảng cách rộng – trẻ có thể làm rơi đồ rồi nhảy xuống nhặt bất ngờ.",
  "skill": "Không bám đuôi xe phía trước, nhất là xe chở trẻ nhỏ; để đủ khoảng cách để phanh kịp khi xe trước dừng gấp.",
  "laws": [
   {
    "key": "D12_K3_E",
    "gist": "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   }
  ],
  "choices": [
   {
    "id": "gian-ra",
    "text": "Giảm tốc, giãn khoảng cách xa hơn với xe chở bé phía trước.",
    "explain": "Đúng! Đi sau xe chở trẻ nhỏ phải để khoảng cách rộng. Xe phía trước phanh gấp, bé nhảy xuống – em vẫn dừng kịp."
   },
   {
    "id": "bam-sat",
    "text": "Giữ nguyên tốc độ, bám sát phía sau cho nhanh.",
    "explain": "Xe phía trước phanh gấp vì bé làm rơi mũ, bé nhảy xuống ngay sau xe – em ở quá sát, không dừng kịp."
   },
   {
    "id": "vuot-trai",
    "text": "Lách sang trái vượt lên trước xe chở bé.",
    "explain": "Đang vượt thì bé nhảy xuống đúng bên trái xe để nhặt mũ – ngay đường em đang lách."
   }
  ]
 },
 {
  "id": "th-bao-ve",
  "base_id": "th-bao-ve",
  "stage": "cong-truong-tieu-hoc",
  "no": 6,
  "title": "Bảo vệ giơ biển dừng",
  "brief": "Trước cổng trường, bác bảo vệ đứng giữa vạch qua đường giơ biển dừng, dẫn một tốp học sinh tiểu học sang đường.",
  "question": "Đoàn học sinh mới qua được nửa đường, làn của em còn trống. Em làm gì?",
  "lesson": "Thấy người điều tiết giơ biển dừng trước cổng trường: dừng trước vạch, chờ đoàn học sinh qua hết.",
  "skill": "Quan sát từ xa và làm theo hướng dẫn của bảo vệ, dân phòng, đội cờ đỏ đang dẫn học sinh qua đường.",
  "laws": [
   {
    "key": "D12_K3_K",
    "gist": "Gặp đoàn người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   },
   {
    "key": "D12_K3_A",
    "gist": "Tại nơi có vạch kẻ đường dành cho người đi bộ, người đi bộ đang qua đường phải giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "dung",
    "text": "Giảm tốc, dừng lại trước vạch theo hiệu lệnh của bác bảo vệ, chờ đoàn qua hết.",
    "explain": "Đúng! Có người điều tiết thì làm theo hiệu lệnh. Em dừng trước vạch, cả đoàn qua đường an toàn."
   },
   {
    "id": "tang-toc",
    "text": "Tăng tốc chạy qua vạch trước khi đoàn học sinh tới làn mình.",
    "explain": "Em lao qua sát mặt bạn đi đầu – suýt va chạm. Trẻ nhỏ có thể chạy nhanh lên bất ngờ, không đoán trước được."
   },
   {
    "id": "di-tiep",
    "text": "Cứ đi tiếp bình thường – bác bảo vệ đang ra hiệu cho xe khác.",
    "explain": "Đoàn học sinh vừa sang tới làn của em – em đâm vào bạn đi đầu."
   }
  ]
 },
 {
  "id": "vx-nhuong-ben-trai",
  "base_id": "vx-nhuong-ben-trai",
  "stage": "vong-xoay",
  "no": 1,
  "title": "Nhập vòng xoay – ai đi trước?",
  "brief": "Em đi xe đạp điện từ phía Nam tới vòng xoay, định đi thẳng sang phía Bắc. Một ô tô đang chạy trong vòng xoay, tới từ bên trái em.",
  "question": "Sắp tới chỗ nhập vào vòng xoay, em làm gì?",
  "lesson": "Vào vòng xoay: quan sát bên trái, giảm tốc, nhường xe đang chạy trong vòng xoay rồi mới nhập vào.",
  "skill": "Khi đến gần đường giao nhau phải quan sát, giảm tốc độ (Điều 22). Bật xi nhan khi đổi hướng.",
  "laws": [
   {
    "key": "D22_K3",
    "gist": "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái."
   }
  ],
  "choices": [
   {
    "id": "nhuong",
    "text": "Giảm tốc, nhường ô tô đang chạy trong vòng xoay (tới từ bên trái) rồi mới nhập vào.",
    "explain": "Đúng! Ở vòng xoay, xe đang chạy trong vòng (tới từ bên trái em) được đi trước. Chờ ô tô qua rồi nhập vào."
   },
   {
    "id": "vao-luon",
    "text": "Cứ vào luôn – xe mình nhỏ, ô tô sẽ tự tránh.",
    "explain": "Ô tô đang chạy vòng không kịp thấy và tránh em ở góc nhập – em lao thẳng vào hông xe."
   },
   {
    "id": "tang-toc",
    "text": "Tăng tốc thật nhanh để vào trước ô tô.",
    "explain": "Tranh đường không kịp: ô tô đã tới chỗ nhập, em lao vào đầu xe. Ở vòng xoay, xe tới từ bên trái đi trước."
   }
  ]
 },
 {
  "id": "vx-xe-tai-om-cua",
  "base_id": "vx-xe-tai-om-cua",
  "stage": "vong-xoay",
  "no": 2,
  "title": "Xe tải ôm cua – em ở đâu?",
  "brief": "Em đang chạy vòng ngoài của vòng xoay để rẽ sang phía Tây. Bên trái em là một xe tải, xe tải sắp ra lối phía Bắc.",
  "question": "Xe tải bật xi nhan phải để ra lối phía Bắc. Em làm gì?",
  "lesson": "Trong vòng xoay, không chạy song song hay vượt xe lớn: lùi lại sau đuôi, chờ xe lớn ra khỏi vòng xoay trước.",
  "skill": "Kỹ năng phòng tránh điểm mù xe lớn (khuyến cáo của CSGT): không chạy song song lâu bên hông xe tải, không chen lên trước đầu xe khi xe chuyển hướng.",
  "laws": [],
  "choices": [
   {
    "id": "lui-lai",
    "text": "Giảm tốc, lùi lại phía sau đuôi xe tải, chờ xe tải ra khỏi vòng xoay.",
    "explain": "Đúng! Đi sau đuôi xe tải, em ở nơi tài xế thấy qua gương và không bị thân xe quét khi xe ôm cua ra."
   },
   {
    "id": "song-song",
    "text": "Cứ chạy song song bên hông xe tải.",
    "explain": "Em ở ngay vùng mù bên phải xe tải. Xe tải ôm cua sang phải để ra lối – thân xe quét vào em."
   },
   {
    "id": "vuot-dau",
    "text": "Tăng tốc vượt lên trước đầu xe tải.",
    "explain": "Em lọt vào ngay trước mũi xe tải đúng lúc xe rẽ ra – tài xế không thấy em sát dưới đầu xe."
   }
  ]
 },
 {
  "id": "vx-xe-trong-cat-ra",
  "base_id": "vx-xe-trong-cat-ra",
  "stage": "vong-xoay",
  "no": 3,
  "title": "Xe làn trong bất ngờ cắt ra",
  "brief": "Em chạy vòng ngoài, đi tiếp sang phía Tây. Một ô tô ở làn trong, phía trước bên trái em, muốn ra lối phía Bắc.",
  "question": "Ô tô bên trái bật xi nhan phải muộn và bắt đầu cắt sang làn của em. Em làm gì?",
  "lesson": "Trong vòng xoay luôn để ý xe bên trái: xe bật xi nhan phải, đầu xe hướng ra ngoài là sắp cắt ra – nhường trước.",
  "skill": "Kỹ năng: muốn ra khỏi vòng xoay, bật xi nhan phải và chuyển dần ra làn ngoài cùng từ trước lối ra (khuyến cáo, không phải câu chữ của luật).",
  "laws": [
   {
    "key": "D13_K2",
    "gist": "Chuyển làn chỉ sang một làn liền kề, phải có tín hiệu báo trước và quan sát bảo đảm khoảng cách an toàn – ô tô cắt ngang muộn là sai."
   }
  ],
  "choices": [
   {
    "id": "nhuong",
    "text": "Giảm tốc, nhường cho ô tô cắt ra trước – dù mình đang đi đúng làn.",
    "explain": "Đúng! Ô tô sai khi cắt ngang muộn, nhưng nhường để tránh va chạm mới là an toàn. Quan sát xi nhan và hướng đầu xe bên trái."
   },
   {
    "id": "giu-toc",
    "text": "Giữ nguyên tốc độ – mình đúng làn, ô tô phải chờ.",
    "explain": "Đúng làn nhưng vẫn va chạm: ô tô đã cắt ngang trước mặt em. Đúng luật chưa đủ – phải nhường để tránh tai nạn."
   },
   {
    "id": "coi-vuot",
    "text": "Bóp còi cảnh báo, chỉ nhả ga một chút rồi đi tiếp.",
    "explain": "Nhả ga chút không đủ – ô tô vẫn cắt ngang trước mặt em. Còi không làm xe đang đổi hướng dừng lại kịp."
   }
  ]
 },
 {
  "id": "vx-xe-may-nguoc-chieu",
  "base_id": "vx-xe-may-nguoc-chieu",
  "stage": "vong-xoay",
  "no": 4,
  "title": "Xe máy đi tắt ngược chiều",
  "brief": "Em đi từ phía Nam vào vòng xoay. Em đã nhìn bên trái – không có xe. Nhưng có một xe máy đi tắt ngược chiều sát mép vòng xoay.",
  "question": "Xe máy đi ngược chiều đang lao về phía em. Em làm gì?",
  "lesson": "Vào vòng xoay nhìn bên trái là chưa đủ: quan sát cả bên phải và sát mép đảo – có người đi tắt ngược chiều.",
  "skill": "Kỹ năng lái xe phòng thủ: không chỉ trông vào việc người khác đi đúng luật.",
  "laws": [
   {
    "key": "D10_K1",
    "gist": "Người tham gia giao thông phải đi bên phải theo chiều đi của mình, đi đúng làn đường – đi ngược chiều vòng xoay là sai."
   }
  ],
  "choices": [
   {
    "id": "phanh",
    "text": "Giảm tốc ngay, nép sát bên phải, nhường xe máy kia đi qua rồi mới nhập vào.",
    "explain": "Đúng! Người kia sai, nhưng giảm tốc và nhường giúp em tránh va chạm. Vào vòng xoay phải nhìn cả hai phía."
   },
   {
    "id": "chi-nhin-trai",
    "text": "Cứ vào vòng xoay – em đã nhìn bên trái rồi.",
    "explain": "Em chỉ nhìn một phía. Xe máy đi ngược chiều tới từ phía em không ngờ – va chạm trực diện."
   },
   {
    "id": "coi",
    "text": "Bóp còi thật to rồi cứ đi tiếp.",
    "explain": "Còi không đủ – người đi ngược chiều chạy nhanh và không kịp tránh. Em vẫn phải giảm tốc và nhường."
   }
  ]
 },
 {
  "id": "vx-xe-buyt-tap-tram",
  "base_id": "vx-xe-buyt-tap-tram",
  "stage": "vong-xoay",
  "no": 5,
  "title": "Xe buýt tấp vào trạm ngay lối ra",
  "brief": "Em vừa ra khỏi vòng xoay ở lối phía Bắc. Phía trước bên trái là xe buýt, ngay đầu đường có trạm dừng xe buýt.",
  "question": "Xe buýt bật xi nhan phải, bắt đầu ép vào lề phải để vào trạm. Em làm gì?",
  "lesson": "Thấy xe buýt bật xi nhan phải ở gần trạm: giảm tốc, nhường xe buýt vào trạm – đừng lách bên phải.",
  "skill": "Kỹ năng phòng tránh điểm mù bên phải của xe lớn.",
  "laws": [
   {
    "key": "D12_K3_I",
    "gist": "Ở điểm dừng xe có khách đang lên, xuống, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "nhuong",
    "text": "Giảm tốc, dừng lại phía sau, để xe buýt vào trạm trước.",
    "explain": "Đúng! Thấy xe buýt bật xi nhan phải từ xa là chuẩn bị nhường. Xe buýt dừng đón khách xong, em quan sát phía sau rồi mới vượt lên bên trái."
   },
   {
    "id": "lach-phai",
    "text": "Tăng tốc lách lên bên phải, giữa xe buýt và lề đường.",
    "explain": "Xe buýt đang ép vào lề – khe hở bên phải khép lại, em bị kẹp giữa xe buýt và vỉa hè."
   },
   {
    "id": "giu-toc",
    "text": "Giữ nguyên tốc độ, xe buýt sẽ chờ em qua.",
    "explain": "Xe buýt lớn chuyển hướng chậm và có điểm mù bên phải – tài xế không thấy em sát bên hông."
   }
  ]
 },
 {
  "id": "vx-xe-truoc-phanh-gap",
  "base_id": "vx-xe-truoc-phanh-gap",
  "stage": "vong-xoay",
  "no": 6,
  "title": "Xe phía trước phanh gấp giữa vòng xoay",
  "brief": "Em đang chạy trong vòng xoay, ngay phía trước là một xe máy. Người lái có vẻ không quen đường, cứ nhìn biển chỉ dẫn.",
  "question": "Xe máy phía trước bất ngờ phanh gấp để nhìn biển. Em làm gì?",
  "lesson": "Trong vòng xoay giữ khoảng cách với xe trước, sẵn sàng phanh – người không quen đường hay phanh bất ngờ.",
  "skill": "Kỹ năng: giữ khoảng cách đủ để phanh kịp, phanh đều cả hai phanh.",
  "laws": [
   {
    "key": "D12_K3_D",
    "gist": "Nơi đường bộ giao nhau, đường vòng… người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   }
  ],
  "choices": [
   {
    "id": "phanh",
    "text": "Phanh đều cả hai phanh, giữ thẳng hàng phía sau xe trước.",
    "explain": "Đúng! Nhờ giữ khoảng cách từ trước, em phanh kịp. Trong vòng xoay đừng bám sát đuôi xe trước."
   },
   {
    "id": "phanh-muon",
    "text": "Cứ đi, đợi gần sát mới phanh.",
    "explain": "Phanh muộn thì quãng phanh không đủ – em đâm vào đuôi xe trước."
   },
   {
    "id": "lach",
    "text": "Không phanh, lách sang trái vượt lên.",
    "explain": "Em sượt qua sát xe trước trong gang tấc – nếu bên trái có xe khác là va chạm. Lách vượt trong vòng xoay rất nguy hiểm."
   }
  ]
 },
 {
  "id": "nt-den-vang",
  "base_id": "nt-den-vang",
  "stage": "nga-tu-den",
  "no": 1,
  "title": "Đèn chuyển vàng",
  "brief": "Em đi thẳng tới ngã tư có đèn tín hiệu. Đèn đang xanh, rồi bất ngờ chuyển sang VÀNG khi em còn cách vạch dừng khoảng 20 m.",
  "question": "Đèn vừa chuyển vàng, em còn cách vạch dừng một đoạn. Em làm gì?",
  "lesson": "Tới gần ngã tư: giảm tốc độ; đèn vàng thì chuẩn bị dừng trước vạch. Xe chờ đèn: không đề-pa sớm khi chưa xanh hẳn.",
  "skill": "Luôn giảm tốc khi tới gần giao lộ để kịp dừng khi đèn vàng bật.",
  "laws": [
   {
    "key": "D11_K4_B",
    "gist": "Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng (đang đi trên vạch hoặc đã qua vạch thì được đi tiếp)."
   },
   {
    "key": "D11_K4_C",
    "gist": "Tín hiệu đèn màu đỏ là cấm đi – xe hướng ngang đề-pa khi đèn còn đỏ là vi phạm."
   }
  ],
  "choices": [
   {
    "id": "dung",
    "text": "Giảm tốc, dừng lại trước vạch dừng.",
    "explain": "Đúng! Đèn vàng là phải dừng trước vạch (trừ khi đã đi tới vạch). Em dừng an toàn, ô tô hướng ngang đề-pa sớm cũng không chạm em."
   },
   {
    "id": "giu-toc",
    "text": "Giữ nguyên tốc độ đi tiếp – đèn vàng vẫn còn đi được.",
    "explain": "Em vào giữa ngã tư khi đèn đã đỏ – ô tô hướng ngang đề-pa sớm lao ra, đâm vào hông em."
   },
   {
    "id": "ro-ga",
    "text": "Tăng ga đi nhanh hơn để qua kịp trước khi đèn đỏ.",
    "explain": "Em lao qua ngã tư sát đầu ô tô vừa đề-pa – suýt va chạm. Hai người cùng vội là tai nạn."
   }
  ]
 },
 {
  "id": "nt-re-phai-do",
  "base_id": "nt-re-phai-do",
  "stage": "nga-tu-den",
  "no": 2,
  "title": "Đèn đỏ – rẽ phải luôn?",
  "brief": "Em cần rẽ phải ở ngã tư. Đèn hướng em đang ĐỎ, ở đây không có biển phụ hay đèn phụ cho phép rẽ phải. Hướng ngang đang đèn xanh, xe đi thẳng rất nhanh.",
  "question": "Đèn đỏ, em muốn rẽ phải. Em làm gì?",
  "lesson": "Đèn đỏ là cấm đi, kể cả rẽ phải – trừ khi có biển phụ / đèn phụ cho phép, và khi đó vẫn phải nhường xe đi thẳng.",
  "skill": "Chỉ rẽ phải khi đèn đỏ nếu có biển phụ / đèn phụ cho phép, đồng thời giảm tốc và nhường dòng xe đi thẳng (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D11_K4_C",
    "gist": "Tín hiệu đèn màu đỏ là cấm đi."
   }
  ],
  "choices": [
   {
    "id": "cho-xanh",
    "text": "Dừng trước vạch, chờ đèn xanh rồi mới rẽ.",
    "explain": "Đúng! Không có biển phụ, đèn phụ cho phép thì đèn đỏ là cấm đi – kể cả rẽ phải. Em chờ, xe hướng ngang đi qua an toàn."
   },
   {
    "id": "re-luon",
    "text": "Rẽ phải luôn – rẽ phải thì không cần chờ đèn.",
    "explain": "Em rẽ ra đúng lúc xe đi thẳng (đèn xanh) lao tới – đâm vào hông em ngay chỗ nhập làn."
   },
   {
    "id": "re-cham",
    "text": "Rẽ chậm chậm, vừa đi vừa quan sát.",
    "explain": "Xe đi thẳng phải lạng tránh, sượt ngay sát em. Đèn đỏ thì dừng, không phải đi chậm."
   }
  ]
 },
 {
  "id": "nt-ho-ga",
  "base_id": "nt-ho-ga",
  "stage": "nga-tu-den",
  "no": 3,
  "title": "Nắp hố ga trồi lên",
  "brief": "Sau cơn mưa đêm qua, đường trục còn đọng nước. Giữa làn xe máy phía trước có một nắp hố ga trồi cao, xung quanh là vũng nước.",
  "question": "Phía trước có nắp hố ga trồi lên ngay trên đường em đi. Em làm gì?",
  "lesson": "Thấy nắp hố ga, rãnh nước, vệt cát dầu: giảm ga từ từ từ xa, giữ chặt tay lái, tránh sớm – không phanh gấp, nghiêng xe đột ngột trên đó.",
  "skill": "Tránh phanh gấp hoặc nghiêng xe đột ngột trên vạch sơn kẻ đường và nắp hố ga kim loại (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D12_K3_B",
    "gist": "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn."
   },
   {
    "key": "D12_K2",
    "gist": "Phải giữ tốc độ phù hợp điều kiện của đường, thời tiết để bảo đảm an toàn."
   }
  ],
  "choices": [
   {
    "id": "giam-ga",
    "text": "Giảm ga từ từ từ xa, nhìn gương, xi nhan rồi nhích hẳn sang trái tránh xa hố ga.",
    "explain": "Đúng! Thấy từ xa thì giảm ga từ từ, quan sát rồi tránh sớm – không phải phanh gấp hay đánh lái gấp trên mặt đường ướt."
   },
   {
    "id": "di-thang",
    "text": "Giữ tốc độ đi thẳng qua – nắp hố ga thấp thôi mà.",
    "explain": "Bánh trước cán lên mép nắp hố ga trồi giữa vũng nước – xe xóc mạnh, trượt bánh, mất lái."
   },
   {
    "id": "phanh-gap",
    "text": "Đi tới sát mới phanh gấp và đánh lái tránh.",
    "explain": "Phanh gấp, đánh lái gấp trên vũng nước, nắp kim loại trơn – xe loạng choạng, sượt sát hố ga trong gang tấc."
   }
  ]
 },
 {
  "id": "nt-dan-hang-ngang",
  "base_id": "nt-dan-hang-ngang",
  "stage": "nga-tu-den",
  "no": 4,
  "title": "Nhóm bạn dàn hàng ngang",
  "brief": "Phía trước có ba bạn đi xe đạp điện dàn hàng ba, vừa đi vừa nói chuyện, chiếm hết làn xe máy và lấn sang làn ô tô.",
  "question": "Nhóm bạn đi chậm, che hết làn. Em làm gì?",
  "lesson": "Đi xe đạp điện: đi hàng một, không dàn hàng ngang. Gặp nhóm dàn hàng: giữ khoảng cách, bấm còi nhẹ từ xa, chỉ vượt khi đủ trống.",
  "skill": "Bấm còi cảnh báo nhẹ từ xa và chỉ vượt về bên trái khi đủ khoảng trống (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D31_K4",
    "gist": "Người điều khiển xe thô sơ (gồm xe đạp điện) chỉ được cho xe đi hàng một."
   },
   {
    "key": "D33_K3_A",
    "gist": "Không được đi xe dàn hàng ngang (áp dụng cho xe đạp, xe đạp điện theo Điều 31 khoản 2)."
   }
  ],
  "choices": [
   {
    "id": "giu-khoang-cach",
    "text": "Giảm tốc, giữ khoảng cách phía sau; chỉ vượt bên trái khi thật đủ khoảng trống.",
    "explain": "Đúng! Nhóm đi dàn hàng thường đổi hướng bất ngờ. Em giữ khoảng cách nên bạn lạng trái cũng không chạm em."
   },
   {
    "id": "vuot-ngay",
    "text": "Tăng ga vượt ngay bên trái nhóm bạn.",
    "explain": "Đúng lúc em vượt, bạn ngoài cùng lạng sang trái không xi nhan – hai xe móc vào nhau."
   },
   {
    "id": "bam-coi",
    "text": "Bấm còi liên tục rồi lách sát qua bên trái nhóm.",
    "explain": "Bạn giật mình lạng trái, em lướt qua sát rạt – suýt va chạm. Còi chỉ nên bấm nhẹ từ xa."
   }
  ]
 },
 {
  "id": "nt-container",
  "base_id": "nt-container",
  "stage": "nga-tu-den",
  "no": 5,
  "title": "Xe tải lớn vượt sát bên",
  "brief": "Trên đường trục rộng, phía trước em có một xe máy đi chậm. Phía sau, ở làn ô tô bên trái, một xe tải lớn đang chạy rất nhanh tới.",
  "question": "Xe phía trước đi chậm, em muốn vượt. Em làm gì?",
  "lesson": "Đi đúng làn bên phải; khi xe lớn chạy nhanh bên cạnh: giữ khoảng cách ngang rộng, cầm chắc tay lái, không lấn làn.",
  "skill": "Giữ khoảng cách ngang tối thiểu khoảng 1,5 m với xe lớn và cầm chắc tay lái (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D13_K3",
    "gist": "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ (gồm xe đạp điện) phải đi trên làn đường bên phải trong cùng."
   }
  ],
  "choices": [
   {
    "id": "dung-lan",
    "text": "Giảm tốc đi sau xe chậm, giữ đúng làn sát bên phải, cầm chắc tay lái.",
    "explain": "Đúng! Em giữ làn bên phải, cách xa xe tải hơn 1,5 m – luồng gió của xe tải không làm em loạng choạng."
   },
   {
    "id": "vuot-trai",
    "text": "Lấn sang làn ô tô để vượt xe chậm cho nhanh.",
    "explain": "Em vừa lấn sang làn ô tô thì xe tải ập tới từ phía sau – tài xế không kịp tránh."
   },
   {
    "id": "sat-vach",
    "text": "Đi sát vạch chia làn để lách qua xe chậm.",
    "explain": "Xe tải lướt qua chỉ cách em vài gang tay – luồng gió đẩy rồi hút làm tay lái em chao đảo."
   }
  ]
 },
 {
  "id": "nt-nguoc-nang",
  "base_id": "nt-nguoc-nang",
  "stage": "nga-tu-den",
  "no": 6,
  "title": "Ngược nắng sáng sớm",
  "brief": "6 giờ 40 sáng, em đi về phía mặt trời đang lên – nắng chiếu thẳng vào mắt, rất khó nhìn màu đèn và đèn phanh xe phía trước.",
  "question": "Sắp tới ngã tư, nắng chói không nhìn rõ đèn. Em làm gì?",
  "lesson": "Ngược nắng, sương mù: giảm tốc từ xa, giãn khoảng cách, quan sát nhịp xe xung quanh giao lộ – không đoán màu đèn.",
  "skill": "Dùng kính, tấm che chống chói; chủ động giảm tốc từ xa (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D12_K2",
    "gist": "Phải giữ tốc độ phù hợp điều kiện thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn."
   },
   {
    "key": "D12_K3_C",
    "gist": "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "giam-toc",
    "text": "Giảm tốc từ xa, giãn khoảng cách với xe trước, quan sát nhịp xe xung quanh.",
    "explain": "Đúng! Không nhìn rõ thì đi chậm, để khoảng cách rộng. Xe trước phanh vì đèn vàng, em vẫn dừng kịp."
   },
   {
    "id": "nheo-mat",
    "text": "Giữ tốc độ, nheo mắt cố nhìn màu đèn.",
    "explain": "Em không thấy đèn phanh của xe trước trong nắng chói – húc thẳng vào đuôi xe đang dừng."
   },
   {
    "id": "bam-theo",
    "text": "Bám theo xe phía trước – xe trước đi thì mình đi, dừng thì mình dừng.",
    "explain": "Xe trước phanh gấp, em phanh theo muộn – dừng lại chỉ cách đuôi xe một gang tay."
   }
  ]
 },
 {
  "id": "cr-duong-ray",
  "base_id": "cr-duong-ray",
  "stage": "cau-duong-ray",
  "no": 1,
  "title": "Đèn đỏ nháy ở đường ray",
  "brief": "Em sắp qua đường ngang đường sắt (đường ray cắt chéo mặt đường). Đèn đỏ bắt đầu nháy, chuông kêu, thanh chắn sắp hạ xuống.",
  "question": "Đèn đỏ ở đường ngang đang nháy, chuông kêu. Em làm gì?",
  "lesson": "Đường ngang đường sắt: đèn đỏ nháy, chuông kêu, chắn đang hạ là DỪNG trước vạch. Qua ray cắt chéo: giảm tốc, mở góc lái gần vuông góc với thanh ray.",
  "skill": "Khi qua đường ray cắt chéo: giảm tốc, mở góc lái để bánh xe đi gần như vuông góc với thanh ray – tránh kẹt, trượt bánh (khuyến cáo của tài liệu).",
  "laws": [
   {
    "key": "D24_K1",
    "gist": "Khi đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng phải dừng lại về bên phải đường của mình, trước vạch dừng xe."
   },
   {
    "key": "D12_K3_D",
    "gist": "Nơi đường bộ giao nhau cùng mức với đường sắt phải quan sát, giảm tốc độ hoặc dừng lại."
   }
  ],
  "choices": [
   {
    "id": "dung",
    "text": "Giảm tốc, dừng lại bên phải đường, trước vạch dừng – chờ tàu qua hết, chắn mở mới đi.",
    "explain": "Đúng! Đèn đỏ nháy, chuông kêu là phải dừng trước vạch. Tàu hoả rất nặng, không thể phanh kịp – em dừng nên an toàn tuyệt đối."
   },
   {
    "id": "di-tiep",
    "text": "Thanh chắn chưa hạ hết – cứ đi tiếp qua cho kịp.",
    "explain": "Tàu tới nhanh hơn em tưởng – em đang ở giữa đường ray thì tàu ập tới."
   },
   {
    "id": "tang-toc",
    "text": "Tăng tốc thật nhanh vượt qua đường ray trước khi tàu tới.",
    "explain": "Em vượt qua đường ray chỉ trước đầu tàu một chút – chỉ cần chậm một nhịp hay bánh xe kẹt vào ray là không còn đường lùi."
   }
  ]
 },
 {
  "id": "cr-cau-vuot",
  "base_id": "cr-cau-vuot",
  "stage": "cau-duong-ray",
  "no": 2,
  "title": "Cầu vượt cấm xe đạp điện",
  "brief": "Phía trước là cầu vượt chỉ dành cho ô tô (có biển cấm xe đạp, xe đạp điện). Xe máy, xe đạp điện phải đi vào đường gom bên phải.",
  "question": "Sắp tới chân cầu vượt, đi cầu thì gần hơn. Em làm gì?",
  "lesson": "Quan sát biển cấm, biển phân làn từ xa trước chân cầu vượt, hầm chui; xe đạp điện, xe máy đi vào đường gom theo chỉ dẫn.",
  "skill": "Quan sát biển phân làn, biển cấm trước chân công trình khoảng 50 m để kịp chuyển vào đường gom (khuyến cáo của tài liệu). Mã hiệu biển trong cảnh là minh hoạ.",
  "laws": [
   {
    "key": "D11_K5_A",
    "gist": "Biển báo cấm để biểu thị các điều cấm."
   },
   {
    "key": "D10_K1",
    "gist": "Người tham gia giao thông phải đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ."
   }
  ],
  "choices": [
   {
    "id": "duong-gom",
    "text": "Chấp hành biển cấm, đi tiếp vào đường gom bên phải.",
    "explain": "Đúng! Biển cấm thì không đi vào. Đường gom an toàn, không phải tranh làn với ô tô chạy nhanh lên cầu."
   },
   {
    "id": "len-cau",
    "text": "Chuyển sang làn trái để lên cầu cho gần.",
    "explain": "Làn lên cầu là làn ô tô tốc độ cao – ô tô phía sau ập tới, không kịp tránh em."
   },
   {
    "id": "sat-mep",
    "text": "Lên cầu nhưng đi sát mép phải cầu cho an toàn.",
    "explain": "Ô tô lao qua sát rạt bên trái em, phía phải là lan can – không còn chỗ tránh. Đi sát mép cũng không hết nguy hiểm."
   }
  ]
 },
 {
  "id": "ct-lang-lach",
  "base_id": "ct-lang-lach",
  "stage": "cong-truong",
  "no": 1,
  "title": "Sắp trễ giờ – có nên len lỏi?",
  "brief": "6 giờ 55, trước cổng trường xe đang nhích từng chút. Em sợ trễ giờ vào lớp. Phía trước có một khe hẹp giữa hai xe máy.",
  "question": "Dòng xe phía trước đang chậm lại, có một khe hẹp giữa hai xe. Em làm gì?",
  "lesson": "Sát giờ vào lớp vẫn đi theo hàng, giữ khoảng cách – lạng lách giữa dòng xe đông dễ va quẹt, ngã cả loạt.",
  "skill": "Đi sớm hơn vài phút để không phải vội; giữ bình tĩnh, di chuyển tuần tự theo hàng.",
  "laws": [
   {
    "key": "D9_K5",
    "gist": "Luật nghiêm cấm điều khiển phương tiện lạng lách, đánh võng."
   }
  ],
  "choices": [
   {
    "id": "theo-hang",
    "text": "Bình tĩnh, giảm tốc, đi theo hàng sau xe phía trước.",
    "explain": "Đúng! Trễ vài giây không sao, va quẹt ngã xe mới là trễ thật. Em đi theo hàng, giữ khoảng cách nên không chạm ai."
   },
   {
    "id": "len-khe",
    "text": "Tăng ga lách vào khe giữa hai xe để lên trước.",
    "explain": "Xe bên trái nhích sang đúng lúc em lách vào – móc tay lái, hai xe ngã."
   },
   {
    "id": "len-cham",
    "text": "Đi chậm hơn nhưng vẫn len vào khe giữa hai xe.",
    "explain": "Khe hẹp khép lại trước mặt – em phải phanh gấp, tay lái sượt sát xe bạn."
   }
  ]
 },
 {
  "id": "ct-re-trai",
  "base_id": "ct-re-trai",
  "stage": "cong-truong",
  "no": 2,
  "title": "Rẽ trái vào cổng trường",
  "brief": "Em đi từ phía Bắc tới, cổng trường ở bên kia đường (bên trái em). Chiều ngược lại có xe máy đang đi thẳng tới.",
  "question": "Em sắp rẽ trái vào cổng trường, cắt ngang chiều xe ngược lại. Em làm gì?",
  "lesson": "Rẽ trái vào cổng trường: bật xi nhan từ xa, giảm tốc, nhường xe đi thẳng chiều ngược lại, đường trống mới rẽ.",
  "skill": "Tài liệu khuyến cáo bật xi nhan từ cách cổng khoảng 30 m và đi theo phân luồng của bảo vệ, đội cờ đỏ (khuyến cáo).",
  "laws": [
   {
    "key": "D15_K2",
    "gist": "Trước khi chuyển hướng phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; chỉ chuyển hướng khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác."
   }
  ],
  "choices": [
   {
    "id": "nhuong",
    "text": "Giữ xi nhan trái, giảm tốc, dừng nhường xe đi thẳng qua hết rồi mới rẽ.",
    "explain": "Đúng! Rẽ trái cắt ngang chiều ngược lại thì nhường xe đi thẳng. Chờ vài giây, đường trống mới rẽ vào cổng."
   },
   {
    "id": "re-luon",
    "text": "Rẽ luôn – xe kia thấy em bật xi nhan sẽ tự dừng.",
    "explain": "Xi nhan chỉ là báo hiệu, không phải quyền đi trước. Xe đi thẳng tới đúng lúc em cắt ngang – va chạm."
   },
   {
    "id": "tang-toc",
    "text": "Tăng tốc rẽ thật nhanh cho kịp trước khi xe kia tới.",
    "explain": "Em vừa kịp lướt qua đầu xe đi thẳng trong gang tấc – một chút chậm thôi là va chạm."
   }
  ]
 },
 {
  "id": "ct-via-he",
  "base_id": "ct-via-he",
  "stage": "cong-truong",
  "no": 3,
  "title": "Leo vỉa hè cho nhanh?",
  "brief": "Đường trước cổng trường kẹt cứng. Vài bạn cho xe leo lên vỉa hè chạy thẳng tới cổng. Trên vỉa hè có bạn học sinh đang đi bộ ngược lại.",
  "question": "Dòng xe đứng yên, vỉa hè bên phải đang trống. Em làm gì?",
  "lesson": "Đường kẹt vẫn không đi xe lên vỉa hè. Tới cổng trường: xuống xe, dắt bộ vào nhà xe.",
  "skill": "Tới vạch giới hạn cổng trường: xuống xe, tắt máy, dắt bộ vào nhà xe theo quy định của trường.",
  "laws": [
   {
    "key": "D31_K2",
    "gist": "Người điều khiển xe đạp, xe đạp máy (gồm xe đạp điện) không được thực hiện các hành vi tại khoản 3 Điều 33."
   },
   {
    "key": "D33_K3_B",
    "gist": "…trong đó có: đi xe vào phần đường dành cho người đi bộ và phương tiện khác."
   }
  ],
  "choices": [
   {
    "id": "xep-hang",
    "text": "Dừng xếp hàng sau xe phía trước; tới cổng thì xuống xe, dắt bộ vào nhà xe.",
    "explain": "Đúng! Vỉa hè là của người đi bộ. Em xếp hàng, tới cổng xuống xe dắt bộ – không ai bị đâm."
   },
   {
    "id": "leo-via-he",
    "text": "Leo lên vỉa hè chạy thẳng tới cổng cho nhanh.",
    "explain": "Trên vỉa hè người đi bộ không ngờ có xe lao tới – em đâm vào bạn đang đi bộ."
   },
   {
    "id": "via-he-cham",
    "text": "Leo lên vỉa hè nhưng đi chậm, bấm còi xin đường.",
    "explain": "Bạn đi bộ phải đứng khựng lại né xe em, hai người chỉ cách nhau một gang tay. Đi xe trên vỉa hè là sai, dù đi chậm."
   }
  ]
 }
]$seed$::jsonb) x
on conflict (id) do nothing;

-- Kiểm tra dữ liệu một tình huống gửi lên (dùng chung cho thêm / sửa). Trả về choices đã làm sạch.
create or replace function public.sit_item_check(p jsonb, p_base text)
returns jsonb language plpgsql set search_path = '' stable as $$
declare
  v_c     jsonb := p -> 'choices';
  v_clean jsonb := '[]'::jsonb;
  v_ids   text[];
  v_base  text[];
  e       jsonb;
begin
  if jsonb_typeof(v_c) <> 'array' or jsonb_array_length(v_c) <> 3 then raise exception 'sit_item_invalid:choices' using errcode = '22023'; end if;
  for e in select * from jsonb_array_elements(v_c) loop
    if jsonb_typeof(e) <> 'object' or char_length(coalesce(trim(e ->> 'text'), '')) not between 3 and 300
       or char_length(coalesce(trim(e ->> 'explain'), '')) not between 3 and 600 then
      raise exception 'sit_item_invalid:choice_text' using errcode = '22023';
    end if;
    v_ids := v_ids || (e ->> 'id');
    v_clean := v_clean || jsonb_build_array(jsonb_build_object('id', e ->> 'id', 'text', trim(e ->> 'text'), 'explain', trim(e ->> 'explain')));
  end loop;
  select array_agg(c.choice_id order by c.choice_id) into v_base from public.sit_choices c where c.situation_id = p_base;
  if v_base is null or (select array_agg(x order by x) from unnest(v_ids) x) is distinct from v_base then
    raise exception 'sit_item_invalid:choice_ids' using errcode = '22023';
  end if;
  if jsonb_typeof(p -> 'laws') <> 'array' or jsonb_array_length(p -> 'laws') > 4 or exists (
       select 1 from jsonb_array_elements(p -> 'laws') l
        where jsonb_typeof(l) <> 'object' or coalesce(l ->> 'key', '') !~ '^D[0-9]{1,3}_K[0-9]{1,2}(_[A-Z])?$'
           or char_length(coalesce(trim(l ->> 'gist'), '')) not between 3 and 400) then
    raise exception 'sit_item_invalid:laws' using errcode = '22023';
  end if;
  return v_clean;
end $$;

-- Công khai: các tình huống đang hiện (chữ + mã kịch bản 3D)
create or replace function public.sit_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'base_id', i.base_id, 'stage', i.stage, 'no', i.no, 'title', i.title,
           'brief', i.brief, 'question', i.question, 'lesson', i.lesson, 'skill', i.skill, 'laws', i.laws, 'choices', i.choices)
           order by i.stage, i.no, i.id), '[]'::jsonb)
    from public.sit_items i where i.published;
$$;

-- Quản trị: tất cả (kể cả đang ẩn) + số lần học sinh đã chọn
create or replace function public.admin_sit_items()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank']);
  return coalesce((select jsonb_agg(to_jsonb(i) || jsonb_build_object(
             'results', (select count(*) from public.sit_results r where r.situation_id = i.id),
             'updated_by_name', (select p.display_name from public.profiles p where p.id = i.updated_by))
           order by i.stage, i.no, i.id)
    from public.sit_items i), '[]'::jsonb);
end $$;

-- Thêm (p_new = true) hoặc sửa một tình huống. Trả về {id}.
create or replace function public.admin_sit_save(p jsonb, p_new boolean)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_id    text := p ->> 'id';
  v_old   public.sit_items;
  v_base  text;
  v_clean jsonb;
begin
  perform public.contest_require(array['contest_bank']);
  if jsonb_typeof(p) <> 'object' or pg_column_size(p) > 20000 or coalesce(v_id, '') !~ '^[a-z]{2}-[a-z0-9-]{2,40}$' then
    raise exception 'sit_item_invalid:id' using errcode = '22023';
  end if;
  select * into v_old from public.sit_items i where i.id = v_id;
  if p_new then
    if v_old.id is not null or exists (select 1 from public.sit_choices c where c.situation_id = v_id) then
      raise exception 'sit_item_exists' using errcode = '23505';
    end if;
    v_base := p ->> 'base_id';
    if not exists (select 1 from public.sit_items i where i.id = v_base and i.builtin) then
      raise exception 'sit_item_invalid:base' using errcode = '22023';
    end if;
  else
    if v_old.id is null then raise exception 'sit_item_not_found' using errcode = 'P0002'; end if;
    v_base := v_old.base_id;
  end if;
  v_clean := public.sit_item_check(p, v_base);

  insert into public.sit_items as i (id, base_id, builtin, stage, no, title, brief, question, lesson, skill, laws, choices, published,
                                     updated_at, updated_by)
  values (v_id, v_base, false, p ->> 'stage', (p ->> 'no')::smallint, trim(p ->> 'title'), trim(p ->> 'brief'), trim(p ->> 'question'),
          trim(p ->> 'lesson'), nullif(trim(coalesce(p ->> 'skill', '')), ''),
          (select coalesce(jsonb_agg(jsonb_build_object('key', l ->> 'key', 'gist', trim(l ->> 'gist'))), '[]'::jsonb)
             from jsonb_array_elements(p -> 'laws') l),
          v_clean, coalesce((p ->> 'published')::boolean, true), now(), (select auth.uid()))
  on conflict (id) do update set stage = excluded.stage, no = excluded.no, title = excluded.title, brief = excluded.brief,
    question = excluded.question, lesson = excluded.lesson, skill = excluded.skill, laws = excluded.laws, choices = excluded.choices,
    published = excluded.published, updated_at = now(), updated_by = excluded.updated_by;

  -- danh mục lựa chọn để lưu kết quả học sinh: lựa chọn của tình huống mới lấy kết quả theo kịch bản gốc
  insert into public.sit_choices (situation_id, choice_id, stage, no, outcome)
  select v_id, c.choice_id, p ->> 'stage', (p ->> 'no')::smallint, c.outcome from public.sit_choices c where c.situation_id = v_base
  on conflict (situation_id, choice_id) do update set stage = excluded.stage, no = excluded.no;
  return jsonb_build_object('id', v_id);
end $$;

-- Ẩn / hiện
create or replace function public.admin_sit_publish(p_id text, p_published boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank']);
  update public.sit_items set published = p_published, updated_at = now(), updated_by = (select auth.uid()) where id = p_id;
  if not found then raise exception 'sit_item_not_found' using errcode = 'P0002'; end if;
end $$;

-- Xoá tình huống thêm mới. Có sẵn → không xoá (chỉ ẩn); đã có học sinh làm → ẩn để giữ số liệu. Trả về 'deleted' | 'hidden'.
create or replace function public.admin_sit_delete(p_id text)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.sit_items;
begin
  perform public.contest_require(array['contest_bank']);
  select * into v from public.sit_items i where i.id = p_id;
  if v.id is null then raise exception 'sit_item_not_found' using errcode = 'P0002'; end if;
  if v.builtin or exists (select 1 from public.sit_results r where r.situation_id = p_id) then
    update public.sit_items set published = false, updated_at = now(), updated_by = (select auth.uid()) where id = p_id;
    return 'hidden';
  end if;
  delete from public.sit_items where id = p_id;
  delete from public.sit_choices where situation_id = p_id;
  return 'deleted';
end $$;

revoke all on function public.sit_item_check(jsonb, text), public.sit_catalog(), public.admin_sit_items(),
  public.admin_sit_save(jsonb, boolean), public.admin_sit_publish(text, boolean), public.admin_sit_delete(text)
  from public, anon, authenticated;
grant execute on function public.sit_catalog() to anon, authenticated;
grant execute on function public.admin_sit_items() to authenticated;
grant execute on function public.admin_sit_save(jsonb, boolean) to authenticated;
grant execute on function public.admin_sit_publish(text, boolean) to authenticated;
grant execute on function public.admin_sit_delete(text) to authenticated;

commit;

notify pgrst, 'reload schema';
