// Chuyên đề "Sạc pin xe điện an toàn" (/chuyen-de/sac-pin-an-toan): trò "Góc sạc an toàn" – căn phòng có xe đạp điện đang
// sạc (SVG, không cần 3D), 8 điểm cần để ý; mỗi lượt 2–4 điểm nguy hiểm. Học sinh chạm chỗ mình cho là nguy hiểm → Kiểm tra →
// xem giải thích + trích nguyên văn khuyến cáo của Cục Cảnh sát PCCC và CNCH (Bộ Công an, 25/07/2023). Dữ liệu: src/charging/.
import { learningMeta } from "@/seo/contentMeta";
import { useContentMeta } from "@/seo/useContentMeta";
import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { CircleCheck, CircleX, Flame, RotateCcw, ShieldCheck, Wrench } from "lucide-react";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { playSound } from "@/fx/sound";
import { fxActivityStart } from "@/fx/store";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { QuoteLines } from "@/i18n/RefQuote";
import { CHARGING_SOURCE, gradeScene, HAZARDS, makeScene, type ChargingResult, type HazardId } from "@/charging/charging";

const newSeed = () => Date.now() % 1_000_000_007;

/** Vị trí điểm chạm trên hình (toạ độ viewBox 800 × 460). */
const SPOT: Record<HazardId, [number, number]> = {
  "qua-dem": [110, 92],
  "phong-kin": [640, 120],
  "khoa-dien": [478, 236],
  "vua-ve": [372, 196],
  "pin-phu": [400, 318],
  "de-chay": [190, 352],
  "bo-sac": [596, 404],
  "day-o-cam": [726, 300],
};

