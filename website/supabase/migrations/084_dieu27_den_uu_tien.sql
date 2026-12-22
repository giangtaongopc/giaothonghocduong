-- =====================================================================
-- 084 – MÀU ĐÈN XE ƯU TIÊN THEO LUẬT 118/2025/QH15 (23/12/2026)
-- Từ 01/7/2026, Điều 27 khoản 3 Luật 36/2024/QH15 đã sửa: xe quân sự đi làm nhiệm vụ khẩn cấp dùng đèn nhấp nháy
-- màu XANH VÀ ĐỎ (trước đó xếp chung nhóm đèn đỏ). Tệp này sửa hai chỗ database còn giữ bản cũ:
--   * hàm quick_dieu27 (câu "Sắp xếp xe" của Chơi nhanh);
--   * mục "Xe quân sự" trong nội dung học tập – nếu quản trị đã tự sửa chữ thì giữ nguyên, chỉ thay bản gốc.
-- Chạy SAU 083. Chạy lại nhiều lần được.
-- =====================================================================

begin;

-- Dữ liệu Điều 27 sinh tự động (npm run quick:priority) – ĐỪNG sửa tay giữa hai dòng đánh dấu
-- P27:BEGIN
create or replace function public.quick_dieu27()
returns jsonb language sql immutable set search_path = '' as $f$
  select $p27${"document":"Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15","article":"Điều 27","levels":[{"level":1,"point":"a","text":"Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy"},{"level":2,"point":"b","text":"Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp"},{"level":2,"point":"b","text":"đoàn xe có xe Cảnh sát giao thông dẫn đường"},{"level":3,"point":"c","text":"Xe cứu thương đi làm nhiệm vụ cấp cứu"},{"level":4,"point":"d","text":"Xe hộ đê đi làm nhiệm vụ"},{"level":4,"point":"d","text":"xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật"},{"level":5,"point":"đ","text":"Đoàn xe tang"}],"lights":[{"point":"a","vehicles":"Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe cứu thương đang làm nhiệm vụ cấp cứu","color":"Đèn nhấp nháy màu đỏ"},{"point":"b","vehicles":"Xe của lực lượng công an, quân sự, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường","color":"Đèn nhấp nháy màu xanh và đỏ"},{"point":"c","vehicles":"Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật","color":"Đèn nhấp nháy màu xanh"}],"excerpt2":"2. Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:\na) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;\nb) Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;\nc) Xe cứu thương đi làm nhiệm vụ cấp cứu;\nd) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;\nđ) Đoàn xe tang.","excerpt3":"3. Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:\na) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;\nb) Xe của lực lượng công an, quân sự, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;\nc) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật có đèn nhấp nháy màu xanh."}$p27$::jsonb
$f$;
-- P27:END

with moi as (
  select seed || jsonb_build_object(
    'recognize', jsonb_build_array('Xe màu xanh quân đội; đi làm nhiệm vụ khẩn cấp có đèn nhấp nháy màu xanh và đỏ.'),
    'law', jsonb_build_array('D27_K1', 'D27_K3_B'),
    'light', 'xanh-do') as d
    from public.learn_items where kind = 'vehicle' and id = 'xe-quan-su'
)
update public.learn_items t
   set data = case when t.data is not distinct from t.seed then moi.d else t.data end, seed = moi.d
  from moi
 where t.kind = 'vehicle' and t.id = 'xe-quan-su';

commit;

notify pgrst, 'reload schema';
