-- =====================================================================
-- 039 – TÌNH HUỐNG TRÊN ĐƯỜNG · CHẶNG "NGÃ BA, KHÚC CUA, XE ƯU TIÊN" (người dùng 30/10/2026). Chạy SAU 032. Chạy lại được.
--   5 tình huống NHIỀU XE CÙNG LÚC có biển báo QCVN 41 (ngã ba có biển R.122 / W.208, xe cứu thương hú còi, xe chữa cháy
--   qua ngã tư khi đèn xanh, vượt xe ở khúc cua khuất, xe tải ôm cua rộng). Kịch bản 3D + hậu quả nằm trong code
--   src/situations/data/ngaBaKhucCua.ts (test kiểm hình học); ở đây chỉ:
--   * mở chặng mới 'nga-ba-khuc-cua' cho bảng nội dung sit_items;
--   * danh mục lựa chọn sit_choices (máy chủ tự tra kết quả khi lưu – 031);
--   * nội dung chữ ban đầu sit_items (quản trị sửa được – 032; chạy lại không ghi đè chữ đã sửa).
--   Dữ liệu SINH TỰ ĐỘNG từ code – đừng sửa tay (test situationsDb.test.ts so khớp).
--
-- SECURITY: không thêm hàm / quyền mới; bảng đã bật RLS, chỉ service_role ghi (031, 032). Chỉ thêm dữ liệu + nới ràng
--   buộc danh sách chặng.
-- =====================================================================

begin;

alter table public.sit_items drop constraint if exists sit_items_stage_check;
alter table public.sit_items add constraint sit_items_stage_check
  check (stage in ('khu-dan-cu', 'cong-truong-tieu-hoc', 'vong-xoay', 'nga-tu-den', 'nga-ba-khuc-cua', 'cau-duong-ray', 'cong-truong'));

-- SEED danh mục lựa chọn (sinh tự động từ src/situations – đừng sửa tay)
insert into public.sit_choices (situation_id, choice_id, stage, no, outcome) values
  ('nb-ra-duong-chinh', 'dung-nhin-hai-phia', 'nga-ba-khuc-cua', 1, 'safe'),
  ('nb-ra-duong-chinh', 'chi-nhin-trai', 'nga-ba-khuc-cua', 1, 'crash'),
  ('nb-ra-duong-chinh', 'di-cham-qua', 'nga-ba-khuc-cua', 1, 'crash'),
  ('nb-xe-cuu-thuong', 'nep-phai-giam-toc', 'nga-ba-khuc-cua', 2, 'safe'),
  ('nb-xe-cuu-thuong', 'vuot-xe-hang', 'nga-ba-khuc-cua', 2, 'crash'),
  ('nb-xe-cuu-thuong', 'phanh-gap', 'nga-ba-khuc-cua', 2, 'near'),
  ('nb-xe-chua-chay', 'dung-nhuong', 'nga-ba-khuc-cua', 3, 'safe'),
  ('nb-xe-chua-chay', 'den-xanh-cu-di', 'nga-ba-khuc-cua', 3, 'crash'),
  ('nb-xe-chua-chay', 'tang-ga-qua-truoc', 'nga-ba-khuc-cua', 3, 'crash'),
  ('nb-vuot-o-khuc-cua', 'giu-khoang-cach', 'nga-ba-khuc-cua', 4, 'safe'),
  ('nb-vuot-o-khuc-cua', 'vuot-truoc-cua', 'nga-ba-khuc-cua', 4, 'crash'),
  ('nb-vuot-o-khuc-cua', 'bam-sat', 'nga-ba-khuc-cua', 4, 'near'),
  ('nb-xe-tai-om-cua', 'giam-toc-sat-phai', 'nga-ba-khuc-cua', 5, 'safe'),
  ('nb-xe-tai-om-cua', 'giu-toc-giua-lan', 'nga-ba-khuc-cua', 5, 'crash'),
  ('nb-xe-tai-om-cua', 'chi-sat-phai', 'nga-ba-khuc-cua', 5, 'near')
on conflict (situation_id, choice_id) do update set stage = excluded.stage, no = excluded.no, outcome = excluded.outcome;