function Room({
  danger,
  marked,
  result,
  onToggle,
}: {
  danger: ReadonlySet<HazardId>;
  marked: ReadonlySet<HazardId>;
  result: ChargingResult | null;
  onToggle: (id: HazardId) => void;
}) {
  const tx = useTx("sacPin");
  const d = (id: HazardId) => danger.has(id);
  return (
    <svg
      viewBox="0 0 800 460"
      className="h-auto w-full select-none rounded-2xl border border-line bg-[#FFF3D6]"
      role="group"
      aria-label={tx("Góc sạc xe đạp điện trong nhà – chạm vào những chỗ em thấy nguy hiểm")}
    >
      {/* tường, sàn */}
      <rect x="0" y="0" width="800" height="330" fill="#FFF3D6" />
      <rect x="0" y="330" width="800" height="130" fill="#E9D4AE" />
      <line x1="0" y1="330" x2="800" y2="330" stroke="#C9AE80" strokeWidth="4" />

      {/* đồng hồ treo tường + dòng chữ người trong nhà */}
      <circle cx="110" cy="92" r="46" fill="#fff" stroke="#3B3340" strokeWidth="5" />
      <text x="110" y="100" textAnchor="middle" fontSize="24" fontWeight="800" fill="#1F2A44">
        {d("qua-dem") ? "23:30" : "19:30"}
      </text>
      <text x="110" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1F2A44">
        {d("qua-dem") ? tx("🌙 Cả nhà đã ngủ") : tx("☀️ Bố mẹ ở nhà")}
      </text>

      {/* cửa sổ / kho kín */}
      {d("phong-kin") ? (
        <g>
          <rect x="560" y="50" width="160" height="140" fill="#6B5B4B" stroke="#3B3340" strokeWidth="5" />
          <line x1="640" y1="50" x2="640" y2="190" stroke="#3B3340" strokeWidth="4" />
          <text x="640" y="214" textAnchor="middle" fontSize="15" fontWeight="700" fill="#B42318">
            {tx("Kho đóng kín, nóng")}
          </text>
        </g>
      ) : (
        <g>
          <rect x="560" y="50" width="160" height="140" fill="#BFE3F5" stroke="#3B3340" strokeWidth="5" />
          <path d="M560 50 L520 70 L520 200 L560 190 Z M720 50 L760 70 L760 200 L720 190 Z" fill="#F7E7C6" stroke="#3B3340" strokeWidth="4" />
          <path d="M590 110 q15 -10 30 0 t30 0 M600 140 q15 -10 30 0 t30 0" stroke="#5AA9E6" strokeWidth="4" fill="none" />
          <text x="640" y="214" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1F2A44">
            {tx("Cửa sổ mở, thoáng gió")}
          </text>
        </g>
      )}

      {/* đồ dễ cháy cạnh xe */}
      {d("de-chay") && (
        <g>
          <rect x="140" y="320" width="80" height="70" fill="#C8955A" stroke="#3B3340" strokeWidth="4" />
          <rect x="150" y="270" width="64" height="52" fill="#D9A86C" stroke="#3B3340" strokeWidth="4" />
          <path d="M215 395 q20 -40 45 -20 q10 30 -10 30 Z" fill="#9C6ADE" stroke="#3B3340" strokeWidth="4" />
        </g>
      )}

      {/* xe đạp điện */}
      <g stroke="#3B3340" strokeWidth="5" strokeLinejoin="round">
        <circle cx="300" cy="380" r="44" fill="#2B2B2B" />
        <circle cx="300" cy="380" r="18" fill="#C9CED6" />
        <circle cx="510" cy="380" r="44" fill="#2B2B2B" />
        <circle cx="510" cy="380" r="18" fill="#C9CED6" />
        <path d="M300 380 L360 300 L470 300 L510 380" fill="none" />
        <path d="M330 300 L460 300 L470 340 L340 340 Z" fill="#2BA84A" />
        <rect x="320" y="262" width="110" height="26" rx="12" fill="#1F2A44" />
        <path d="M470 300 L488 236" fill="none" />
        <path d="M462 232 L512 232" fill="none" />
      </g>

      {/* khóa điện trên tay lái */}
      <g>
        <rect x="490" y="246" width="54" height="26" rx="8" fill={d("khoa-dien") ? "#2BA84A" : "#9AA1AB"} stroke="#3B3340" strokeWidth="3" />
        <text x="517" y="265" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">
          {d("khoa-dien") ? tx("BẬT") : tx("TẮT")}
        </text>
      </g>

      {/* hơi nóng / thời gian nghỉ */}
      {d("vua-ve") ? (
        <g stroke="#E5383B" strokeWidth="4" fill="none">
          <path d="M350 250 q-10 -14 0 -28 t0 -28" />
          <path d="M375 250 q-10 -14 0 -28 t0 -28" />
          <path d="M400 250 q-10 -14 0 -28 t0 -28" />
          <text x="236" y="190" fontSize="15" fontWeight="700" fill="#B42318" stroke="none">
            {tx("Vừa về 2 phút")}
          </text>
        </g>
      ) : (
        <text x="306" y="214" fontSize="15" fontWeight="700" fill="#1F2A44">
          {tx("Đã nghỉ 25 phút")}
        </text>
      )}

      {/* pin dưới sàn để chân */}
      {d("pin-phu") ? (
        <g>
          <ellipse cx="400" cy="318" rx="44" ry="20" fill="#F2C94C" stroke="#3B3340" strokeWidth="4" />
          <path d="M388 304 L398 316 L390 326 L402 334" stroke="#B42318" strokeWidth="3" fill="none" />
        </g>
      ) : (
        <rect x="360" y="306" width="80" height="24" rx="4" fill="#F2C94C" stroke="#3B3340" strokeWidth="4" />
      )}

      {/* dây sạc: pin → bộ sạc → ổ cắm */}
      <path d="M440 318 C510 330 520 400 540 404" stroke="#1D1F22" strokeWidth="5" fill="none" />
      <path
        d={d("day-o-cam") ? "M652 404 C680 404 690 360 700 340 l6 -6 l-8 -4 l8 -6 l-6 -6" : "M652 404 C690 404 704 360 716 312"}
        stroke="#1D1F22"
        strokeWidth="5"
        fill="none"
      />
      {d("day-o-cam") && <path d="M690 352 l10 -6 M694 362 l12 -2" stroke="#E5383B" strokeWidth="3" />}

      {/* bộ sạc */}
      <g>
        <rect x="540" y="386" width="112" height="38" rx="6" fill={d("bo-sac") ? "#9AA1AB" : "#1F2A44"} stroke="#3B3340" strokeWidth="4" />
        <text x="596" y="410" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">
          {d("bo-sac") ? tx("SẠC CHỢ ?") : tx("SẠC THEO XE")}
        </text>
      </g>

      {/* ổ cắm */}
      <g>
        <rect x="704" y="276" width="44" height="50" rx="6" fill="#fff" stroke="#3B3340" strokeWidth="4" />
        <circle cx="718" cy="300" r="4" fill="#3B3340" />
        <circle cx="734" cy="300" r="4" fill="#3B3340" />
        {d("day-o-cam") && (
          <g fill="#5AA9E6">
            <path d="M752 282 q5 10 0 14 q-5 -4 0 -14 Z" />
            <path d="M760 300 q5 10 0 14 q-5 -4 0 -14 Z" />
          </g>
        )}
      </g>

      {/* điểm chạm */}
      {HAZARDS.map((h, i) => {
        const [x, y] = SPOT[h.id];
        const on = marked.has(h.id);
        const isDanger = danger.has(h.id);
        const ring = result ? (isDanger ? "#E5383B" : on ? "#F59E0B" : "transparent") : on ? "#E5383B" : "transparent";
        return (
          <g
            key={h.id}
            role="button"
            tabIndex={result ? -1 : 0}
            aria-pressed={on}
            aria-label={`${i + 1}. ${tx(h.name)}: ${tx(isDanger ? h.danger : h.safe)}`}
            onClick={() => !result && onToggle(h.id)}
            onKeyDown={(e) => {
              if (!result && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onToggle(h.id);
              }
            }}
            className={result ? "" : "cursor-pointer focus:outline-none [&:focus-visible>circle.ring]:stroke-[#1F2A44]"}
          >
            <circle cx={x} cy={y} r="40" fill="transparent" />
            <circle
              className={`ring ${result && isDanger && !on ? "fx-alert-pulse" : ""}`}
              cx={x}
              cy={y}
              r="36"
              fill="none"
              stroke={ring}
              strokeWidth="6"
              strokeDasharray={result && !isDanger ? "8 6" : undefined}
            />
            <circle cx={x + 30} cy={y - 30} r="14" fill={on ? "#E5383B" : "#1F2A44"} />
            <text x={x + 30} y={y - 25} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">
              {on ? "!" : i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Remember({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

export default function ChargingSafety() {
  const tx = useTx("sacPin");
  useContentMeta((seo) => learningMeta("/chuyen-de/sac-pin-an-toan", seo));
  const [seed, setSeed] = useState(newSeed);
  const scene = useMemo(() => makeScene(seed), [seed]);
  const [marked, setMarked] = useState<Set<HazardId>>(new Set());
  const [result, setResult] = useState<ChargingResult | null>(null);
  const toggle = (id: HazardId) =>
    setMarked((m) => {
      const n = new Set(m);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const again = () => {
    setSeed(newSeed());
    setMarked(new Set());
    setResult(null);
  };

  return (
    <>
      <PageHeader
        eyebrow={tx("Chuyên đề · Xe điện")}
        title={tx("Sạc pin xe điện an toàn")}
        intro={tx("Nhiều vụ cháy xe điện bắt đầu từ lúc sạc pin. Tìm những điều nguy hiểm trong góc sạc này – mỗi lượt có 2 đến 4 chỗ cần sửa.")}
      >
        <Link to="/chuyen-de/kiem-tra-xe" className="mt-2 inline-flex min-h-11 items-center gap-1 font-bold text-info">
          <Wrench className="size-4" aria-hidden /> {tx("Trò chơi: Kiểm tra xe trước khi đi")}
        </Link>
      </PageHeader>
      <Container className="grid gap-6 py-6">
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="grid content-start gap-2">
            <Room danger={scene.danger} marked={marked} result={result} onToggle={toggle} />
            <p className="text-xs text-muted">{tx("Chạm vào số trên hình (hoặc nút ở danh sách) để đánh dấu chỗ nguy hiểm, chạm lần nữa để bỏ.")}</p>
          </div>

          <div className="grid content-start gap-3">
            {result ? (
              <div className="grid gap-1 rounded-2xl border-2 border-ink bg-primary-soft p-4 text-center" aria-live="polite">
                <p className="text-5xl font-black">
                  {result.score}
                  <span className="text-xl text-muted">/100</span>
                </p>
                <p className="font-bold">
                  {tx("Tìm đúng {dung}/{tong} chỗ nguy hiểm", { dung: result.found.length, tong: scene.danger.size })}
                  {result.falseAlarm.length > 0 && " · " + tx("đánh dấu nhầm {n} chỗ an toàn", { n: result.falseAlarm.length })}
                </p>
              </div>
            ) : (
              <p className="rounded-2xl bg-cream p-3 text-sm font-bold">{tx("Đã đánh dấu {n} chỗ nguy hiểm", { n: marked.size })}</p>
            )}
            <ol className="grid gap-2">
              {HAZARDS.map((h, i) => {
                const isDanger = scene.danger.has(h.id);
                const on = marked.has(h.id);
                const right = on === isDanger;
                return (
                  <li
                    key={h.id}
                    className={`grid gap-1 rounded-2xl border-2 p-3 ${result ? (right ? "border-safe-ink/40 bg-white" : "border-danger-ink bg-white") : on ? "border-danger-ink bg-[#FDECEC]" : "border-line bg-white"}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p>
                        <span className="font-extrabold">
                          {i + 1}. {tx(h.name)}:
                        </span>{" "}
                        {tx(isDanger ? h.danger : h.safe)}
                      </p>
                      {!result && (
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(h.id)}
                          className={`min-h-10 shrink-0 rounded-full border-2 px-3 text-sm font-bold ${on ? "border-danger-ink bg-danger-ink text-white" : "border-line bg-white"}`}
                        >
                          {on ? tx("Nguy hiểm!") : tx("Nguy hiểm?")}
                        </button>
                      )}
                    </div>
                    {result && (
                      <>
                        <p className="flex items-center gap-1 text-sm font-bold">
                          {right ? (
                            <CircleCheck className="size-4 shrink-0 text-safe-ink" aria-label={tx("Đúng")} />
                          ) : (
                            <CircleX className="size-4 shrink-0 text-danger-ink" aria-label={tx("Sai")} />
                          )}
                          {isDanger ? tx("NGUY HIỂM") : tx("An toàn")}
                          {!right && <span className="font-normal text-danger-ink">({on ? tx("em đánh dấu nhầm") : tx("em bỏ sót")})</span>}
                        </p>
                        <p className="text-sm">{tx(h.why)}</p>
                        <details className="text-sm">
                          <summary className="cursor-pointer py-2.5 font-semibold text-info">{tx("Khuyến cáo của Cục Cảnh sát PCCC và CNCH")}</summary>
                          <QuoteLines area="sacPin" lines={[h.quote]} className="mt-1 border-l-4 border-primary pl-2 italic text-muted" />
                        </details>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
            {result ? (
              <Button onClick={again}>
                <RotateCcw className="size-5" aria-hidden /> {tx("Lượt mới")}
              </Button>
            ) : (
              <Button
                onClick={() => {
                  fxActivityStart();
                  const g = gradeScene(scene, marked);
                  setResult(g);
                  playSound(g.score === 100 ? "ui.complete" : "ui.wrong");
                }}
              >
                <ShieldCheck className="size-5" aria-hidden /> {tx("Kiểm tra")}
              </Button>
            )}
          </div>
        </div>

        <section className="card grid gap-3 p-5" aria-labelledby="ghi-nho">
          <h2 id="ghi-nho" className="text-2xl">
            {tx("Ghi nhớ khi sạc xe điện")}
          </h2>
          <ul className="grid gap-2 text-[15px]">
            <Remember icon={<Flame className="size-5 text-danger-ink" aria-hidden />}>
              <Rich text={tx("<b>Không sạc qua đêm</b>, rút sạc trước khi đi ngủ hoặc ra khỏi nhà; sạc khi có người lớn ở nhà.")} />
            </Remember>
            <Remember icon={<Flame className="size-5 text-danger-ink" aria-hidden />}>
              <Rich text={tx("Chạy xe về <b>chờ khoảng 20 phút</b> cho pin nguội rồi mới sạc; không sạc quá 8 giờ liên tục; tắt khóa điện của xe khi sạc.")} />
            </Remember>
            <Remember icon={<Flame className="size-5 text-danger-ink" aria-hidden />}>
              <Rich text={tx("Sạc ở <b>nơi khô ráo, thoáng gió</b>, xa đồ dễ cháy và nguồn nhiệt.")} />
            </Remember>
            <Remember icon={<Flame className="size-5 text-danger-ink" aria-hidden />}>
              <Rich text={tx("Dùng <b>bộ sạc đúng loại</b>, rõ nguồn gốc; pin phồng, nứt thì không sạc nữa – nhờ người lớn thay pin mới.")} />
            </Remember>
            <Remember icon={<Flame className="size-5 text-danger-ink" aria-hidden />}>
              {tx("Không tự ý độ xe, lắp thêm còi, đèn hay thiết bị vào hệ thống điện của xe.")}
            </Remember>
          </ul>
          <p className="text-sm text-muted">{tx("Thấy pin bốc khói, có mùi khét: tránh xa xe và báo ngay cho người lớn.")}</p>
        </section>

        <Notice title={tx("Nguồn")}>
          {tx("Nội dung theo bài “{bai}” – khuyến cáo của {org}, đăng ngày {ngay}", {
            bai: tx(CHARGING_SOURCE.title),
            org: tx(CHARGING_SOURCE.org),
            ngay: CHARGING_SOURCE.date,
          })}{" "}
          (
          <a href={CHARGING_SOURCE.url} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4 [overflow-wrap:anywhere]">
            bocongan.gov.vn
          </a>
          ). {tx("Đây là khuyến cáo, không phải văn bản quy phạm pháp luật; các câu trích là nguyên văn bài viết. Hình căn phòng là minh hoạ.")}
        </Notice>
      </Container>
    </>
  );
}
