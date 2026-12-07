// Chuyên đề "Mũ bảo hiểm": ai phải đội (Luật 36) → mũ có mấy loại, gồm những bộ phận gì (3D bóc tách theo TCVN 5756:2017)
// → mũ đạt chuẩn nhận biết qua nhãn và dấu CR (QCVN 2:2021/BKHCN) → chọn cỡ → người ngồi sau. Mọi câu luật / quy chuẩn hiển
// thị NGUYÊN VĂN kèm nguồn; phần còn lại là lời giản dị.
// Đa ngôn ngữ (MT-015 GĐ2): câu chữ tra từ điển "muBaoHiem"; trích dẫn ở thứ tiếng khác hiện bản dịch tham khảo + nguyên văn tiếng Việt.
import { useState } from "react";
import { Boxes, Eye, Link2, Scale, ScanSearch, Scissors, UserRound } from "lucide-react";
import { Container, Notice, PageHeader } from "@/components/ui";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { LAW36, type LawKey } from "@/content/law36";
import {
  HEAD_SIZES,
  HELMET_DOCS,
  HELMET_PARTS,
  HELMET_STD,
  HELMET_TYPES,
  PARTS_OF,
  type HelmetPart,
  type HelmetStdKey,
  type HelmetType,
  type StdExcerpt,
} from "@/content/helmet";
import { CrMark } from "@/helmet/CrMark";
import { HelmetStage } from "@/helmet/HelmetScene";
import { LabelCheck } from "@/helmet/LabelCheck";
import { useLang, useT } from "@/i18n";
import { Rich } from "@/i18n/Rich";
import { lawRef, useTx, type Tx } from "@/i18n/tx";

/** Nhãn nguồn của một đoạn trích tiêu chuẩn: "TCVN 5756:2017, mục 2.2 Vỏ mũ" (tên mục dịch theo thứ tiếng). */
export function stdLabelTx(k: HelmetStdKey, tx: Tx): string {
  const e: StdExcerpt = HELMET_STD[k];
  return `${tx(HELMET_DOCS[e.doc].split(" – ")[0])}, ${tx(e.ref)}`;
}

/** Trích dẫn: tiếng Việt hiện nguyên văn; thứ tiếng khác hiện bản dịch tham khảo, nguyên văn tiếng Việt chữ nhỏ bên dưới. */
function QuoteLines({ lines, className = "" }: { lines: readonly string[]; className?: string }) {
  const tx = useTx("muBaoHiem");
  const lang = useLang();
  const { t } = useT();
  if (lang === "vi")
    return (
      <blockquote className={className}>
        {lines.map((l) => (
          <span key={l}>“{l}”</span>
        ))}
      </blockquote>
    );
  return (
    <div className="grid gap-1">
      <blockquote className={className}>
        {lines.map((l) => (
          <span key={l}>“{tx(l)}”</span>
        ))}
      </blockquote>
      <p className="text-xs font-semibold not-italic text-muted">{t("common.refShort")}</p>
      <blockquote lang="vi" className="grid gap-0.5 border-l-2 border-line pl-2 text-xs italic text-muted">
        {lines.map((l) => (
          <span key={l}>“{l}”</span>
        ))}
      </blockquote>
    </div>
  );
}

function Quote({ label, lines }: { label: string; lines: readonly string[] }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer py-2 font-semibold text-info">
        <Scale className="mr-1 inline size-4" aria-hidden />
        {label}
      </summary>
      <QuoteLines lines={lines} className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted" />
    </details>
  );
}

function Law({ k }: { k: LawKey }) {
  const tx = useTx("muBaoHiem");
  return (
    <Quote
      label={tx("Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}", { ref: `${lawRef(LAW36[k].article, tx)}, ${lawRef(LAW36[k].clause, tx)}` })}
      lines={LAW36[k].lines}
    />
  );
}
function Std({ k }: { k: HelmetStdKey }) {
  const tx = useTx("muBaoHiem");
  return <Quote label={stdLabelTx(k, tx)} lines={HELMET_STD[k].lines} />;
}

