// Khối riêng của trình soạn bài Hoạt động: ảnh từ thư viện, video YouTube, nút dẫn nội bộ, câu hỏi nhanh, cụm ảnh album.
// Lưu trong JSON chỉ MÃ (mediaId / embedId / questionId / albumId) – máy chủ kiểm lại; khi vẽ lấy dữ liệu mới nhất.
import { createContext, useContext } from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewProps } from "@tiptap/react";
import { ArrowRight, CircleHelp, Images, PlaySquare, Trash2 } from "lucide-react";
import { publicUrl } from "../mediaApi";
import type { Keys } from "../adminApi";

/** Bộ nhớ tạm cho xem trước trong trình soạn: ảnh, câu hỏi, album đã chọn. */
export interface EditorCache {
  media: Record<string, { keys: Keys; alt: string | null; width: number | null; height: number | null }>;
  quiz: Record<string, string>;
  album: Record<string, string>;
}
export const EditorCacheContext = createContext<EditorCache>({ media: {}, quiz: {}, album: {} });

function Frame({ selected, onDelete, children, label }: { selected: boolean; onDelete: () => void; children: React.ReactNode; label: string }) {
  return (
    <NodeViewWrapper className={`my-4 rounded-2xl border-2 bg-white p-2 ${selected ? "border-primary" : "border-line"}`} data-drag-handle>
      <div className="mb-1 flex items-center justify-between gap-2 px-1 text-xs font-bold text-muted" contentEditable={false}>
        <span>{label} · kéo để di chuyển</span>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex min-h-8 items-center gap-1 rounded-full px-2 hover:bg-danger-soft hover:text-danger-ink"
        >
          <Trash2 className="size-4" aria-hidden /> Xoá khối
        </button>
      </div>
      {children}
    </NodeViewWrapper>
  );
}

const input = "w-full rounded-lg border border-line px-2 py-1 text-sm";

function ImageView({ node, updateAttributes, deleteNode, selected }: ReactNodeViewProps) {
  const cache = useContext(EditorCacheContext);
  const m = cache.media[String(node.attrs.mediaId)];
  return (
    <Frame selected={selected} onDelete={deleteNode} label="Ảnh">
      <div contentEditable={false} className="grid gap-2">
        {m?.keys.md ? (
          <img src={publicUrl(m.keys.md)} alt={m.alt ?? ""} className={`h-auto rounded-xl ${node.attrs.size === "small" ? "mx-auto max-w-xs" : "w-full"}`} />
        ) : (
          <div className="grid h-40 place-items-center rounded-xl bg-cream text-sm text-muted">Ảnh đang tải hoặc đã bị xoá</div>
        )}
        <div className="flex flex-wrap gap-2">
          <input
            className={`${input} flex-1`}
            placeholder="Chú thích dưới ảnh (không ghi họ tên học sinh)"
            maxLength={300}
            value={String(node.attrs.caption ?? "")}
            onChange={(e) => updateAttributes({ caption: e.target.value.trim() ? e.target.value : null })}
          />
          <select
            className={`${input} w-auto`}
            value={String(node.attrs.size)}
            onChange={(e) => updateAttributes({ size: e.target.value })}
            aria-label="Cỡ ảnh"
          >
            <option value="wide">Vừa khung bài</option>
            <option value="full">Tràn rộng</option>
            <option value="small">Nhỏ, giữa</option>
          </select>
        </div>
      </div>
    </Frame>
  );
}

function VideoView({ node, updateAttributes, deleteNode, selected }: ReactNodeViewProps) {
  return (
    <Frame selected={selected} onDelete={deleteNode} label="Video YouTube">
      <div contentEditable={false} className="grid gap-2">
        <div className="flex aspect-video items-center justify-center gap-2 rounded-xl bg-ink font-bold text-white">
          <PlaySquare className="size-8 text-primary" aria-hidden /> youtube.com/watch?v={String(node.attrs.embedId)}
        </div>
        <input
          className={input}
          placeholder="Chú thích video"
          maxLength={300}
          value={String(node.attrs.caption ?? "")}
          onChange={(e) => updateAttributes({ caption: e.target.value.trim() ? e.target.value : null })}
        />
      </div>
    </Frame>
  );
}

