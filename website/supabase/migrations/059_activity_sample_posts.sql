-- =====================================================================
-- 059 – PHÂN HỆ "HOẠT ĐỘNG": 4 BÀI MẪU ở trạng thái NHÁP (người dùng yêu cầu 09/11/2026) để xem trang /hoat-dong dạng blog.
-- Nội dung chỉ giới thiệu CÁC TRANG CÓ THẬT của website (Hoạt động, Chơi nhanh, Góc nhìn tài xế, Sa hình A1) – không phải tin
-- sự kiện, không trích luật. Ảnh = ảnh minh hoạ Wikimedia đã ghi nguồn (nạp bằng nút "Thêm vào thư viện" ở Thư viện ảnh –
-- tìm theo trang gốc credit_source). Chưa nạp ảnh thì bài vẫn tạo, chỉ thiếu ảnh (thêm sau trong trình soạn).
-- Bài ở trạng thái NHÁP: quản trị mở /admin/hoat-dong → Bài viết, sửa nếu cần rồi bấm Đăng. Chạy lại nhiều lần được
-- (trùng đường dẫn thì bỏ qua). Không ghi điểm, không đụng dữ liệu học sinh.
-- =====================================================================

begin;

do $$
declare
  m_cong  uuid := (select id from public.activity_media where source = 'sample' and status = 'ready'
                   and credit_source = 'https://commons.wikimedia.org/wiki/File:Trung_Vuong_Secondary_School_-_1.jpg' order by created_at limit 1);
  m_dem   uuid := (select id from public.activity_media where source = 'sample' and status = 'ready'
                   and credit_source = 'https://commons.wikimedia.org/wiki/File:Traffic_light_at_Pasteur%E2%80%93Dien_Bien_Phu,_HCMC,_2025.jpg' order by created_at limit 1);
  m_auco  uuid := (select id from public.activity_media where source = 'sample' and status = 'ready'
                   and credit_source = 'https://commons.wikimedia.org/wiki/File:Don%27t_be_fooled_by_the_zebra_crossing,_Au_Co_Road,_T%C3%A2y_H%E1%BB%93_(7067710607).jpg' order by created_at limit 1);
  m_mu    uuid := (select id from public.activity_media where source = 'sample' and status = 'ready'
                   and credit_source = 'https://commons.wikimedia.org/wiki/File:Full-Face_Helmet_9274.jpg' order by created_at limit 1);
  c_tin   uuid := (select id from public.activity_categories where slug = 'tin-hoat-dong');
  c_gv    uuid := (select id from public.activity_categories where slug = 'goc-thay-co');
  r       record;
  v_id    uuid;
  v_blocks jsonb;
