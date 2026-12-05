#!/usr/bin/env node
/**
 * Tối ưu mô hình xe tải từ Sketchfab cho web (GameStudio V2 – /game-3d-lab, tab "Mô hình xe").
 *
 *   node scripts/gs2/optimize-vehicle.mjs <id> <bản-4K.glb> <bản-1K.glb> [--tris <ngân-sách-tam-giác>]
 *
 * Ra 2 bậc trong public/gs2/vehicles/<id>/:
 *   <id>-low.glb  – MÁY YẾU: từ bản texture 1K, ảnh WebP ≤ 1024 px
 *   <id>-high.glb – MÁY MẠNH: từ bản texture 4K, ảnh WebP ≤ 2048 px (4K nguyên bản quá nặng cho web)
 * Cả hai: dedup + prune + weld + flatten/join (gộp lưới cùng vật liệu), giảm lưới (simplify) nếu vượt ngân sách tam giác, nén lưới meshopt (drei useGLTF tự giải;
 * KHÔNG dùng Draco – bộ giải Draco của drei tải từ gstatic, CSP của web chặn).
 * Công cụ: @gltf-transform/cli 4.5.1 (MIT) qua npx. Không đổi giấy phép / tác giả: thông tin nằm ở src/gamestudioV2/lab/vehicleModels.ts.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const [id, hi, lo, ...rest] = process.argv.slice(2);
if (!id || !hi || !lo) {
  console.error("Cách dùng: node scripts/gs2/optimize-vehicle.mjs <id> <bản-4K.glb> <bản-1K.glb> [--tris N]");
  process.exit(1);
}
const trisIdx = rest.indexOf("--tris");
const budget = trisIdx >= 0 ? Number(rest[trisIdx + 1]) : 60000;
const OUT = resolve("public/gs2/vehicles", id);
mkdirSync(OUT, { recursive: true });
const tmp = join(tmpdir(), `gs2-veh-${id}-${Date.now()}`);
mkdirSync(tmp, { recursive: true });

const gt = (...args) => execFileSync("npx", ["-y", "@gltf-transform/cli@4.5.1", ...args], { stdio: ["ignore", "pipe", "inherit"], shell: true }).toString();

/** Đếm tam giác từ phần JSON của GLB (accessor chỉ số / 3). */
function triangles(file) {
  const buf = readFileSync(file);
  const json = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString("utf8"));
  let tri = 0;
  for (const m of json.meshes ?? []) for (const p of m.primitives) tri += json.accessors[p.indices ?? p.attributes.POSITION].count / 3;
  return Math.round(tri);
}

function tier(src, out, size) {
  const a = join(tmp, "a.glb");
  const b = join(tmp, "b.glb");
  gt("dedup", `"${src}"`, `"${a}"`);
  gt("prune", `"${a}"`, `"${b}"`);
  gt("weld", `"${b}"`, `"${a}"`);
  // gộp lưới cùng vật liệu → ít draw call (mô hình Sketchfab thường tách hàng trăm node)
  gt("flatten", `"${a}"`, `"${b}"`);
  gt("join", `"${b}"`, `"${a}"`);
  let cur = a;
  const tri = triangles(cur);
  if (tri > budget) {
    const ratio = Math.max(0.05, Math.min(1, budget / tri));
    gt("simplify", `"${cur}"`, `"${b}"`, "--ratio", String(ratio.toFixed(3)), "--error", "0.002");
    cur = b;
    console.log(`  giảm lưới: ~${tri.toLocaleString("vi-VN")} → tỉ lệ ${ratio.toFixed(3)}`);
  }
  const c = join(tmp, "c.glb");
  gt("resize", `"${cur}"`, `"${c}"`, "--width", String(size), "--height", String(size));
  const d = join(tmp, "d.glb");
  gt("webp", `"${c}"`, `"${d}"`, "--quality", size > 1024 ? "85" : "80");
  gt("meshopt", `"${d}"`, `"${out}"`, "--level", "medium");
  console.log(`  ${out}: ${(statSync(out).size / 1048576).toFixed(2)} MB, ~${triangles(out).toLocaleString("vi-VN")} tam giác`);
}

console.log(`[${id}] máy yếu (1K):`);
tier(lo, join(OUT, `${id}-low.glb`), 1024);
console.log(`[${id}] máy mạnh (4K → 2048):`);
tier(hi, join(OUT, `${id}-high.glb`), 2048);
rmSync(tmp, { recursive: true, force: true });