function CtaView({ node, updateAttributes, deleteNode, selected }: ReactNodeViewProps) {
  return (
    <Frame selected={selected} onDelete={deleteNode} label="Nút dẫn tới trang trong web">
      <div contentEditable={false} className="flex flex-wrap items-center gap-2">
        <span className="inline-flex min-h-10 items-center gap-1 rounded-full bg-primary px-4 font-extrabold">
          {String(node.attrs.label || "Nhãn nút")} <ArrowRight className="size-4" aria-hidden />
        </span>
        <input
          className={`${input} w-48`}
          placeholder="Nhãn nút"
          maxLength={60}
          value={String(node.attrs.label ?? "")}
          onChange={(e) => updateAttributes({ label: e.target.value })}
        />
        <input
          className={`${input} w-56`}
          placeholder="/kien-thuc/mu-bao-hiem"
          maxLength={300}
          value={String(node.attrs.href ?? "")}
          onChange={(e) => updateAttributes({ href: e.target.value.trim() })}
        />
      </div>
    </Frame>
  );
}

function QuizView({ node, deleteNode, selected }: ReactNodeViewProps) {
  const cache = useContext(EditorCacheContext);
  return (
    <Frame selected={selected} onDelete={deleteNode} label="Câu hỏi nhanh (đã duyệt, có căn cứ)">
      <p contentEditable={false} className="flex gap-2 rounded-xl bg-primary-soft p-3 text-sm font-bold">
        <CircleHelp className="size-5 shrink-0" aria-hidden /> {cache.quiz[String(node.attrs.questionId)] ?? "Câu hỏi từ kho đã duyệt"}
      </p>
    </Frame>
  );
}

function AlbumView({ node, deleteNode, selected }: ReactNodeViewProps) {
  const cache = useContext(EditorCacheContext);
  return (
    <Frame selected={selected} onDelete={deleteNode} label="Cụm ảnh từ album">
      <p contentEditable={false} className="flex gap-2 rounded-xl bg-cream p-3 text-sm font-bold">
        <Images className="size-5 shrink-0" aria-hidden /> {cache.album[String(node.attrs.albumId)] ?? "Album"}
      </p>
    </Frame>
  );
}

/** Tạo một khối "nguyên khối" (atom) với các thuộc tính lưu ở data-* để chép / dán trong trình soạn vẫn giữ được. */
function atom(name: string, attrs: Record<string, unknown>, view: React.ComponentType<ReactNodeViewProps>) {
  return Node.create({
    name,
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,
    addAttributes() {
      return Object.fromEntries(
        Object.entries(attrs).map(([k, def]) => [
          k,
          {
            default: def,
            parseHTML: (el: HTMLElement) => el.getAttribute(`data-${k.toLowerCase()}`) ?? def,
            renderHTML: (a: Record<string, unknown>) => (a[k] == null ? {} : { [`data-${k.toLowerCase()}`]: String(a[k]) }),
          },
        ]),
      );
    },
    parseHTML() {
      return [{ tag: `div[data-node="${name}"]` }];
    },
    renderHTML({ HTMLAttributes }) {
      return ["div", mergeAttributes({ "data-node": name }, HTMLAttributes)];
    },
    addNodeView() {
      return ReactNodeViewRenderer(view);
    },
  });
}

export const ActivityImage = atom("activityImage", { mediaId: null, caption: null, size: "wide" }, ImageView);
export const ActivityVideo = atom("activityVideo", { embedId: null, caption: null }, VideoView);
export const ActivityCta = atom("activityCta", { label: "Xem thêm", href: "/" }, CtaView);
export const ActivityQuiz = atom("activityQuiz", { questionId: null }, QuizView);
export const ActivityAlbum = atom("activityAlbum", { albumId: null }, AlbumView);
