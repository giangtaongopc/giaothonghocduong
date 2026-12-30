// Từ điển theo câu (MT-015 · GĐ2): nội dung dài (chuyên đề, trò chơi) dịch bằng cách tra NGUYÊN CÂU tiếng Việt trong từ điển
// của từng khu vực – src/i18n/dict/<ngôn ngữ>/<khu vực>.ts. Không phải đổi cấu trúc dữ liệu nội dung; câu chưa có bản dịch
// (hoặc câu tiếng Việt vừa sửa) tự hiện tiếng Việt. Mỗi từ điển tải riêng khi cần, chỉ với thứ tiếng đang chọn.
//   const tx = useTx("diemMu");  tx("Điểm mù là gì?")  tx("Xem {ten}", { ten })
//   const c = localize(VEHICLE_CONTENT[id], tx)   – dịch mọi chuỗi trong object (bỏ qua id, key, …)
import { useCallback, useEffect, useState } from "react";
import { fill, useLang } from "./index";

export type Dict = Readonly<Record<string, string>>;
export type Tx = (s: string, vars?: Record<string, string | number>) => string;

const FILES = import.meta.glob<{ default: Dict }>("./dict/*/*.ts");
const cache = new Map<string, Dict>();

/** Khu vực đã có từ điển (tên tệp trong src/i18n/dict/en/). */
export type Area =
  | "diemMu"
  | "muBaoHiem"
  | "luat36"
  | "bienBao"
  | "nhanBietXe"
  | "cauTaoXe"
  | "kiemTraXe"
  | "sacPin"
  | "duongDen"
  | "nhuongDuong"
  | "choiNhanh"
  | "xepHang"
  | "chungNhan"
  | "huyHieu"
  | "hoSo"
  | "choi"
  | "gocNhin"
  | "tinhHuong"
  | "saHinh"
  | "laiXe"
  | "thiDau"
  | "kienThuc"
  | "trangPhu"
  | "hoatDong"
  | "seo"
  | "khaoSat"
  | "giaoVien"
  | "thiDauGv"
  | "thoatDiemMu"
  /** Thoát Điểm Mù: nội dung tình huống theo nhóm 1–26, mỗi trang chỉ tải nhóm đang xem. */
  | `tdm${number}`;

export function useTx(area: Area): Tx {
  const lang = useLang();
  const k = `${lang}/${area}`;
  const [, bump] = useState(0);
  useEffect(() => {
    if (lang === "vi" || cache.has(k)) return;
    const load = FILES[`./dict/${k}.ts`];
    if (!load) return;
    let alive = true;
    load()
      .then((m) => {
        cache.set(k, m.default);
        if (alive) bump((n) => n + 1);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [k, lang]);
  const dict = lang === "vi" ? undefined : cache.get(k);
  return useCallback<Tx>((s, vars) => fill(dict?.[s] ?? s, vars), [dict]);
}

/**
 * Tra nhiều khu vực cùng lúc (khu vực đứng trước được ưu tiên). `san` = đã tải xong từ điển (hoặc tiếng Việt / tải lỗi) – dùng khi
 * chữ được vẽ vào cảnh 3D một lần, cần chờ bản dịch rồi mới dựng.
 */
export function useTxs(areas: readonly Area[]): { tx: Tx; san: boolean } {
  const lang = useLang();
  const ds = areas.join(",");
  const [xong, setXong] = useState("");
  const k = `${lang}|${ds}`;
  const du = lang === "vi" || ds.split(",").every((a) => cache.has(`${lang}/${a}`));
  useEffect(() => {
    if (du) return;
    let alive = true;
    void Promise.allSettled(
      ds.split(",").map(async (a) => {
        const khoa = `${lang}/${a}`;
        const load = FILES[`./dict/${khoa}.ts`];
        if (load && !cache.has(khoa)) cache.set(khoa, (await load()).default);
      }),
    ).then(() => alive && setXong(k));
    return () => {
      alive = false;
    };
  }, [k, du, ds, lang]);
  const san = du || xong === k;
  const tx = useCallback<Tx>(
    (s, vars) => {
      if (lang !== "vi" && san)
        for (const a of ds.split(",")) {
          const v = cache.get(`${lang}/${a}`)?.[s];
          if (v !== undefined) return fill(v, vars);
        }
      return fill(s, vars);
    },
    [ds, lang, san],
  );
  return { tx, san };
}

/** Khoá không dịch (mã, vùng, màu, nguồn trích – nguồn giữ nguyên tên văn bản gốc). */
const SKIP = new Set(["id", "key", "zone", "color", "source", "classes", "camera", "to", "href", "slug"]);

/** Dịch mọi chuỗi trong một object / mảng nội dung (giữ nguyên cấu trúc). */
export function localize<T>(v: T, tx: Tx, k = ""): T {
  if (SKIP.has(k)) return v;
  if (typeof v === "string") return tx(v) as T;
  if (Array.isArray(v)) return v.map((x) => localize(x, tx)) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([kk, vv]) => [kk, localize(vv, tx, kk)])) as T;
  return v;
}

/** Số hiệu điều luật "Điều 15", "khoản 4, điểm b" → thứ tiếng đang chọn (Article 15, clause 4, point b). */
export function lawRef(s: string, tx: Tx): string {
  return s
    .replace(/([Đđ])iều (\d+)/g, (_, d: string, n: string) => tx(d === "Đ" ? "Điều {n}" : "điều {n}", { n }))
    .replace(/khoản (\d+)/g, (_, n: string) => tx("khoản {n}", { n }))
    .replace(/điểm ([a-zđ])/g, (_, x: string) => tx("điểm {x}", { x }))
    .replace(/đoạn mở đầu/g, () => tx("đoạn mở đầu"));
}