begin
  for r in
    select * from (values
      ('gioi-thieu-trang-hoat-dong', 'Giới thiệu trang Hoạt động của Thoát Điểm Mù',
       'Nơi đăng album ảnh, bài viết, video các buổi trải nghiệm và bài học sinh gửi về con đường đến trường.', c_tin, m_cong, array['cong-truong'],
       jsonb_build_array(
         jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text',
           'Trang Hoạt động là nơi thầy cô và ban biên tập đăng lại những gì diễn ra quanh các bài học an toàn giao thông trên website.'))),
         jsonb_build_object('type', 'heading', 'attrs', jsonb_build_object('level', 2), 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Ở đây có gì?'))),
         jsonb_build_object('type', 'bulletList', 'content', jsonb_build_array(
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(
             jsonb_build_object('type', 'text', 'text', 'Bài viết', 'marks', jsonb_build_array(jsonb_build_object('type', 'bold'))),
             jsonb_build_object('type', 'text', 'text', ': tin hoạt động, câu chuyện học sinh, góc thầy cô.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(
             jsonb_build_object('type', 'text', 'text', 'Album ảnh', 'marks', jsonb_build_array(jsonb_build_object('type', 'bold'))),
             jsonb_build_object('type', 'text', 'text', ': ảnh các buổi trải nghiệm, bấm vào ảnh để xem phóng to.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(
             jsonb_build_object('type', 'text', 'text', 'Video', 'marks', jsonb_build_array(jsonb_build_object('type', 'bold'))),
             jsonb_build_object('type', 'text', 'text', ': đoạn thi đấu, mô phỏng.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(
             jsonb_build_object('type', 'text', 'text', 'Học sinh gửi', 'marks', jsonb_build_array(jsonb_build_object('type', 'bold'))),
             jsonb_build_object('type', 'text', 'text', ': điểm nguy hiểm quanh trường do chính các em chụp và kể lại.'))))))),
         jsonb_build_object('type', 'activityImage', 'attrs', jsonb_build_object('mediaId', m_cong, 'caption', 'Cổng trường – nơi cần đi chậm, quan sát kỹ giờ tan học', 'size', 'wide')),
         jsonb_build_object('type', 'heading', 'attrs', jsonb_build_object('level', 2), 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Ảnh có học sinh'))),
         jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text',
           'Ảnh có học sinh nhìn rõ mặt chỉ được đăng khi có đồng ý của phụ huynh và của chính em. Dưới ảnh không ghi họ tên thật. Nếu thấy ảnh có mình hoặc con em mình mà không muốn đăng, hãy gửi yêu cầu gỡ ảnh.'))),
         jsonb_build_object('type', 'activityCta', 'attrs', jsonb_build_object('label', 'Xem cách yêu cầu gỡ ảnh', 'href', '/hoat-dong/yeu-cau-go')))),

      ('choi-nhanh-tren-lop', 'Chơi nhanh trên lớp: cả lớp thi bằng mã 6 số',
       'Thầy cô tạo phòng, học sinh vào bằng mã 6 chữ số, chơi theo đội và xem kết quả trên máy chiếu.', c_gv, m_dem, array['thi-dau'],
       jsonb_build_array(
         jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text',
           'Chơi nhanh giúp cả lớp cùng ôn an toàn giao thông trong vài phút đầu hoặc cuối tiết học.'))),
         jsonb_build_object('type', 'heading', 'attrs', jsonb_build_object('level', 2), 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Các bước'))),
         jsonb_build_object('type', 'orderedList', 'content', jsonb_build_array(
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Thầy cô tạo phòng trên trang Chơi nhanh.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Học sinh mở web trên điện thoại, nhập mã 6 chữ số để vào phòng.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Cả lớp trả lời câu hỏi an toàn giao thông theo đội.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Kết quả chiếu lên máy chiếu để cả lớp cùng xem.'))))))),
         jsonb_build_object('type', 'activityImage', 'attrs', jsonb_build_object('mediaId', m_dem, 'caption', 'Đèn tín hiệu có đồng hồ đếm ngược tại một ngã tư', 'size', 'wide')),
         jsonb_build_object('type', 'activityCta', 'attrs', jsonb_build_object('label', 'Mở Chơi nhanh', 'href', '/choi-nhanh')))),

      ('goc-nhin-tai-xe-xe-lon', 'Góc nhìn tài xế: tự ngồi ghế lái xe lớn để thấy điểm mù',
       'Trong cảnh 3D trên đường đến trường, em ngồi ghế tài xế xe lớn, tự tìm điểm mù và chọn chỗ dừng an toàn.', c_tin, m_auco, array['diem-mu'],
       jsonb_build_array(
         jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text',
           'Đứng dưới đường, rất khó hình dung tài xế xe lớn không nhìn thấy những chỗ nào. Phần Góc nhìn tài xế cho em đổi vai: ngồi vào ghế lái trong cảnh 3D để tự thấy.'))),
         jsonb_build_object('type', 'heading', 'attrs', jsonb_build_object('level', 2), 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Em sẽ làm gì?'))),
         jsonb_build_object('type', 'bulletList', 'content', jsonb_build_array(
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Ngồi ghế tài xế xe lớn trên đường đến trường.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Nhận ra những vùng tài xế không nhìn thấy quanh xe.'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Chọn chỗ dừng an toàn và nhận huy hiệu.'))))))),
         jsonb_build_object('type', 'activityImage', 'attrs', jsonb_build_object('mediaId', m_auco, 'caption', 'Vạch đi bộ qua đường trên đường Âu Cơ, Hà Nội', 'size', 'wide')),
         jsonb_build_object('type', 'activityCta', 'attrs', jsonb_build_object('label', 'Vào Góc nhìn tài xế', 'href', '/choi')),
         jsonb_build_object('type', 'activityCta', 'attrs', jsonb_build_object('label', 'Đọc chuyên đề Điểm mù xe lớn', 'href', '/chuyen-de/diem-mu')))),

      ('thi-thu-sa-hinh-a1', 'Thi thử sa hình A1 ngay trên điện thoại',
       'Chạy thử 4 bài sa hình hạng A1 trong mô phỏng 3D, điều khiển bằng điện thoại, bàn phím hoặc tay cầm game, chấm 100 điểm.', c_tin, m_mu, array['mu-bao-hiem'],
       jsonb_build_array(
         jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text',
           'Phần Sa hình A1 mô phỏng bài thi thực hành trong cảnh 3D để em làm quen trước.'))),
         jsonb_build_object('type', 'heading', 'attrs', jsonb_build_object('level', 2), 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', '4 bài'))),
         jsonb_build_object('type', 'bulletList', 'content', jsonb_build_array(
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Hình số 8'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Đường thẳng'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Vạch cản'))))),
           jsonb_build_object('type', 'listItem', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', 'Đường gồ ghề'))))))),
         jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text',
           'Điều khiển bằng điện thoại, bàn phím hoặc tay cầm game. Máy chấm theo thang 100 điểm.'))),
         jsonb_build_object('type', 'activityImage', 'attrs', jsonb_build_object('mediaId', m_mu, 'caption', 'Mũ bảo hiểm che cả đầu, tai và hàm', 'size', 'small')),
         jsonb_build_object('type', 'activityCta', 'attrs', jsonb_build_object('label', 'Thi thử sa hình A1', 'href', '/sa-hinh-a1'))))
    ) as t(slug, title, summary, cat, cover, tags, blocks)
  loop
    if exists (select 1 from public.activity_posts p where p.slug = r.slug) then continue; end if;
    -- bỏ khối ảnh nếu chưa nạp ảnh mẫu (mediaId rỗng)
    select coalesce(jsonb_agg(b), '[]'::jsonb) into v_blocks from jsonb_array_elements(r.blocks) b
    where not (b ->> 'type' = 'activityImage' and (b -> 'attrs' ->> 'mediaId') is null);
    if public.activity_doc_check(v_blocks) is not null then raise exception 'bài mẫu % không hợp lệ: %', r.slug, public.activity_doc_check(v_blocks); end if;
    insert into public.activity_posts (slug, title, summary, blocks, category_id, cover_id, thumb_id, comment_mode, status, reading_min)
    values (r.slug, r.title, r.summary, v_blocks, r.cat, r.cover, r.cover, 'preset', 'draft', public.activity_doc_minutes(v_blocks))
    returning id into v_id;
    insert into public.activity_post_media (post_id, media_id) select v_id, x from unnest(public.activity_doc_media(v_blocks)) x on conflict do nothing;
    insert into public.activity_content_tags (content_type, content_id, tag) select 'post', v_id, t from unnest(r.tags) t on conflict do nothing;
    insert into public.admin_actions (actor_id, action, target_id, detail) values (null, 'activity.post.sample', v_id, jsonb_build_object('slug', r.slug));
  end loop;
end $$;

commit;
