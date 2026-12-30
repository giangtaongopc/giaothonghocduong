// Hình 2D nhìn từ trên xuống của một tình huống phát lại (SVG). Toạ độ thế giới (x đông, y bắc) → SVG (x, −y).
import type { Tx } from "@/i18n/tx";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  dangLui,
  denKhanCap,
  diCungTaiXe,
  ghiNhan,
  dangPhanh,
  gonDinh,
  hienVat,
  hienXe,
  chanNgang,
  laNguoiDiBo,
  phaDen,
  pointInPoly,
  poseOf,
  quyDaoConLai,
  thoiDiemVaCham,
  trangBiConLoi,
} from "@/diemMu/scene/engine";
import { MAU_CHE, LOP_HIEN_DU, MAU_MU, MAU_QUET, hinhThang, tamNhinVe, type LopHien, type Khoang } from "@/diemMu/scene/tamNhin";
import { hienCotA, mucNghieng, R_DAU, tiaCotA } from "@/diemMu/scene/cotA";
import { khung2D } from "@/diemMu/scene/khung2d";
import { laHam, lechTim } from "@/diemMu/scene/ham";
import { denXe } from "@/diemMu/scene/moiTruong";
import type { Pt, Scene, SceneActor, VariantId, Vocab } from "@/diemMu/scene/types";
import { drawSign } from "@/signs/draw";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { anhBienCaoToc, laBienCaoToc } from "./CaoToc";

/** Mặt biển QCVN 41 (vẽ bằng draw.ts như trang biển báo) → ảnh nhỏ cho bản 2D; nhớ sẵn theo mã. */
const anhBienDaVe = new Map<string, string>();
function anhBien(code: SignCode): string {
  let u = anhBienDaVe.get(code);
  if (u === undefined) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) drawSign(ctx, code, 128);
    u = ctx ? c.toDataURL() : "";
    anhBienDaVe.set(code, u);
  }
  return u;
}

const MAU_QD: Record<SceneActor["role"], string> = { player: "#2563EB", hazard: "#F08C00", traffic: "#6B7280", obstacle: "#6B7280" };

const MAU_VACH: Record<string, string> = { yellow: "#F2C200", white: "#FFFFFF", red: "#E5383B" };
const pts = (p: Pt[]) => p.map(([x, y]) => `${x},${-y}`).join(" ");