function Section({ icon: Icon, title, children }: { icon: typeof Eye; title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="flex items-center gap-2 text-2xl">
        <Icon className="size-7 text-primary-dark" aria-hidden /> {title}
      </h2>
      {children}
    </section>
  );
}

const COLORS = [
  { name: "đỏ", hex: "#D62828" },
  { name: "trắng", hex: "#F2F2F0" },
  { name: "xám", hex: "#7D8590" },
  { name: "xanh", hex: "#1E6FD9" },
  { name: "đen", hex: "#26282E" },
];

/** Mũ 3D: chọn loại, bóc tách, cắt đôi, mở quai, bấm bộ phận xem định nghĩa – dùng cả trong bài học "Đội mũ bảo hiểm đúng cách". */
export function HelmetExplorer() {
  const tx = useTx("muBaoHiem");
  const [type, setType] = useState<HelmetType>("ba-phan-tu");
  const [exploded, setExploded] = useState(false);
  const [cut, setCut] = useState(false);
  const [unbuckled, setUnbuckled] = useState(false);
  const [color, setColor] = useState(COLORS[0].hex);
  const [picked, setPicked] = useState<HelmetPart | null>(null);
  const t = HELMET_TYPES.find((x) => x.id === type)!;
  const part = picked && PARTS_OF[type].includes(picked) ? picked : null;
  // bấm lại bộ phận đang chọn (hoặc bấm ra chỗ trống) → bỏ chọn, mọi bộ phận hiện rõ lại
  const pick = (p: HelmetPart | null) => setPicked((cur) => (p === cur ? null : p));
  const fallback = (
    <div className="grid h-full place-items-center rounded-2xl bg-cream p-4 text-center text-muted">
      {tx("Máy chưa hiển thị được 3D. Các bộ phận chính của mũ: {ds}.", {
        ds: Object.values(HELMET_PARTS)
          .map((p) => tx(p.name))
          .join(", "),
      })}
    </div>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
      <div className="grid content-start gap-2">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tx("Loại mũ")}>
          {HELMET_TYPES.map((x) => (
            <button
              key={x.id}
              role="radio"
              aria-checked={type === x.id}
              onClick={() => setType(x.id)}
              className={`min-h-11 rounded-full border-2 px-3 text-sm font-bold ${type === x.id ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
            >
              {tx(x.name)}
            </button>
          ))}
        </div>
        <SafeCanvas
          label={tx("Mũ bảo hiểm 3D – {loai}", { loai: tx(t.name) })}
          fallback={fallback}
          className="h-[420px] overflow-hidden rounded-2xl border border-line bg-[#FFF8E7] md:h-[520px]"
          allowShadows={false}
        >
          <HelmetStage type={type} exploded={exploded} cut={cut} unbuckled={unbuckled} color={color} picked={part} onPick={pick} />
        </SafeCanvas>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setExploded((v) => !v)} className="min-h-11 rounded-full border-2 border-ink bg-primary px-4 font-bold">
            <Boxes className="mr-1 inline size-5" aria-hidden />
            {exploded ? tx("Ghép lại") : tx("Bóc tách các lớp")}
          </button>
          <button
            onClick={() => setCut((v) => !v)}
            className={`min-h-11 rounded-full border-2 px-4 font-bold ${cut ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
          >
            <Scissors className="mr-1 inline size-5" aria-hidden />
            {cut ? tx("Ghép nửa còn lại") : tx("Cắt đôi xem bên trong")}
          </button>
          <button
            onClick={() => setUnbuckled((v) => !v)}
            disabled={exploded}
            className={`min-h-11 rounded-full border-2 px-4 font-bold disabled:opacity-50 ${unbuckled ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
          >
            <Link2 className="mr-1 inline size-5" aria-hidden />
            {unbuckled ? tx("Gài khóa quai") : tx("Mở khóa quai")}
          </button>
          <div className="flex items-center gap-1" role="radiogroup" aria-label={tx("Màu vỏ mũ")}>
            {COLORS.map((c) => (
              <button
                key={c.hex}
                role="radio"
                aria-checked={color === c.hex}
                aria-label={tx(`Vỏ màu ${c.name}`)}
                onClick={() => setColor(c.hex)}
                className={`size-9 rounded-full border-2 ${color === c.hex ? "border-ink ring-2 ring-primary" : "border-line"}`}
                style={{ background: c.hex }}
              />
            ))}
          </div>
          <p className="w-full text-xs text-muted">
            {tx(
              "Kéo để xoay · cuộn / chụm hai ngón để phóng to · bấm vào bộ phận (trên mũ hoặc ở danh sách dưới) để làm nổi bật và xem định nghĩa; bấm ra chỗ trống để bỏ chọn",
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={tx("Chọn bộ phận để làm nổi bật")}>
          {PARTS_OF[type].map((p) => (
            <button
              key={p}
              aria-pressed={part === p}
              onClick={() => pick(p)}
              className={`min-h-10 rounded-full border-2 px-3 text-sm font-bold ${part === p ? "border-ink bg-primary" : "border-line bg-white"}`}
            >
              {tx(HELMET_PARTS[p].name)}
            </button>
          ))}
        </div>
      </div>
      <div className="grid content-start gap-3">
        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="font-bold">{tx(t.name)}</p>
          <QuoteLines lines={[HELMET_STD.TCVN_3_1.lines[t.line].replace(/^- /, "")]} className="text-sm italic text-muted" />
        </div>
        {part ? (
          <div className="rounded-2xl border-2 border-primary bg-primary-soft p-3">
            <p className="text-lg font-bold">{tx(HELMET_PARTS[part].name)}</p>
            <QuoteLines lines={[HELMET_STD[HELMET_PARTS[part].basis].lines.join(" ")]} className="mt-1 border-l-4 border-primary-dark pl-2 italic" />
            <p className="mt-1 text-xs text-muted">{stdLabelTx(HELMET_PARTS[part].basis, tx)}</p>
            {HELMET_PARTS[part].optional && <p className="mt-1 text-xs font-semibold">{tx("Phụ kiện không bắt buộc (TCVN 5756:2017 mục 3.2.2).")}</p>}
          </div>
        ) : (
          <p className="rounded-2xl bg-cream p-3 text-sm text-muted">
            {tx("Bấm “Bóc tách các lớp”, rồi bấm vào một bộ phận để xem định nghĩa theo tiêu chuẩn.")}
          </p>
        )}
        <Std k="TCVN_3_2_1" />
        <Std k="TCVN_3_2_2" />
      </div>
    </div>
  );
}

export default function Helmet() {
  const tx = useTx("muBaoHiem");
  return (
    <>
      <PageHeader
        eyebrow={tx("Chuyên đề")}
        title={tx("Mũ bảo hiểm")}
        intro={tx(
          "Ai phải đội, mũ gồm những bộ phận gì, làm sao biết mũ đạt chuẩn – theo Luật Trật tự, an toàn giao thông đường bộ 2024, QCVN 2:2021/BKHCN và TCVN 5756:2017.",
        )}
      />
      <Container className="grid gap-10 py-6">
        <Section icon={UserRound} title={tx("Ai phải đội mũ bảo hiểm?")}>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-3xl" aria-hidden>
                🏍️
              </p>
              <p className="font-bold">{tx("Đi xe mô tô, xe gắn máy")}</p>
              <p className="text-sm text-muted">{tx("Cả người lái và người ngồi sau: đội mũ đúng quy chuẩn và cài quai đúng quy cách.")}</p>
              <Law k="D33_K2" />
            </div>
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-3xl" aria-hidden>
                🚲⚡
              </p>
              <p className="font-bold">{tx("Đi xe đạp máy – gồm cả xe đạp điện")}</p>
              <p className="text-sm text-muted">{tx("Người điều khiển và người được chở đều phải đội mũ, cài quai.")}</p>
              <Law k="D31_K3" />
              <Law k="D34_K2_B" />
            </div>
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-3xl" aria-hidden>
                ⛑️
              </p>
              <p className="font-bold">{tx("Mũ nào?")}</p>
              <p className="text-sm text-muted">
                {tx("Mũ bảo hiểm theo QCVN 2:2021/BKHCN dùng cho người đi mô tô, xe gắn máy, xe đạp máy, xe máy điện, xe đạp điện.")}
              </p>
              <Std k="QCVN2_1_1" />
            </div>
          </div>
        </Section>

        <Section icon={Boxes} title={tx("Mũ có mấy loại, gồm những bộ phận gì?")}>
          <HelmetExplorer />
        </Section>

        <Section icon={ScanSearch} title={tx("Mũ thật hay “mũ thời trang”? Soi nhãn và dấu CR")}>
          <div className="grid gap-3 md:grid-cols-[auto_1fr]">
            <CrMark size={96} className="justify-self-center text-ink" />
            <div className="grid content-start gap-2">
              <p>
                <Rich
                  text={tx(
                    "Mũ bảo hiểm sản xuất trong nước phải công bố hợp quy và <b>gắn dấu hợp quy CR</b> trước khi bán. Dấu CR in trên mũ hoặc trên nhãn không thấm nước, kèm tên tổ chức chứng nhận và số giấy chứng nhận.",
                  )}
                />
              </p>
              <Std k="QCVN2_3_1" />
              <Std k="QCVN2_2_3_2" />
              <Std k="TT04_D2_K1" />
              <Std k="TT28_PL1" />
            </div>
          </div>
          <LabelCheck />
          <Std k="QCVN2_2_3_1" />
          <Std k="QCVN2_BANG1_2" />
          <Std k="QCVN2_2_1_3" />
        </Section>

        <Section icon={Eye} title={tx("Chọn cỡ mũ vừa đầu")}>
          <p>{tx("Đo vòng quanh đầu (ngang trán, trên tai). Mũ có 9 cỡ theo chu vi vòng đầu; nhãn mũ phải ghi cỡ mũ.")}</p>
          <div className="flex flex-wrap gap-2">
            {HEAD_SIZES.map((s) => (
              <span key={s.size} className="rounded-xl border border-line bg-white px-3 py-1 text-sm">
                {tx("Cỡ {n}", { n: s.size })}: <b>{s.mm} mm</b>
              </span>
            ))}
          </div>
          <p className="text-xs text-muted">{tx("Nguồn: TCVN 5756:2017, Bảng 1 – chu vi vòng đầu của 9 cỡ dạng đầu.")}</p>
          <Std k="TCVN_4_1" />
        </Section>

        <Section icon={UserRound} title={tx("Ngồi sau xe máy")}>
          <p>{tx("Người ngồi sau cũng phải đội mũ, cài quai. Không mang vác vật cồng kềnh, không dùng ô, không bám kéo xe khác, không đứng trên yên.")}</p>
          <Law k="D33_K4" />
          <Law k="D33_K1_C" />
        </Section>

        <Notice title={tx("Nguồn và giới hạn")}>
          {tx(
            "Trích nguyên văn: {qcvn}; {tcvn}; {tt04}; {tt28}; Luật 36/2024/QH15. TCVN 5756:2017 và hai thông tư là bản scan – chữ được chép từ ảnh trang, đang chờ thầy cô đối chiếu. Mũ 3D và nhãn mũ là minh hoạ (tên công ty, số chứng nhận không có thật).",
            { qcvn: tx(HELMET_DOCS.QCVN2), tcvn: tx(HELMET_DOCS.TCVN5756), tt04: tx(HELMET_DOCS.TT04), tt28: tx(HELMET_DOCS.TT28) },
          )}
        </Notice>
      </Container>
    </>
  );
}
