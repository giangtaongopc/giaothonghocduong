"""Sinh migration 005 (34 tỉnh/thành theo 6 vùng + xã/phường/đặc khu từ 01/7/2025).

Nguồn: Doc/vietnam-sap-nhap-phuong-xa-moi.xlsx (người dùng cung cấp). Chỉ dùng 2 cột
"Tỉnh/TP mới" và "Phường/Xã mới (từ 1/7/2025)"; bỏ qua cột mã.

Chạy (từ thư mục website):  python scripts/gen_admin_units.py
"""

from __future__ import annotations

import sys
import unicodedata
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "Doc" / "vietnam-sap-nhap-phuong-xa-moi.xlsx"
OUT = ROOT / "website" / "supabase" / "migrations" / "005_provinces_wards.sql"

# Thứ tự vùng và tỉnh đúng như danh sách người dùng gửi (tiêu đề bỏ chữ "Vùng").
REGIONS: list[tuple[str, list[str]]] = [
    ("Trung du và miền núi phía Bắc",
     ["Lạng Sơn", "Cao Bằng", "Thái Nguyên", "Tuyên Quang", "Phú Thọ", "Lào Cai", "Lai Châu", "Điện Biên", "Sơn La"]),
    ("Đồng bằng sông Hồng", ["Hà Nội", "Hải Phòng", "Ninh Bình", "Hưng Yên", "Bắc Ninh", "Quảng Ninh"]),
    ("Bắc Trung Bộ", ["Thanh Hóa", "Nghệ An", "Hà Tĩnh", "Quảng Trị", "Huế"]),
    ("Duyên hải Nam Trung Bộ và Tây Nguyên", ["Đà Nẵng", "Quảng Ngãi", "Gia Lai", "Đắk Lắk", "Khánh Hòa", "Lâm Đồng"]),
    ("Đông Nam Bộ", ["Thành phố Hồ Chí Minh", "Đồng Nai", "Tây Ninh"]),
    ("Đồng bằng sông Cửu Long", ["Cần Thơ", "Vĩnh Long", "Đồng Tháp", "An Giang", "Cà Mau"]),
]
EXPECTED_COUNTS = [9, 6, 5, 6, 3, 5]


def clean(s: object) -> str:
    return unicodedata.normalize("NFC", " ".join(str(s).split()))