export function Scene2D({
  scene,
  vocab,
  variant,
  t,
  hien = LOP_HIEN_DU,
  phu = false,
  tx,
}: {
  scene: Scene;
  vocab: Vocab;
  variant: VariantId;
  t: number;
  /** lớp vùng đang hiện (nút trong chú giải) */
  hien?: LopHien;
  /** thanh thời gian + nút nằm đè lên hình (điện thoại, toàn màn hình) → chừa mép để xe không bị che */
  phu?: boolean;
  tx: Tx;
}) {
  const goc = useRef<SVGSVGElement>(null);
  const [co, setCo] = useState({ w: 800, h: 450 });
  useLayoutEffect(() => {
    const el = goc.current;
    if (!el) return;
    const do_ = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setCo((c) => (c.w === r.width && c.h === r.height ? c : { w: r.width, h: r.height }));
    };
    do_();
    const ro = new ResizeObserver(do_);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ground = useMemo(() => scene.ground.map((g) => ({ ...g, poly: gonDinh(g.poly) })), [scene]);
  const view = khung2D(scene, vocab, variant, t, co.w / co.h, phu ? { tren: 0.06, duoi: Math.min(0.35, 92 / co.h) } : { tren: 0, duoi: 0 });
  // 1 điểm ảnh = bao nhiêu mét: chữ, biển, đèn phóng lên khi khung nhỏ (điện thoại) để vẫn đọc được
  const px = view.w / co.w;
  const chu = Math.max(1.1, 12 * px);
  const phong = Math.max(1, 9 * px);
  // tầm nhìn thật (MT-045 GĐ2): vùng mù của từng người quan sát (đỏ – chồng nhau thì đậm hơn) + bóng che (tím) chỉ trên mặt đi được
  const { kq, tt, quet, trongQuet } = tamNhinVe(scene, vocab, variant, t);
  const duong = (m: Map<number, Khoang>) => {
    let d = "";
    const f = (v: number) => v.toFixed(2);
    hinhThang(kq.y0, m, (a0, b0, ya, a1, b1, yb) => (d += `M${f(a0)} ${f(-ya)}L${f(b0)} ${f(-ya)}L${f(b1)} ${f(-yb)}L${f(a1)} ${f(-yb)}Z`));
    return d;
  };
  const tc = thoiDiemVaCham(scene.variants[variant]);
  const vaCham = tc !== null && t >= tc ? scene.variants[variant].events.find((e) => e.type === "collision") : undefined;

  return (
    <svg
      ref={goc}
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={tx("Hình nhìn từ trên: {ten}", { ten: scene.title })}
      className="h-full w-full bg-[#A8C98A]"
    >
      {ground.map((g, i) => (
        <polygon key={i} points={pts(g.poly)} fill={vocab.ground[g.kind] ?? "#999"} />
      ))}
      {scene.markings.map((m, i) => (
        <polyline
          key={i}
          points={pts(gonDinh(m.pts))}
          fill="none"
          stroke={MAU_VACH[m.color] ?? "#fff"}
          strokeWidth={m.style === "stop" || m.style === "zebra" ? Math.max(m.w, 0.5) : m.w}
          strokeDasharray={m.style === "dashed" ? "3 6" : m.style === "zebra" && m.w > 1 ? "0.5 0.5" : undefined}
        />
      ))}
      {scene.objects.map((o, i) => {
        // trụ cầu nằm dưới mặt cầu: nhìn từ trên xuống không thấy
        if (o.kind === "pillar" && scene.terrain && scene.ground.some((g) => g.doc && pointInPoly([o.x, o.y], g.poly))) return null;
        if (o.kieu === "khoi_che" || o.kieu === "tran_tang_ham" || o.kieu === "nui_xa" || !hienVat(o, variant, t)) return null;
        const d = vocab.objects[o.kind];
        const mau =
          o.kieu === "vach_nui" ? "#8F7E69" : o.kind === "bus_shelter" ? "#5B9BD5" : o.kieu === "mo_cau" ? "#E03131" : (o.mau ?? d?.color ?? "#adb5bd");
        if (laHam(o)) {
          // hầm: lòng đường tối, hai vách, dãy đèn trần, viền cửa hầm
          const tim = o.poly!;
          const [a, b] = [lechTim(tim, o.w / 2), lechTim(tim, -o.w / 2)];
          return (
            <g key={i} fill="none">
              <polygon points={pts([...a, ...[...b].reverse()])} fill="#0B1118" opacity={0.36} />
              {[1, -1].map((k) => (
                <polyline key={k} points={pts(lechTim(tim, k * (o.w / 2 + 0.4)))} stroke="#59626B" strokeWidth={0.8} />
              ))}
              {[1.75, -1.75].map((k) => (
                <polyline key={k} points={pts(lechTim(tim, k))} stroke="#FFF1B8" strokeWidth={0.3} strokeDasharray="2.4 3.6" opacity={0.5} />
              ))}
              {o.cua?.map((c) => {
                const j = c === "dau" ? 0 : tim.length - 1;
                return (
                  <line key={c} x1={a[j][0]} y1={-a[j][1] - 0.8} x2={b[j][0]} y2={-b[j][1] + 0.8} stroke="#F8F9FA" strokeWidth={0.7} strokeDasharray="1 0.6" />
                );
              })}
            </g>
          );
        }
        if (o.kieu === "cau_bo")
          return <rect key={i} x={o.x - o.l / 2} y={-o.y - o.w / 2} width={o.l} height={o.w} fill="none" stroke="#D9480F" strokeWidth={0.7} />;
        if (o.kieu === "kien_hang")
          return <rect key={i} x={o.x - o.l / 2} y={-o.y - o.w / 2} width={o.l} height={o.w} fill="#C99A64" stroke="#7A5230" strokeWidth={0.12} />;
        if (o.kieu === "cong_nha_may")
          return (
            <g key={i} fill="#1C7ED6">
              {[-1, 1].map((k) => (
                <rect key={k} x={o.x + k * (o.l / 2 + 0.35) - 0.4} y={-o.y - 0.4} width={0.8} height={0.8} />
              ))}
            </g>
          );
        if (o.kieu === "vach_tang_ham")
          return <polyline key={i} points={pts(lechTim(o.poly!, -0.2))} fill="none" stroke="#59626B" strokeWidth={0.4} strokeLinejoin="round" />;
        if (o.kieu === "guong_cau")
          // gương cầu lồi: vành cam, mặt gương quay vào khúc cong
          return (
            <g key={i} transform={`translate(${o.x} ${-o.y}) rotate(${(-o.rot * 180) / Math.PI}) scale(${Math.max(1, phong * 0.8)})`}>
              <path d="M0,-0.7 A0.9,0.9 0 0 1 0,0.7 Z" fill="#DDEBF3" stroke="#F76707" strokeWidth={0.2} />
            </g>
          );
        if (o.kind === "triangle")
          // biển tam giác cảnh báo sau xe hỏng: ký hiệu phóng to cho dễ thấy
          return (
            <g key={i} transform={`translate(${o.x} ${-o.y})`}>
              <polygon points="0,-0.75 0.75,0.55 -0.75,0.55" fill="#fff" stroke="#E5383B" strokeWidth={0.3} strokeLinejoin="round" />
              {o.label && (
                <text y={1.75} fontSize={1} fontWeight={700} textAnchor="middle" fill="#1F2937" stroke="#fff" strokeWidth={0.28} paintOrder="stroke">
                  {o.label}
                </text>
              )}
            </g>
          );
        if (o.kind === "crowd" || o.kind === "moto_row") {
          // đám đông: từng người nhìn từ trên; hàng xe đỗ: từng chiếc xe
          const nguoi = o.kind === "crowd";
          const cot = Math.max(1, Math.round(o.l / (nguoi ? 0.75 : 1)));
          const hang = nguoi ? Math.max(1, Math.round(o.w / 0.8)) : 1;
          return (
            <g key={i} transform={`translate(${o.x} ${-o.y}) rotate(${(-o.rot * 180) / Math.PI})`}>
              {Array.from({ length: cot * hang }, (_, k) => {
                const x = -o.l / 2 + (o.l * (Math.floor(k / hang) + 0.5)) / cot;
                const y = -o.w / 2 + (o.w * ((k % hang) + 0.5)) / hang;
                return nguoi ? (
                  <circle key={k} cx={x} cy={y} r={0.28} fill={k % 3 ? "#5B7DB1" : "#FFFFFF"} stroke="#1F2937" strokeWidth={0.07} />
                ) : (
                  <rect
                    key={k}
                    x={x - 0.28}
                    y={-0.9}
                    width={0.56}
                    height={1.8}
                    rx={0.2}
                    fill={["#C0392B", "#2B3140", "#2E86AB", "#E9ECEF"][k % 4]}
                    stroke="#1F2937"
                    strokeWidth={0.06}
                  />
                );
              })}
            </g>
          );
        }
        if (o.kieu === "rao_day" && o.poly) {
          // cọc tiêu + dây rào đỏ trắng; đoạn bị tông đứt thì bỏ từ lúc tông
          const c = o.nga?.cach === variant && t >= o.nga.t ? o.nga.coc : -9;
          const p = o.poly;
          return (
            <g key={i}>
              {p.slice(1).map((b, k) =>
                k === c || k === c - 1 ? null : (
                  <g key={k} strokeWidth={0.22}>
                    <line x1={p[k][0]} y1={-p[k][1]} x2={b[0]} y2={-b[1]} stroke="#fff" />
                    <line x1={p[k][0]} y1={-p[k][1]} x2={b[0]} y2={-b[1]} stroke="#D7262B" strokeDasharray="0.45 0.3" />
                  </g>
                ),
              )}
              {p.map(([x, y], k) => (
                <circle key={k} cx={k === c ? x + 0.6 : x} cy={-y} r={0.24} fill="#E8501C" stroke="#fff" strokeWidth={0.09} />
              ))}
            </g>
          );
        }
        if (o.shape === "poly" && o.poly) return <polygon key={i} points={pts(o.poly)} fill={mau} stroke="#0003" strokeWidth={0.1} />;
        if (o.shape === "cyl") return <circle key={i} cx={o.x} cy={-o.y} r={Math.max(o.l, o.w) / 2} fill={mau} stroke="#0003" strokeWidth={0.1} />;
        if (o.kieu === "pha")
          // phà: viền mạn, hai lối hành khách màu xanh, chừa trống khoang xe để thấy xe và người
          return (
            <g key={i} transform={`translate(${o.x} ${-o.y}) rotate(${(-o.rot * 180) / Math.PI})`}>
              <rect x={-o.l / 2} y={-o.w / 2} width={o.l} height={o.w} fill="none" stroke="#2F5D8A" strokeWidth={0.3} />
              {[-1, 1].map((b) => (
                <rect key={b} x={-o.l / 2 + 0.5} y={b < 0 ? -o.w / 2 : o.w / 2 - 1.3} width={o.l - 1} height={1.3} fill="#4C8C5B" opacity={0.45} />
              ))}
            </g>
          );
        if (o.kieu === "duong_ray")
          return (
            <g key={i}>
              <line x1={o.x - o.l / 2} x2={o.x + o.l / 2} y1={-o.y} y2={-o.y} stroke="#A79F95" strokeWidth={1.9} strokeDasharray="0.24 0.56" />
              <rect x={o.x - (o.rong ?? 6) / 2} y={-o.y - 1.28} width={o.rong ?? 6} height={2.56} fill="#6B7078" />
              {[-0.5, 0.5].map((k) => (
                <line key={k} x1={o.x - o.l / 2} x2={o.x + o.l / 2} y1={-o.y + k} y2={-o.y + k} stroke="#3B2F27" strokeWidth={0.14} />
              ))}
            </g>
          );
        if (o.kieu === "den_ngang" || o.kieu === "can_chan" || o.kieu === "bien_cheo") return null; // vẽ sau xe, xem bên dưới
        if (o.kieu === "dong_rom") return <circle key={i} cx={o.x} cy={-o.y} r={o.l / 2} fill="#E3C06A" stroke="#0003" strokeWidth={0.1} />;
        if (o.kieu === "hang_cay")
          return (
            <rect key={i} x={o.x - o.l / 2} y={-o.y - o.w / 2} width={o.l} height={o.w} rx={o.w * 0.35} fill="#3E8E41" stroke="#2B6E33" strokeWidth={0.12} />
          );
        if (o.kieu === "bui_ram") return <ellipse key={i} cx={o.x} cy={-o.y} rx={o.l * 0.56} ry={o.w * 0.56} fill="#3E8E41" stroke="#0003" strokeWidth={0.1} />;
        return (
          <rect
            key={i}
            x={-o.l / 2}
            y={-o.w / 2}
            width={o.l}
            height={o.w}
            fill={mau}
            stroke="#0003"
            strokeWidth={0.1}
            transform={`translate(${o.x} ${-o.y}) rotate(${(-o.rot * 180) / Math.PI})`}
          />
        );
      })}
      {scene.moiTruong && <ThoiTiet2D scene={scene} vocab={vocab} variant={variant} t={t} view={view} />}
      {scene.signs.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${-s.y}) scale(${phong}) translate(${-s.x} ${s.y})`}>
          {s.code in QCVN41 && anhBien(s.code as SignCode) ? (
            <image href={anhBien(s.code as SignCode)} x={s.x - 0.8} y={-s.y - 0.8} width={1.6} height={1.6} />
          ) : laBienCaoToc(s.code) ? (
            <image href={anhBienCaoToc(s.code)} x={s.x - 1.1} y={-s.y - 0.7} width={2.2} height={3} />
          ) : (
            <circle cx={s.x} cy={-s.y} r={0.6} fill="#fff" stroke="#E5383B" strokeWidth={0.2} />
          )}
          <text x={s.x} y={-s.y - 0.9} fontSize={1} textAnchor="middle" fill="#111" stroke="#fff" strokeWidth={0.25} paintOrder="stroke">
            {s.code}
          </text>
        </g>
      ))}
      {scene.den?.map((d, i) => {
        // đèn tín hiệu: hộp đèn 3 ô (đỏ – vàng – xanh), ô đang sáng tô màu, các ô khác tối
        const { mau: m, con } = phaDen(d, variant, t);
        return (
          <g key={"den" + i} transform={`translate(${d.x} ${-d.y}) scale(${phong})`}>
            <rect x={-0.5} y={-1.45} width={1} height={2.9} rx={0.3} fill="#1F2933" />
            <circle cy={-0.9} r={0.36} fill={m === "do" ? "#FF3B30" : "#4A1D1D"} />
            <circle cy={0} r={0.36} fill={m === "vang" ? "#FFC107" : "#4A3A12"} />
            <circle cy={0.9} r={0.36} fill={m === "xanh" ? "#22C55E" : "#14361F"} />
            {con > 0 && (
              // bảng đếm giây cạnh hộp đèn
              <g transform="translate(1.45 0)">
                <rect x={-0.8} y={-0.6} width={1.6} height={1.2} rx={0.2} fill="#0B0F14" />
                <text
                  y={0.05}
                  fontSize={0.95}
                  fontWeight={800}
                  fontFamily="ui-monospace, Consolas, monospace"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={m === "do" ? "#FF3B30" : m === "vang" ? "#FFC107" : "#22C55E"}
                >
                  {String(Math.min(con, 99)).padStart(2, "0")}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {hien.che && kq.ban && <path d={duong(kq.ban.che)} fill={MAU_CHE} opacity={0.3} />}
      {kq.lop.map((l) => (
        <g key={"tn" + l.id}>
          {hien.mu && (
            <>
              <path d={duong(l.muThap)} fill={MAU_MU} opacity={0.12} />
              <path d={duong(l.mu)} fill={MAU_MU} opacity={0.32} />
              <path d={duong(l.muNoi)} fill={MAU_MU} opacity={0.4} />
            </>
          )}
        </g>
      ))}
      {hien.quet && quet.map((q) => <path key={"q" + q.id} d={duong(q.dai)} fill={MAU_QUET} opacity={0.5} />)}
      {scene.actors.map((a) => {
        // vệt quỹ đạo CÒN LẠI: rỗng khi xe ra khỏi cảnh / hết đường / đã va chạm → mũi tên mất cùng xe
        const q = quyDaoConLai(scene, variant, a, t);
        if (q.length < 2) return null;
        const [ax, ay] = q[q.length - 2];
        const [bx, by] = q[q.length - 1];
        const g = (Math.atan2(-(by - ay), bx - ax) * 180) / Math.PI;
        return (
          <g key={"qd" + a.id} opacity={0.85}>
            <polyline points={pts(q)} fill="none" stroke={MAU_QD[a.role]} strokeWidth={0.28} strokeDasharray="0.9 0.6" strokeLinecap="round" />
            <polygon points="0.9,0 -0.45,0.65 -0.45,-0.65" fill={MAU_QD[a.role]} transform={`translate(${bx} ${-by}) rotate(${g})`} />
          </g>
        );
      })}
      {scene.actors.map((a) => (
        <Xe2D key={a.id} scene={scene} vocab={vocab} variant={variant} actor={a} t={t} chu={chu} />
      ))}
      {scene.objects.map((o, i) => {
        // đường ngang: cần chắn (mở thì thu ngắn lại), đèn báo hai bóng đỏ nháy, biển chéo
        const { den, nang } = chanNgang(o, variant, t);
        const xoay = `translate(${o.x} ${-o.y}) rotate(${(-o.rot * 180) / Math.PI})`;
        if (o.kieu === "can_chan") {
          const dai = o.l * Math.max(0.12, Math.cos(nang * 1.4));
          return (
            <g key={"dn" + i} transform={xoay}>
              <line x1={0} x2={dai} y1={0} y2={0} stroke="#fff" strokeWidth={0.34} />
              <line x1={0} x2={dai} y1={0} y2={0} stroke="#D7262B" strokeWidth={0.34} strokeDasharray={`${dai / 14} ${dai / 14}`} />
              <rect x={-0.35} y={-0.35} width={0.6} height={0.7} fill="#FFC20E" stroke="#1F2937" strokeWidth={0.08} />
            </g>
          );
        }
        if (o.kieu === "den_ngang")
          return (
            <g key={"dn" + i} transform={`translate(${o.x} ${-o.y}) scale(${phong})`}>
              <rect x={-0.95} y={-0.5} width={1.9} height={1} rx={0.25} fill="#16191F" />
              <circle cx={-0.45} r={0.34} fill={den === 1 ? "#FF3B30" : "#4A1D1D"} />
              <circle cx={0.45} r={0.34} fill={den === 2 ? "#FF3B30" : "#4A1D1D"} />
            </g>
          );
        if (o.kieu === "bien_cheo")
          return (
            <g key={"dn" + i} transform={`translate(${o.x} ${-o.y}) scale(${phong})`} strokeLinecap="square">
              <path d="M-0.6,-0.4 L0.6,0.4 M-0.6,0.4 L0.6,-0.4" stroke="#D62828" strokeWidth={0.34} />
              <path d="M-0.6,-0.4 L0.6,0.4 M-0.6,0.4 L0.6,-0.4" stroke="#fff" strokeWidth={0.16} />
            </g>
          );
        return null;
      })}
      {scene.labels.map((l, i) => (
        <text key={i} x={l.x} y={-l.y} fontSize={Math.max(1.2, 11 * px)} textAnchor="middle" fill="#111" stroke="#fff" strokeWidth={0.3} paintOrder="stroke">
          {l.text}
        </text>
      ))}
      {scene.conflict && (
        <circle cx={scene.conflict.x} cy={-scene.conflict.y} r={1.4} fill="none" stroke="#E5383B" strokeWidth={0.18} strokeDasharray="0.6 0.5" opacity={0.7} />
      )}
      {vaCham && vaCham.x !== undefined && vaCham.y !== undefined && (
        <g>
          <circle cx={vaCham.x} cy={-vaCham.y} r={1.8} fill="#E5383B" opacity={0.55} />
        </g>
      )}
      {tt.ds
        .filter((x) => (x.lyDo === "vung_mu" ? hien.mu : hien.che))
        .map((x) => {
          const p = poseOf(scene, variant, x.actor, t);
          return <circle key={x.actor.id} cx={p.x} cy={-p.y} r={2.6} fill="none" stroke={x.lyDo === "vung_mu" ? MAU_MU : MAU_CHE} strokeWidth={0.25} />;
        })}
      {(hien.quet ? trongQuet : []).map((x) => {
        const p = poseOf(scene, variant, x.actor, t);
        return <circle key={"q" + x.actor.id} cx={p.x} cy={-p.y} r={3.1} fill="none" stroke={MAU_QUET} strokeWidth={0.25} />;
      })}
    </svg>
  );
}

const PHU_TROI = {
  mua: ["#5B6B7E", 0.38],
  suong: ["#EEF2F5", 0.5],
  nang: ["#FFD48A", 0.22],
  loa: ["#0B1226", 0.6],
  toi: ["#0B1226", 0.6],
  ham: ["#0B1226", 0],
} as const;

/** Thời tiết / ánh sáng trên hình 2D: phủ màu trời, vệt mưa, tia nắng thấp, vùng đèn chiếu của từng xe. */
function ThoiTiet2D({
  scene,
  vocab,
  variant,
  t,
  view,
}: {
  scene: Scene;
  vocab: Vocab;
  variant: VariantId;
  t: number;
  view: { x: number; y: number; w: number; h: number };
}) {
  const mt = scene.moiTruong!;
  const [mau, dam] = PHU_TROI[mt.loai];
  const { x, y, w, h } = view;
  return (
    <g pointerEvents="none">
      <rect x={x - w} y={y - h} width={3 * w} height={3 * h} fill={mau} opacity={dam} />
      {mt.loai === "mua" &&
        Array.from({ length: 70 }, (_, i) => {
          const a = x + ((i * 0.618034) % 1) * w;
          const b = y + ((i * 0.381966 * 1.7) % 1) * h;
          return <line key={i} x1={a} y1={b} x2={a - w * 0.004} y2={b + w * 0.018} stroke="#EAF2FA" strokeWidth={w * 0.0014} opacity={0.75} />;
        })}
      {mt.choi && mt.cua?.kieu !== "vao" && (
        // mặt trời thấp ở mép hình, tia nắng rọi ngược về phía Bạn
        <g>
          {[-0.3, -0.15, 0, 0.15, 0.3].map((k) => (
            <line key={k} x1={x + w} y1={y + h / 2} x2={x + w * 0.62} y2={y + h * (0.5 + k)} stroke="#FFB400" strokeWidth={w * 0.004} opacity={0.6} />
          ))}
          <circle cx={x + w} cy={y + h / 2} r={w * 0.05} fill="#FFC20E" stroke="#fff" strokeWidth={w * 0.004} />
        </g>
      )}
      {mt.loai !== "nang" &&
        scene.actors.map((a) => {
          const den = denXe(scene, variant, a.id, t);
          if (laNguoiDiBo(a.type, vocab) || den === "tat" || !hienXe(scene, variant, a, t)) return null;
          const p = poseOf(scene, variant, a, t);
          const L = (vocab.vehicles[a.type]?.L ?? 2) / 2;
          const [dai, rong] = den === "xa" ? [45, 7] : [22, 4.5];
          return (
            <g key={a.id} transform={`translate(${p.x} ${-p.y}) rotate(${(-p.h * 180) / Math.PI})`}>
              <defs>
                <linearGradient id={`den-${a.id}`} gradientUnits="userSpaceOnUse" x1={L} y1={0} x2={L + dai} y2={0}>
                  <stop offset="0" stopColor="#FFF4CF" stopOpacity={mt.loai === "loa" || mt.loai === "toi" || mt.loai === "ham" ? 0.75 : 0.45} />
                  <stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <polygon points={`${L},-0.4 ${L + dai},${-rong} ${L + dai},${rong} ${L},0.4`} fill={`url(#den-${a.id})`} />
            </g>
          );
        })}
    </g>
  );
}

