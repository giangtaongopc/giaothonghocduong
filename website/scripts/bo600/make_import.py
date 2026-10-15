# Tạo tệp nhập kho đề thi đấu từ bộ 600 câu (Excel đã lọc của Cục CSGT) – chạy:
#   python -I -X utf8 scripts/bo600/make_import.py "../Doc/Bộ đề/600-cau-loc-cho-hoc-sinh.xlsx" "../Doc/Bộ đề/nhap-kho-bo-600.xlsx"
# Lấy tầng 1–3 (bỏ nhóm "Bỏ"), bỏ câu có đáp án > 300 ký tự; Phần 1 = chương V, Phần 2 = chương VI, Phần 4 = còn lại.
# Câu nhiều hình dùng hình ghép c###_ghep.png (merge_images.py). Cần openpyxl.
import sys, re, math, collections, openpyxl
src, out = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
rows = list(wb["600 cau"].iter_rows(values_only=True)); H = rows[0]; I = {h: i for i, h in enumerate(H)}
TOPICS = [("Vượt xe, chuyển làn, chuyển hướng", "vuot-xe"), ("Tốc độ & khoảng cách", "toc-do"), ("Nhường đường, giao nhau", "nhuong-duong"),
          ("Dừng, đỗ xe", "dung-do-xe"), ("Phòng cháy, cứu hộ", "pccc"), ("Rượu bia, chất kích thích", "ruou-bia"), ("Biển báo", "bien-bao"),
          ("Sa hình", "sa-hinh"), ("Xe ưu tiên", "xe-uu-tien"), ("Đường sắt", "duong-sat"), ("Văn hóa giao thông", "van-hoa-gt"), ("Mũ bảo hiểm", "mu-bao-hiem")]
HEAD = ["Mã câu", "Phần", "Dạng câu", "Đề", "Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D", "Đáp án đúng", "Giải thích", "Hình / video",
        "Đọc đề", "Trả lời", "Độ khó", "Nhãn", "Loại căn cứ", "Văn bản", "Câu số (bộ 600)", "Cơ quan ban hành", "Ngày đối chiếu", "Người đối chiếu", "Trạng thái"]
o = openpyxl.Workbook(); ws = o.active; ws.title = "Câu hỏi"; ws.append(HEAD)
stat = collections.Counter(); skipped = []
for r in rows[1:]:
    if r[0] is None: continue
    n = int(r[0]); tier = str(r[I["Tầng gợi ý"]])
    if tier not in ("1", "2", "3"): stat["bỏ (ô tô, xe tải, kinh doanh vận tải, cấu tạo)"] += 1; continue
    opts = [str(r[I[f"Đáp án {k}"]]).strip() for k in range(1, 5) if r[I[f"Đáp án {k}"]] not in (None, "")]
    if max(len(x) for x in opts) > 300: skipped.append(n); continue
    ch = str(r[I["Chương"]]).split(".")[0].strip()
    part, kind = (1, "biển đầy đủ") if ch == "V" else (2, "tình huống") if ch == "VI" else (4, "hình an toàn")
    prompt = re.sub(r"(\s\d)+\s*$", "", " ".join(str(r[I["Câu hỏi"]]).split()))  # câu 362: nhãn "1 2" dưới hình dính vào đề
    img = str(r[I["File hình"]] or "")
    if "," in img: img = f"c{n:03d}_ghep.png"  # nhiều hình → hình ghép (merge362.py)
    correct = int(r[I["Đáp án đúng"]]); right = opts[correct - 1].rstrip(" .")
    topic = str(r[I["Chủ đề"]] or "")
    tags = ["bo-600", f"tang-{tier}"] + [slug for name, slug in TOPICS if name in topic]
    if r[I["Tình huống với xe lớn"]]: tags.append("xe-lon")
    total = sum(len(x) for x in opts)
    read = 5 if part == 1 else 8 if part == 2 else min(12, max(5, math.ceil(len(prompt) / 20)))
    answer = 30 if part == 1 else 40 if part == 2 else (30 if total < 200 else 45)
    ws.append([f"B600-{n:03d}", part, kind, prompt] + (opts + ["", "", "", ""])[:4] + ["ABCD"[correct - 1],
              f"Đáp án đúng: {right}. (Câu {n} – Bộ 600 câu hỏi sát hạch, Cục CSGT 2025)", img,
              read, answer, int(tier), ", ".join(tags), "khuyến cáo", "Bộ 600 câu hỏi sát hạch (Cục CSGT, 2025)", n,
              "Cục Cảnh sát giao thông – Bộ Công an", "15/10/2026", "Quản trị – nhập nguyên văn bộ 600 câu (không duyệt lại)", "chờ duyệt"])
    stat[f"Phần {part} – tầng {tier}"] += 1
o.save(out)
for k in sorted(stat): print(k, stat[k])
print("tổng nhập", sum(v for k, v in stat.items() if k.startswith("Phần")), "| bỏ vì đáp án quá dài:", skipped)
