#!/usr/bin/env python3
"""Quét nhanh các lỗi bảo mật phổ biến trong dự án edu-game-web.

Cách dùng:  python security_scan.py <thư-mục-dự-án>
Mã thoát 1 nếu có phát hiện mức HIGH.
Đây là công cụ hỗ trợ, không thay thế việc rà soát thủ công theo references/security.md.
"""
import os
import re
import sys

SKIP_DIRS = {"node_modules", ".git", "dist", "build", ".next", ".vercel", ".turbo", "coverage"}
CODE_EXT = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".vue", ".html"}

# (mức, regex, thông điệp, bỏ qua trong Edge Function?)
RULES = [
    ("HIGH", re.compile(r"service_role|SERVICE_ROLE", re.I),
     "Nhắc tới service_role trong code frontend – key này chỉ được nằm trong Edge Function", True),
    ("HIGH", re.compile(r"eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}"),
     "Có chuỗi giống JWT/API key viết cứng trong code", False),
    ("HIGH", re.compile(r"sb_secret_[A-Za-z0-9]+"),
     "Có secret key Supabase viết cứng", False),
    ("HIGH", re.compile(r"\.from\(\s*['\"](attempts|certificates|game_sessions)['\"]\s*\)\s*\.(insert|update|upsert|delete)"),
     "Client ghi trực tiếp vào bảng điểm/chứng nhận – phải đi qua Edge Function hoặc hàm security definer", True),
    ("HIGH", re.compile(r"role\s*:\s*['\"](teacher|admin)['\"]"),
     "Client gửi role teacher/admin – role chỉ được cấp phía server", True),
    ("HIGH", re.compile(r"VITE_[A-Z_]*(SECRET|SERVICE|PRIVATE)"),
     "Biến VITE_* chứa secret sẽ bị đóng gói ra trình duyệt", False),
    ("MEDIUM", re.compile(r"dangerouslySetInnerHTML"),
     "dangerouslySetInnerHTML – nguy cơ XSS nếu dữ liệu không phải nội dung tĩnh đã kiểm soát", False),
    ("MEDIUM", re.compile(r"\.innerHTML\s*="),
     "Gán innerHTML – nguy cơ XSS", False),
    ("MEDIUM", re.compile(r"\beval\s*\(|new Function\s*\("),
     "eval/new Function – tránh dùng", False),
    ("MEDIUM", re.compile(r"localStorage\.setItem\([^)]*(token|password|secret)", re.I),
     "Lưu token/mật khẩu vào localStorage thủ công", False),
    ("LOW", re.compile(r"http://(?!localhost|127\.0\.0\.1)"),
     "URL http:// không mã hóa", False),
    ("LOW", re.compile(r"console\.(log|info|warn|error)\([^)]*(access_token|password|email)", re.I),
     "Log dữ liệu nhạy cảm", False),
]

findings = []


def add(level, path, line, msg):
    findings.append((level, path, line, msg))


def is_backend(rel):
    p = rel.replace("\\", "/")
    # SECURITY (bản của dự án Thoát Điểm Mù): supabase/tests/ là bộ test quyền chạy trên PGlite trong Node – không
    # nằm trong src/, không file nào của website import, không vào bản build (đã kiểm tra dist/). Ở đó "service_role"
    # là TÊN ROLE Postgres dùng để giả lập Edge Function, và "role: 'teacher'" là dữ liệu thử – không phải frontend.
    # Mọi luật khác (JWT / secret viết cứng, VITE_*SECRET…) vẫn quét các file này.
    return (p.startswith("supabase/functions/") or "/supabase/functions/" in p
            or p.startswith("supabase/tests/") or "/supabase/tests/" in p)


def walk(root):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fn in filenames:
            yield dirpath, fn


def scan_code(root):
    for dirpath, fn in walk(root):
        if os.path.splitext(fn)[1] not in CODE_EXT:
            continue
        full = os.path.join(dirpath, fn)
        rel = os.path.relpath(full, root)
        backend = is_backend(rel)
        try:
            with open(full, encoding="utf-8", errors="ignore") as f:
                lines = f.readlines()
        except OSError:
            continue
        for i, line in enumerate(lines, 1):
            for level, rx, msg, skip_backend in RULES:
                if backend and skip_backend:
                    continue
                if rx.search(line):
                    add(level, rel, i, msg)


def scan_env(root):
    gi_path = os.path.join(root, ".gitignore")
    if not os.path.exists(gi_path):
        add("MEDIUM", ".gitignore", 0, "Không có .gitignore")
        ignored = ""
    else:
        ignored = open(gi_path, encoding="utf-8", errors="ignore").read()
    for fn in os.listdir(root):
        if fn.startswith(".env") and fn != ".env.example":
            if ".env" not in ignored:
                add("HIGH", fn, 0, "File .env tồn tại nhưng .gitignore chưa loại trừ .env*")
            content = open(os.path.join(root, fn), encoding="utf-8", errors="ignore").read()
            if re.search(r"^VITE_[A-Z_]*(SERVICE|SECRET|PRIVATE)", content, re.M):
                add("HIGH", fn, 0, "Secret đặt trong biến VITE_* sẽ lộ ra frontend")


def scan_migrations(root):
    sql = ""
    found = False
    for dirpath, fn in walk(root):
        if fn.endswith(".sql") and dirpath.replace("\\", "/").rstrip("/").endswith("migrations"):
            found = True
            sql += open(os.path.join(dirpath, fn), encoding="utf-8", errors="ignore").read() + "\n"
    if not found:
        return
    low = sql.lower()
    tables = set(re.findall(
        r"create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?\"?([a-z_][a-z0-9_]*)\"?", low))
    for t in sorted(tables):
        if not re.search(rf"alter\s+table\s+(?:public\.)?\"?{t}\"?\s+enable\s+row\s+level\s+security", low):
            add("HIGH", "migrations", 0, f"Bảng '{t}' chưa bật RLS")
    for m in re.finditer(r"create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?([a-z_0-9]+)(.*?)\$\$", low, re.S):
        name, header = m.group(1), m.group(2)
        if "security definer" in header and "search_path" not in header:
            add("HIGH", "migrations", 0, f"Hàm security definer '{name}' thiếu 'set search_path'")
    if re.search(r"using\s*\(\s*true\s*\)", low):
        add("LOW", "migrations", 0,
            "Có policy using (true) – kiểm tra đó thật sự là dữ liệu công khai (vd. tên trường, màn chơi)")
    if re.search(r"create\s+(or\s+replace\s+)?view", low) and "security_invoker" not in low:
        add("MEDIUM", "migrations", 0, "Có VIEW không đặt security_invoker – view có thể vượt RLS")


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    if not os.path.isdir(root):
        print(f"Không tìm thấy thư mục: {root}")
        sys.exit(2)
    scan_code(root)
    scan_env(root)
    scan_migrations(root)

    order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    findings.sort(key=lambda x: (order[x[0]], x[1], x[2]))
    if not findings:
        print("✅ Không phát hiện vấn đề theo các luật tự động. "
              "Vẫn cần rà theo checklist trong references/security.md.")
        return
    counts = {k: sum(1 for f in findings if f[0] == k) for k in order}
    print(f"Kết quả: HIGH={counts['HIGH']}  MEDIUM={counts['MEDIUM']}  LOW={counts['LOW']}\n")
    for level, path, line, msg in findings:
        loc = f"{path}:{line}" if line else path
        print(f"[{level:6}] {loc}\n         {msg}")
    sys.exit(1 if counts["HIGH"] else 0)


if __name__ == "__main__":
    main()