function Xe2D({ scene, vocab, variant, actor, t, chu }: { scene: Scene; vocab: Vocab; variant: VariantId; actor: SceneActor; t: number; chu: number }) {
  const d = vocab.vehicles[actor.type];
  const p = poseOf(scene, variant, actor, t);
  if (!hienXe(scene, variant, actor, t) || d?.kind === "hole" || d?.kind === "vat") return null; // chỗ sụt, đá rơi, đất sạt: đã vẽ bằng vật của nền
  const L = d?.L ?? 2;
  const W = d?.W ?? 1;
  const mau = actor.color ?? d?.color ?? "#868e96";
  const phanh = dangPhanh(scene, variant, actor, t);
  const lui = dangLui(scene, variant, actor, t);
  const nguoi = (d?.kind ?? "") === "person" || ["nguoi_di_bo", "hoc_sinh", "tre_em", "cong_nhan"].includes(actor.type);
  const tl = d?.trailer;
  return (
    <g transform={`translate(${p.x} ${-p.y})`}>
      {tl && (
        // rơ-moóc container: gốc tại chốt kéo, gập theo hướng rơ-moóc
        <g transform={`translate(${tl.hitch * Math.cos(p.h)} ${-tl.hitch * Math.sin(p.h)}) rotate(${(-(p.h2 ?? p.h) * 180) / Math.PI})`}>
          {actor.type === "may_keo" && <line x1={0} y1={0} x2={-0.8} y2={0} stroke="#1F2937" strokeWidth={0.2} />}
          <rect
            x={-tl.L}
            y={-tl.W / 2}
            width={actor.type === "may_keo" ? tl.L - 0.8 : tl.L}
            height={tl.W}
            rx={0.2}
            fill={tl.color}
            stroke="#1F2937"
            strokeWidth={0.1}
          />
        </g>
      )}
      <g transform={`rotate(${(-p.h * 180) / Math.PI})`}>
        {d?.kind === "boat" ? (
          // ghe, tàu: đuôi vuông, mũi nhọn
          <polygon
            points={`${-L / 2},${-W * 0.4} ${L * 0.22},${-W / 2} ${L / 2},0 ${L * 0.22},${W / 2} ${-L / 2},${W * 0.4}`}
            fill={mau}
            stroke="#1F2937"
            strokeWidth={0.12}
            strokeLinejoin="round"
          />
        ) : d?.kind === "animal" ? (
          // trâu, bò nhìn từ trên: thân, đầu, hai sừng
          <g fill={mau} stroke="#1F2937" strokeWidth={0.08}>
            <path d={`M${L * 0.3},-0.1 l0.25,-0.32 M${L * 0.3},0.1 l0.25,0.32`} strokeWidth={0.1} />
            <ellipse cx={-L * 0.12} rx={L * 0.36} ry={W / 2} />
            <ellipse cx={L * 0.36} rx={L * 0.15} ry={W * 0.26} />
          </g>
        ) : nguoi ? (
          <circle r={Math.max(W, 0.5) / 2 + 0.1} fill={mau} stroke="#1F2937" strokeWidth={0.1} />
        ) : (
          <>
            <rect x={-L / 2} y={-W / 2} width={L} height={W} rx={Math.min(W, L) * 0.22} fill={mau} stroke="#1F2937" strokeWidth={0.1} />
            {actor.type === "may_gat" && <rect x={L / 2 - 0.75} y={-W / 2} width={0.75} height={W} fill="#FFC20E" stroke="#1F2937" strokeWidth={0.08} />}
            {actor.type === "xe_nang" && (
              // kiện hàng trên càng xe nâng (kích thước như KIEN_NANG – NhaMay.tsx)
              <rect x={0.42} y={-0.65} width={1.18} height={1.3} fill="#C99A64" stroke="#7A5230" strokeWidth={0.08} />
            )}
            {actor.type === "xe_nang_cont" && (
              // thùng 20 feet nằm ngang trước mũi xe nâng (kích thước như THUNG_NANG – CangBien.tsx)
              <rect x={3.05} y={-3.03} width={2.44} height={6.06} fill="#2F6FA8" stroke="#1F2937" strokeWidth={0.1} />
            )}
            {actor.type === "may_xuc" && <rect x={0} y={-0.5} width={L * 0.8} height={0.5} fill="#E0A800" stroke="#1F2937" strokeWidth={0.08} />}
            {L > 3 && actor.type !== "toa_tau" && <rect x={L * 0.05} y={-W * 0.36} width={L * 0.2} height={W * 0.72} rx={0.12} fill="#DDE7F0" opacity={0.85} />}
            {actor.trangBi?.loai === "cot_a" &&
              hienCotA(actor, variant, t) &&
              // tia từ mắt người lái qua cột A, nối với vùng khuất trên đường
              (() => {
                const {
                  mat: [ex, ey],
                  goc,
                } = tiaCotA(mucNghieng(scene, variant, actor, t));
                return (
                  <>
                    <polygon
                      points={pts([[ex, ey], ...goc.map((g): Pt => [ex + R_DAU * Math.cos(g), ey + R_DAU * Math.sin(g)])])}
                      fill={MAU_MU}
                      opacity={0.6}
                    />
                    <circle cx={ex} cy={-ey} r={0.2} fill="#FFC20E" stroke="#1F2937" strokeWidth={0.05} />
                  </>
                );
              })()}
            {actor.trangBi?.loai === "hanh_ly" &&
              // hành lý: chất kín kính sau / đã xếp gọn (thấp, nhạt)
              [-1, 0, 1].map((k) => (
                <rect
                  key={k}
                  x={-L * 0.36}
                  y={k * W * 0.27 - W * 0.12}
                  width={L * 0.15}
                  height={W * 0.24}
                  rx={0.06}
                  fill={["#1D4ED8", "#C2410C", "#B45309"][(k + 3) % 3]}
                  stroke="#1F2937"
                  strokeWidth={0.05}
                  opacity={trangBiConLoi(actor, variant, t) ? 1 : 0.25}
                />
              ))}
            {actor.trangBi?.loai === "hang_cong_kenh" &&
              (trangBiConLoi(actor, variant, t) ? (
                <rect x={-1.1} y={-0.7} width={0.65} height={1.4} rx={0.06} fill="#C89B62" stroke="#1F2937" strokeWidth={0.08} />
              ) : (
                <rect x={-1.0} y={-0.29} width={0.46} height={0.58} rx={0.06} fill="#C89B62" stroke="#1F2937" strokeWidth={0.06} />
              ))}
            {denKhanCap(actor, t) &&
              // đèn khẩn cấp: bốn góc xe cùng nháy
              [-1, 1].flatMap((sx) =>
                [-1, 1].map((sy) => (
                  <circle key={`${sx}${sy}`} cx={(sx * L) / 2} cy={sy * (W / 2 - 0.15)} r={0.42} fill="#FFA414" stroke="#FFE9B0" strokeWidth={0.1} />
                )),
              )}
            {lui && (
              <>
                <rect x={-L / 2 - 0.12} y={-W * 0.22} width={0.25} height={W * 0.16} fill="#FFFFFF" stroke="#1F2937" strokeWidth={0.05} />
                <rect x={-L / 2 - 0.12} y={W * 0.06} width={0.25} height={W * 0.16} fill="#FFFFFF" stroke="#1F2937" strokeWidth={0.05} />
              </>
            )}
            {phanh && (
              <>
                <rect x={-L / 2 - 0.1} y={-W / 2 + 0.1} width={0.25} height={Math.min(0.5, W / 3)} fill="#FF1A1A" />
                <rect x={-L / 2 - 0.1} y={W / 2 - 0.1 - Math.min(0.5, W / 3)} width={0.25} height={Math.min(0.5, W / 3)} fill="#FF1A1A" />
              </>
            )}
          </>
        )}
      </g>
      {ghiNhan(scene, actor) && !diCungTaiXe(scene, variant, actor, t) && (
        <text
          y={-(Math.abs(Math.sin(p.h)) * L + Math.abs(Math.cos(p.h)) * W) / 2 - 0.8}
          fontSize={chu}
          fontWeight={700}
          textAnchor="middle"
          fill={actor.role === "obstacle" ? "#1F2937" : MAU_QD[actor.role]}
          stroke="#fff"
          strokeWidth={chu * 0.27}
          paintOrder="stroke"
        >
          {actor.label}
        </text>
      )}
    </g>
  );
}
