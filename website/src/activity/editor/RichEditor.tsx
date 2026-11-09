// Trình soạn nội dung kiểu WordPress (TipTap): thanh định dạng + khối riêng. Chỉ bật đúng các định dạng máy chủ nhận
// (activity_doc_check) → dán từ Word / web: màu chữ, phông, bảng, ảnh dán vào… tự rơi mất, không lọt vào bài.
import { useEffect, useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  CircleHelp,
  ImagePlus,
  Images,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Minus,
  MousePointerClick,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Clapperboard,
} from "lucide-react";
import { hrefOk, youtubeId, type DocNode } from "../doc";
import { ActivityAlbum, ActivityCta, ActivityImage, ActivityQuiz, ActivityVideo } from "./nodes";

/** Bỏ khoảng trắng thừa ở thuộc tính chữ của khối (máy chủ không nhận chuỗi có khoảng trắng đầu / cuối). */
export function cleanBlocks(blocks: DocNode[]): DocNode[] {
  const fix = (n: DocNode): DocNode => {
    const attrs = n.attrs ? Object.fromEntries(Object.entries(n.attrs).map(([k, v]) => [k, typeof v === "string" ? v.trim() || null : v])) : undefined;
    return { ...n, ...(attrs ? { attrs } : {}), ...(n.content ? { content: n.content.map(fix) } : {}) };
  };
  return blocks.map(fix);
}

