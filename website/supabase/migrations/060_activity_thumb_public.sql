-- =====================================================================
-- 060 – PHÂN HỆ "HOẠT ĐỘNG": sửa lỗi ẢNH ĐẠI DIỆN không hiện ở trang công khai (người dùng báo 09/11/2026: thẻ bài ở
-- /hoat-dong trống ảnh). activity_media_public (055) chỉ tính ảnh bìa + ảnh chia sẻ của bài đã đăng, quên thumb_id (cột ảnh
-- đại diện thêm ở 056) → ảnh đại diện bị coi là "chưa được phép hiện". Thêm thumb_id vào điều kiện.
-- Kèm: 4 bài mẫu của 059 chưa có ảnh (059 chạy lúc thư viện chưa có ảnh mẫu) → gắn ảnh minh hoạ (đã ghi nguồn) làm ảnh bìa
-- + ảnh đại diện, CHỈ khi bài chưa có ảnh và ảnh mẫu đã nạp ("Thêm vào thư viện"). Chạy lại nhiều lần được.
-- =====================================================================

begin;

create or replace function public.activity_media_public(p_id uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.activity_media m
    where m.id = p_id and m.status = 'ready'
      and (not m.has_people or (m.consent_id is not null and public.activity_consent_valid(m.consent_id)))
      and (
        m.source = 'sample'
        or exists (select 1 from public.activity_album_items i join public.activity_albums a on a.id = i.album_id
                   where i.media_id = m.id and a.status = 'published')
        or exists (select 1 from public.activity_albums a where a.cover_id = m.id and a.status = 'published')
        or exists (select 1 from public.activity_post_media pm join public.activity_posts p on p.id = pm.post_id
                   where pm.media_id = m.id and p.status = 'published')
        or exists (select 1 from public.activity_posts p
                   where (p.cover_id = m.id or p.thumb_id = m.id or p.share_image_id = m.id) and p.status = 'published')
        or exists (select 1 from public.activity_banners b
                   where (b.image_desktop_id = m.id or b.image_mobile_id = m.id) and b.status = 'published')
        or exists (select 1 from public.activity_submission_media sm join public.activity_submissions s on s.id = sm.submission_id
                   where sm.media_id = m.id and s.status = 'published')
      ));
$$;

-- 4 bài mẫu (059): gắn ảnh minh hoạ nếu bài chưa có ảnh bìa / ảnh đại diện
update public.activity_posts p set cover_id = coalesce(p.cover_id, x.mid), thumb_id = coalesce(p.thumb_id, x.mid)
from (
  select s.slug, (select m.id from public.activity_media m where m.source = 'sample' and m.status = 'ready' and m.credit_source = s.src
                  order by m.created_at limit 1) mid
  from (values
    ('gioi-thieu-trang-hoat-dong', 'https://commons.wikimedia.org/wiki/File:Trung_Vuong_Secondary_School_-_1.jpg'),
    ('choi-nhanh-tren-lop', 'https://commons.wikimedia.org/wiki/File:Traffic_light_at_Pasteur%E2%80%93Dien_Bien_Phu,_HCMC,_2025.jpg'),
    ('goc-nhin-tai-xe-xe-lon', 'https://commons.wikimedia.org/wiki/File:Don%27t_be_fooled_by_the_zebra_crossing,_Au_Co_Road,_T%C3%A2y_H%E1%BB%93_(7067710607).jpg'),
    ('thi-thu-sa-hinh-a1', 'https://commons.wikimedia.org/wiki/File:Full-Face_Helmet_9274.jpg')
  ) s(slug, src)
) x
where p.slug = x.slug and x.mid is not null and (p.cover_id is null or p.thumb_id is null);

commit;