def fold(s: str) -> str:
    """Bỏ dấu + tiền tố hành chính để so khớp tên tỉnh (Hòa/Hoà, 'Tỉnh ', 'Thành phố ')."""
    s = clean(s)
    for prefix in ("Thành phố ", "Tỉnh "):
        if s.startswith(prefix):
            s = s[len(prefix):]
    s = unicodedata.normalize("NFD", s).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def sql_str(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def main() -> int:
    assert [len(p) for _, p in REGIONS] == EXPECTED_COUNTS, "Sai số tỉnh theo vùng"
    rows = list(openpyxl.load_workbook(SRC, read_only=True, data_only=True).worksheets[0].iter_rows(values_only=True))
    header, data = rows[0], rows[1:]
    i_prov = header.index("Tỉnh/TP mới")
    i_ward = next(i for i, h in enumerate(header) if str(h).startswith("Phường/Xã mới"))
    i_kind = header.index("Loại đơn vị mới")

    # Tỉnh trong file → id (1..34 theo thứ tự vùng)
    by_fold: dict[str, int] = {}
    provinces: list[tuple[int, str, str, int]] = []
    for r_idx, (region, names) in enumerate(REGIONS, start=1):
        for name in names:
            pid = len(provinces) + 1
            provinces.append((pid, name, region, r_idx))
            by_fold[fold(name)] = pid

    wards: dict[int, list[str]] = {pid: [] for pid, *_ in provinces}
    seen: set[tuple[int, str]] = set()
    unknown: set[str] = set()
    mismatched: list[str] = []
    for r in data:
        if not r[i_prov] or not r[i_ward]:
            continue
        pid = by_fold.get(fold(r[i_prov]))
        if pid is None:
            unknown.add(clean(r[i_prov]))
            continue
        ward = clean(r[i_ward])
        if (pid, ward) in seen:
            continue
        seen.add((pid, ward))
        wards[pid].append(ward)
        kind = clean(r[i_kind] or "")
        if kind and not ward.startswith(kind):
            mismatched.append(f"{ward} ({clean(r[i_prov])}) – cột loại ghi '{kind}'")

    if unknown:
        print("Tỉnh trong file không khớp danh sách 34:", sorted(unknown), file=sys.stderr)
        return 1
    empty = [name for pid, name, *_ in provinces if not wards[pid]]
    if empty:
        print("Tỉnh không có xã/phường nào:", empty, file=sys.stderr)
        return 1

    total = sum(len(w) for w in wards.values())
    lines = [
        "-- =====================================================================",
        "-- 005 – Danh mục 34 tỉnh/thành (6 vùng) + xã/phường/đặc khu từ 01/7/2025.",
        "-- TỰ SINH bởi scripts/gen_admin_units.py – KHÔNG sửa tay (sửa file Excel rồi chạy lại script).",
        "-- Nguồn: Doc/vietnam-sap-nhap-phuong-xa-moi.xlsx (cột Tỉnh/TP mới + Phường/Xã mới).",
        f"-- {len(provinces)} tỉnh/thành, {total} xã/phường/đặc khu.",
        "-- Chạy lại nhiều lần được: chỉ thêm dòng còn thiếu, không đổi id của dòng đã có.",
        "-- =====================================================================",
        "",
        "begin;",
        "",
        "create table if not exists public.provinces (",
        "  id           smallint primary key,          -- 1..34 = thứ tự hiển thị (theo vùng)",
        "  name         text not null unique,",
        "  region       text not null,                 -- tên vùng, không có chữ \"Vùng\"",
        "  region_order smallint not null",
        ");",
        "",
        "create table if not exists public.wards (",
        "  id          integer generated always as identity primary key,",
        "  province_id smallint not null references public.provinces(id),",
        "  name        text not null,",
        "  unique (province_id, name)",
        ");",
        "",
        "-- SECURITY: dữ liệu hành chính công khai – ai cũng đọc được, không ai ghi qua API",
        "alter table public.provinces enable row level security;",
        "alter table public.wards     enable row level security;",
        "revoke all on public.provinces, public.wards from anon, authenticated;",
        "grant select on public.provinces, public.wards to anon, authenticated;",
        "grant select, insert, update, delete on public.provinces, public.wards to service_role;",
        "drop policy if exists provinces_read on public.provinces;",
        "create policy provinces_read on public.provinces for select to anon, authenticated using (true);",
        "drop policy if exists wards_read on public.wards;",
        "create policy wards_read on public.wards for select to anon, authenticated using (true);",
        "",
        "insert into public.provinces (id, name, region, region_order) values",
        ",\n".join(f"  ({pid}, {sql_str(name)}, {sql_str(region)}, {ro})" for pid, name, region, ro in provinces),
        "on conflict (id) do update set name = excluded.name, region = excluded.region, region_order = excluded.region_order;",
        "",
    ]
    for pid, name, *_ in provinces:
        lines.append(f"-- {name}: {len(wards[pid])} xã/phường")
        lines.append("insert into public.wards (province_id, name) values")
        lines.append(",\n".join(f"  ({pid}, {sql_str(w)})" for w in wards[pid]))
        lines.append("on conflict (province_id, name) do nothing;")
        lines.append("")
    lines.append("commit;")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")

    print(f"Đã ghi {OUT.relative_to(ROOT)}: {len(provinces)} tỉnh, {total} xã/phường")
    for m in mismatched:
        print("  Lưu ý – tên và loại đơn vị không khớp:", m)
    return 0


if __name__ == "__main__":
    sys.exit(main())