function Btn({ on, title, onClick, children, disabled }: { on?: boolean; title: string; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex size-9 items-center justify-center rounded-lg disabled:opacity-40 ${on ? "bg-primary text-ink" : "hover:bg-cream"}`}
    >
      {children}
    </button>
  );
}

export interface InsertHandlers {
  /** Mở thư viện ảnh, trả về mã ảnh đã chọn (null = huỷ). */
  pickImage: () => Promise<string | null>;
  pickQuiz: () => Promise<string | null>;
  pickAlbum: () => Promise<string | null>;
}

function Toolbar({ editor, handlers }: { editor: Editor; handlers: InsertHandlers }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 2 }) ? "h2" : e.isActive("heading", { level: 3 }) ? "h3" : e.isActive("heading", { level: 4 }) ? "h4" : "p",
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
      justify: e.isActive({ textAlign: "justify" }),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const setBlock = (v: string) => {
    if (v === "p") c().setParagraph().run();
    else
      c()
        .toggleHeading({ level: Number(v.slice(1)) as 2 | 3 | 4 })
        .run();
  };
  const link = () => {
    if (s.link) return void c().unsetLink().run();
    const href = window.prompt("Dán đường dẫn (trang trong web bắt đầu bằng /, hoặc trang cơ quan nhà nước trong danh sách):", "/");
    if (!href) return;
    if (!hrefOk(href.trim()))
      return void window.alert("Đường dẫn chưa được phép. Chỉ nhận trang trong web (/…) hoặc https:// tới vbpl.vn, chinhphu.vn, csgt.vn…");
    c().extendMarkRange("link").setLink({ href: href.trim() }).run();
  };
  const video = () => {
    const url = window.prompt("Dán đường dẫn video YouTube:");
    if (!url) return;
    const id = youtubeId(url);
    if (!id) return void window.alert("Không nhận ra đường dẫn YouTube.");
    c()
      .insertContent({ type: "activityVideo", attrs: { embedId: id } })
      .run();
  };
  const insert = async (pick: () => Promise<string | null>, type: string, attr: string) => {
    const id = await pick();
    if (id)
      c()
        .insertContent({ type, attrs: { [attr]: id } })
        .run();
  };
  return (
    <div
      className="sticky top-14 z-10 flex flex-wrap items-center gap-1 border-b border-line bg-white/95 p-2 backdrop-blur md:top-0"
      role="toolbar"
      aria-label="Định dạng nội dung"
    >
      <select
        value={s.block}
        onChange={(e) => setBlock(e.target.value)}
        className="h-9 rounded-lg border border-line bg-white px-2 text-sm font-bold"
        aria-label="Kiểu đoạn"
      >
        <option value="p">Đoạn văn</option>
        <option value="h2">Tiêu đề lớn</option>
        <option value="h3">Tiêu đề vừa</option>
        <option value="h4">Tiêu đề nhỏ</option>
      </select>
      <span className="mx-1 h-6 w-px bg-line" aria-hidden />
      <Btn title="Đậm (Ctrl+B)" on={s.bold} onClick={() => c().toggleBold().run()}>
        <Bold className="size-4" aria-hidden />
      </Btn>
      <Btn title="Nghiêng (Ctrl+I)" on={s.italic} onClick={() => c().toggleItalic().run()}>
        <Italic className="size-4" aria-hidden />
      </Btn>
      <Btn title="Gạch chân (Ctrl+U)" on={s.underline} onClick={() => c().toggleUnderline().run()}>
        <Underline className="size-4" aria-hidden />
      </Btn>
      <Btn title="Gạch ngang" on={s.strike} onClick={() => c().toggleStrike().run()}>
        <Strikethrough className="size-4" aria-hidden />
      </Btn>
      <span className="mx-1 h-6 w-px bg-line" aria-hidden />
      <Btn title="Danh sách chấm" on={s.bullet} onClick={() => c().toggleBulletList().run()}>
        <List className="size-4" aria-hidden />
      </Btn>
      <Btn title="Danh sách số" on={s.ordered} onClick={() => c().toggleOrderedList().run()}>
        <ListOrdered className="size-4" aria-hidden />
      </Btn>
      <Btn title="Trích dẫn" on={s.quote} onClick={() => c().toggleBlockquote().run()}>
        <Quote className="size-4" aria-hidden />
      </Btn>
      <Btn title="Đường kẻ ngang" onClick={() => c().setHorizontalRule().run()}>
        <Minus className="size-4" aria-hidden />
      </Btn>
      <span className="mx-1 h-6 w-px bg-line" aria-hidden />
      <Btn title="Căn trái" on={s.left} onClick={() => c().setTextAlign("left").run()}>
        <AlignLeft className="size-4" aria-hidden />
      </Btn>
      <Btn title="Căn giữa" on={s.center} onClick={() => c().setTextAlign("center").run()}>
        <AlignCenter className="size-4" aria-hidden />
      </Btn>
      <Btn title="Căn phải" on={s.right} onClick={() => c().setTextAlign("right").run()}>
        <AlignRight className="size-4" aria-hidden />
      </Btn>
      <Btn title="Căn đều hai bên" on={s.justify} onClick={() => c().setTextAlign("justify").run()}>
        <AlignJustify className="size-4" aria-hidden />
      </Btn>
      <span className="mx-1 h-6 w-px bg-line" aria-hidden />
      <Btn title={s.link ? "Bỏ liên kết" : "Chèn liên kết"} on={s.link} onClick={link}>
        {s.link ? <Link2Off className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
      </Btn>
      <Btn title="Chèn ảnh từ thư viện" onClick={() => void insert(handlers.pickImage, "activityImage", "mediaId")}>
        <ImagePlus className="size-4" aria-hidden />
      </Btn>
      <Btn title="Chèn video YouTube" onClick={video}>
        <Clapperboard className="size-4" aria-hidden />
      </Btn>
      <Btn title="Chèn cụm ảnh từ album" onClick={() => void insert(handlers.pickAlbum, "activityAlbum", "albumId")}>
        <Images className="size-4" aria-hidden />
      </Btn>
      <Btn title="Chèn câu hỏi nhanh (kho đã duyệt)" onClick={() => void insert(handlers.pickQuiz, "activityQuiz", "questionId")}>
        <CircleHelp className="size-4" aria-hidden />
      </Btn>
      <Btn
        title="Chèn nút dẫn tới bài học / trò chơi"
        onClick={() =>
          c()
            .insertContent({ type: "activityCta", attrs: { label: "Học bài liên quan", href: "/kien-thuc" } })
            .run()
        }
      >
        <MousePointerClick className="size-4" aria-hidden />
      </Btn>
      <span className="mx-1 h-6 w-px bg-line" aria-hidden />
      <Btn title="Hoàn tác (Ctrl+Z)" disabled={!s.undo} onClick={() => c().undo().run()}>
        <Undo2 className="size-4" aria-hidden />
      </Btn>
      <Btn title="Làm lại (Ctrl+Y)" disabled={!s.redo} onClick={() => c().redo().run()}>
        <Redo2 className="size-4" aria-hidden />
      </Btn>
    </div>
  );
}

export function RichEditor({ initial, onChange, handlers }: { initial: DocNode[]; onChange: (blocks: DocNode[]) => void; handlers: InsertHandlers }) {
  const [words, setWords] = useState(0);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: false, linkOnPaste: false, isAllowedUri: (url) => hrefOk(url) },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Viết nội dung bài ở đây… (chọn chữ để định dạng; nút ảnh / video ở thanh trên)" }),
      ActivityImage,
      ActivityVideo,
      ActivityCta,
      ActivityQuiz,
      ActivityAlbum,
    ],
    content: { type: "doc", content: initial.length ? initial : [{ type: "paragraph" }] },
    immediatelyRender: true,
    onUpdate: ({ editor: e }) => {
      onChange((e.getJSON().content ?? []) as DocNode[]);
      setWords(e.getText().match(/\S+/g)?.length ?? 0);
    },
    onCreate: ({ editor: e }) => setWords(e.getText().match(/\S+/g)?.length ?? 0),
  });
  useEffect(() => () => editor?.destroy(), [editor]);
  if (!editor) return null;
  return (
    <div className="activity-editor overflow-hidden rounded-2xl border border-line bg-white">
      <Toolbar editor={editor} handlers={handlers} />
      <EditorContent editor={editor} />
      <p className="border-t border-line px-4 py-2 text-xs text-muted">Số chữ: {words}</p>
    </div>
  );
}
