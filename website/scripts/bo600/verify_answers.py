# Đối chiếu ĐỘC LẬP đáp án trong Excel với phần gạch chân của PDF gốc (cần pymupdf).
#   python -I -X utf8 scripts/bo600/verify_answers.py <thư mục chứa pymupdf hoặc .> "../Doc/Bộ đề/600-cau-hoi-sat-hach.pdf" "../Doc/Bộ đề/600-cau-loc-cho-hoc-sinh.xlsx"
# Kết quả 15/10/2026: 469 câu tự khớp; 7 câu (93, 302, 506, 507, 509, 598, 599) không tự đọc được gạch chân – đã xem trực tiếp trang PDF, đều khớp.
import sys, re, json
sys.path.insert(0, sys.argv[1])
import pymupdf, openpyxl
doc = pymupdf.open(sys.argv[2])
found = {}  # câu -> set(số đáp án gạch chân)
cur = None
for pno in range(len(doc)):
    page = doc[pno]
    # đoạn kẻ ngang mảnh (gạch chân)
    hlines = []
    for d in page.get_drawings():
        for it in d["items"]:
            if it[0] == "l":
                p1, p2 = it[1], it[2]
                if abs(p1.y - p2.y) < 1.5 and abs(p2.x - p1.x) > 5: hlines.append((min(p1.x, p2.x), max(p1.x, p2.x), p1.y))
            elif it[0] == "re":
                r = it[1]
                if r.height < 2.5 and r.width > 5: hlines.append((r.x0, r.x1, (r.y0 + r.y1) / 2))
    lines = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                t = s["text"]
                if t.strip(): lines.append((s["bbox"], t))
    lines.sort(key=lambda x: (round(x[0][1]), x[0][0]))
    for (x0, y0, x1, y1), t in lines:
        m = re.match(r"\s*Câu\s+(\d{1,3})\s*\.", t)
        if m: cur = int(m.group(1)); found.setdefault(cur, set()); continue
        m = re.match(r"\s*([1-4])\s*\.", t)
        if m and cur:
            under = any(hx0 <= x0 + 6 and hx1 >= x0 + 8 and 0 <= hy - y1 + 3 <= 6 for hx0, hx1, hy in hlines)
            if under: found[cur].add(int(m.group(1)))
wb = openpyxl.load_workbook(sys.argv[3], read_only=True, data_only=True)
rows = list(wb["600 cau"].iter_rows(values_only=True)); H = rows[0]; I = {h: i for i, h in enumerate(H)}
ok = bad = unk = 0; out = []
for r in rows[1:]:
    if r[0] is None or str(r[I["Tầng gợi ý"]]) not in ("1", "2", "3"): continue
    q = int(r[0]); want = r[I["Đáp án đúng"]]; got = found.get(q, set())
    if got == {want}: ok += 1
    elif not got: unk += 1; out.append((q, "không thấy gạch chân", want))
    else: bad += 1; out.append((q, sorted(got), want))
print("khớp", ok, "lệch", bad, "không đọc được", unk)
for x in out[:40]: print("  ", x)