-- SEED nội dung (sinh tự động từ src/situations – đừng sửa tay). Chạy lại: không ghi đè chữ đã sửa.
insert into public.sit_items (id, base_id, builtin, stage, no, title, brief, question, lesson, skill, laws, choices)
select x ->> 'id', x ->> 'base_id', true, x ->> 'stage', (x ->> 'no')::smallint, x ->> 'title', x ->> 'brief', x ->> 'question',
       x ->> 'lesson', x ->> 'skill', x -> 'laws', x -> 'choices'
  from jsonb_array_elements($seed$[
 {
  "id": "nb-ra-duong-chinh",
  "base_id": "nb-ra-duong-chinh",
  "stage": "nga-ba-khuc-cua",
  "no": 1,
  "title": "Từ đường nhánh ra đường chính",
  "brief": "Em đi trên đường nhánh, sắp ra đường chính để RẼ TRÁI. Hai góc ngã ba có nhà che khuất, đầu đường nhánh có biển báo. Trên đường chính có xe chạy cả hai chiều.",
  "question": "Sắp tới đầu đường nhánh, em làm gì để rẽ trái an toàn?",
  "lesson": "Từ đường nhánh ra đường chính: dừng ở vạch, nhìn hai phía, nhường xe trên đường chính từ bất kỳ hướng nào tới rồi mới đi.",
  "skill": "Biển ở đầu đường nhánh – R.122 \"Dừng lại\" hoặc W.208 \"Giao nhau với đường ưu tiên\" (QCVN 41:2024) – đều báo em đang ở đường không ưu tiên. Góc khuất: nhích chậm tới vạch, nhìn trái – phải – trái.",
  "laws": [
   {
    "key": "D22_K1",
    "gist": "Xe đi từ đường nhánh phải nhường xe đi trên đường chính từ bất kỳ hướng nào tới."
   }
  ],
  "choices": [
   {
    "id": "dung-nhin-hai-phia",
    "text": "Giảm tốc, dừng hẳn trước vạch dừng, nhìn trái, nhìn phải – chờ cả hai xe trên đường chính qua hết rồi mới rẽ.",
    "explain": "Đúng! Em ở đường nhánh nên phải nhường xe trên đường chính từ BẤT KỲ hướng nào tới. Dừng ở vạch, nhìn cả hai phía (nhà ở góc che khuất), chờ xe máy bên trái và ô tô bên phải qua hết rồi mới rẽ."
   },
   {
    "id": "chi-nhin-trai",
    "text": "Dừng lại nhìn bên trái, xe máy vừa qua là rẽ luôn.",
    "explain": "Em mới nhìn một phía! Rẽ trái là phải cắt qua cả hai chiều đường chính – ô tô bên phải đang tới, đâm vào em. Ra đường chính phải nhìn trái, nhìn phải, nhìn lại bên trái lần nữa."
   },
   {
    "id": "di-cham-qua",
    "text": "Không cần dừng, chỉ đi chậm lại rồi rẽ – xe trên đường chính thấy em sẽ nhường.",
    "explain": "Xe trên đường chính KHÔNG phải nhường em – em đi từ đường nhánh ra mới là người phải nhường. Nhà ở góc che khuất, em không thấy xe máy bên trái đang tới nhanh: hai xe đâm nhau giữa đường."
   }
  ]
 },
 {
  "id": "nb-xe-cuu-thuong",
  "base_id": "nb-xe-cuu-thuong",
  "stage": "nga-ba-khuc-cua",
  "no": 2,
  "title": "Xe cứu thương hú còi phía sau",
  "brief": "Em đi ở làn xe máy trên đường chính. Phía trước là một xe máy chở hàng cồng kềnh đi rất chậm. Phía sau, tiếng còi hú: XE CỨU THƯƠNG đang lao tới ở làn bên trái, đèn đỏ nhấp nháy. Sau lưng em còn một xe máy khác.",
  "question": "Xe cứu thương đang tới gần phía sau. Em làm gì?",
  "lesson": "Nghe còi, thấy đèn xe ưu tiên: giảm tốc dần, đi sát lề phải hoặc dừng lại nhường đường; không vượt, không lách sang làn của xe ưu tiên.",
  "skill": "Trước khi giảm tốc mạnh, liếc gương xem phía sau; giảm tốc từ từ để xe sau kịp xử lý.",
  "laws": [
   {
    "key": "D27_K5",
    "gist": "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở."
   },
   {
    "key": "D14_K6_G",
    "gist": "Không được vượt xe khi gặp xe ưu tiên."
   }
  ],
  "choices": [
   {
    "id": "nep-phai-giam-toc",
    "text": "Bật xi nhan phải, giảm tốc dần, đi sát lề phải phía sau xe chở hàng – để xe cứu thương vượt qua.",
    "explain": "Đúng! Có tín hiệu xe ưu tiên thì phải giảm tốc độ, đi sát lề đường bên phải (hoặc dừng lại) để nhường đường. Giảm tốc DẦN DẦN để xe máy phía sau kịp giảm theo."
   },
   {
    "id": "vuot-xe-hang",
    "text": "Tăng ga lách sang làn bên trái, vượt xe chở hàng cho nhanh trước khi xe cứu thương tới.",
    "explain": "Không được vượt xe khi gặp xe ưu tiên! Em lách sang đúng làn xe cứu thương đang lao tới với tốc độ rất cao – xe cứu thương không kịp tránh, đâm vào em."
   },
   {
    "id": "phanh-gap",
    "text": "Phanh gấp, dừng khựng lại ngay giữa làn để nhường.",
    "explain": "Dừng lại nhường xe ưu tiên là đúng, nhưng phanh khựng đột ngột mà không nhìn gương: xe máy sau lưng em không kịp phanh, suýt tông vào đuôi xe em. Giảm tốc dần, bật xi nhan phải, nép vào lề."
   }
  ]
 },
 {
  "id": "nb-xe-chua-chay",
  "base_id": "nb-xe-chua-chay",
  "stage": "nga-ba-khuc-cua",
  "no": 3,
  "title": "Đèn xanh – xe chữa cháy lao tới",
  "brief": "Em đi thẳng qua ngã tư, đèn hướng em đang XANH. Bên trái, một xe chữa cháy hú còi, đèn đỏ nhấp nháy, đang lao tới ngã tư dù đèn bên đó đỏ. Ô tô cùng chiều bên cạnh em đã giảm tốc.",
  "question": "Đèn đang xanh, xe chữa cháy đang lao tới từ bên trái. Em làm gì?",
  "lesson": "Xe ưu tiên (chữa cháy, cứu thương, công an…) đang làm nhiệm vụ được đi không phụ thuộc đèn: thấy còi, đèn ưu tiên là giảm tốc, dừng lại nhường – kể cả khi đèn xanh.",
  "skill": "Tới ngã tư, kể cả đèn xanh: nghe còi, nhìn hai bên trước khi vào giữa ngã tư.",
  "laws": [
   {
    "key": "D27_K4",
    "gist": "Xe ưu tiên được phép đi không phụ thuộc vào tín hiệu đèn giao thông."
   },
   {
    "key": "D27_K5",
    "gist": "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề phải hoặc dừng lại để nhường đường."
   }
  ],
  "choices": [
   {
    "id": "dung-nhuong",
    "text": "Giảm tốc, dừng trước vạch dừng, nhường xe chữa cháy đi qua rồi mới đi tiếp – dù đèn đang xanh.",
    "explain": "Đúng! Xe chữa cháy đang làm nhiệm vụ được đi không phụ thuộc vào tín hiệu đèn. Có tín hiệu xe ưu tiên thì mọi người phải giảm tốc độ hoặc dừng lại nhường đường – đèn xanh cũng vậy."
   },
   {
    "id": "den-xanh-cu-di",
    "text": "Đèn xanh là quyền của em – cứ giữ tốc độ đi tiếp.",
    "explain": "Đèn xanh không có nghĩa là xe ưu tiên phải nhường em. Xe chữa cháy rất nặng, không kịp dừng – đâm vào em giữa ngã tư."
   },
   {
    "id": "tang-ga-qua-truoc",
    "text": "Bấm còi, tăng ga để qua ngã tư trước xe chữa cháy.",
    "explain": "Xe chữa cháy chạy rất nhanh và rất nặng, không thể dừng kịp – em tăng ga cũng không qua kịp, bị đâm ngay giữa ngã tư. Tranh đường với xe ưu tiên là cực kỳ nguy hiểm và cản trở xe đi làm nhiệm vụ."
   }
  ]
 },
 {
  "id": "nb-vuot-o-khuc-cua",
  "base_id": "nb-vuot-o-khuc-cua",
  "stage": "nga-ba-khuc-cua",
  "no": 4,
  "title": "Vượt xe ở khúc cua khuất",
  "brief": "Em sắp vào một khúc cua gấp sang trái, phía trong cua có tường rào che khuất. Phía trước là xe máy chở hàng cồng kềnh đi chậm. Vạch tim đường màu vàng liền nét.",
  "question": "Xe chở hàng phía trước đi chậm quá. Em làm gì?",
  "lesson": "Khúc cua khuất, vạch vàng liền: không vượt, giảm tốc, giữ khoảng cách với xe trước – nhất là xe chở hàng cồng kềnh.",
  "skill": "Biển W.201a \"Chỗ ngoặt nguy hiểm\" (vòng bên trái) báo trước khúc cua: giảm tốc trước khi vào cua, đi đúng làn.",
  "laws": [
   {
    "key": "D14_K6_C",
    "gist": "Không được vượt xe ở đường cong có tầm nhìn bị hạn chế."
   }
  ],
  "choices": [
   {
    "id": "giu-khoang-cach",
    "text": "Không vượt. Giảm tốc, đi sau xe chở hàng, giữ khoảng cách đủ xa cho tới khi qua hết khúc cua.",
    "explain": "Đúng! Đường cong tầm nhìn bị hạn chế thì không được vượt; vạch vàng liền cũng cấm lấn làn. Em giữ khoảng cách nên khi xe chở hàng giảm tốc vào cua, em vẫn kịp giảm theo."
   },
   {
    "id": "vuot-truoc-cua",
    "text": "Tăng ga, lấn sang làn bên trái vượt xe chở hàng trước khi vào cua.",
    "explain": "Phía trong cua bị tường che, em không thể thấy xe ngược chiều. Đang ở làn trái thì ô tô vòng qua cua – đối đầu, không còn chỗ tránh."
   },
   {
    "id": "bam-sat",
    "text": "Bám sát đuôi xe chở hàng, chờ có chỗ là vượt ngay.",
    "explain": "Xe chở hàng giảm tốc vào cua, hàng cồng kềnh chìa ra sau – em bám sát quá nên suýt đâm vào đống hàng. Đi sau xe chở hàng phải để khoảng cách xa hơn bình thường."
   }
  ]
 },
 {
  "id": "nb-xe-tai-om-cua",
  "base_id": "nb-xe-tai-om-cua",
  "stage": "nga-ba-khuc-cua",
  "no": 5,
  "title": "Xe tải ôm cua rộng",
  "brief": "Em sắp vào khúc cua gấp sang trái. Qua bờ tường phía trong cua, em thấy nóc một xe tải lớn đang chạy khá nhanh từ phía bên kia tới. Sau lưng em có một xe máy.",
  "question": "Sắp vào khúc cua, xe tải lớn ngược chiều đang tới. Em làm gì?",
  "lesson": "Vào cua gặp xe lớn ngược chiều: giảm tốc, đi sát bên phải – xe dài luôn ôm cua rộng, chiếm cả làn của mình.",
  "skill": "Xe tải, xe khách dài khi vào cua thân xe quét rộng hơn nhiều so với bánh trước – đừng đi sát vạch tim đường ở khúc cua.",
  "laws": [
   {
    "key": "D17_K1",
    "gist": "Hai xe đi ngược chiều tránh nhau: giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình."
   }
  ],
  "choices": [
   {
    "id": "giam-toc-sat-phai",
    "text": "Giảm tốc, đi sát mép đường bên phải, nhường xe tải qua khỏi khúc cua.",
    "explain": "Đúng! Hai xe ngược chiều tránh nhau thì giảm tốc độ và đi về bên phải. Em chậm lại, sát mép phải – xe tải qua khúc cua mà không chạm em."
   },
   {
    "id": "giu-toc-giua-lan",
    "text": "Đúng làn của em thì cứ đi giữa làn, giữ tốc độ – xe tải phải tránh em.",
    "explain": "Em đúng làn nhưng xe tải dài không thể ôm cua gọn – thân xe quét sang làn em. Giữ tốc độ giữa làn là đâm thẳng vào thân xe tải."
   },
   {
    "id": "chi-sat-phai",
    "text": "Đi sát mép phải nhưng vẫn giữ tốc độ cho nhanh qua cua.",
    "explain": "Sát phải là đúng, nhưng không giảm tốc thì em gặp xe tải đúng chỗ thân xe lấn ra nhiều nhất – suýt quẹt vào thùng xe."
   }
  ]
 }
]$seed$::jsonb) x
on conflict (id) do nothing;

commit;
