// Câu dịch có định dạng: "Xem <b>điểm mù</b> và <l>trang này</l>" – mỗi thẻ một chữ cái, thay bằng phần tử React tương ứng.
// Không lồng thẻ; thẻ không có trong `tags` thì giữ chữ bên trong. Không dùng innerHTML (an toàn với nội dung dịch).
import { Fragment, type ReactNode } from "react";

type TagFn = (children: string) => ReactNode;

const B: TagFn = (c) => <strong>{c}</strong>;

export function Rich({ text, tags = {} }: { text: string; tags?: Record<string, TagFn> }) {
  const all: Record<string, TagFn> = { b: B, ...tags };
  const out: ReactNode[] = [];
  const re = /<(\w)>([\s\S]*?)<\/\1>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const fn = all[m[1]];
    out.push(<Fragment key={m.index}>{fn ? fn(m[2]) : m[2]}</Fragment>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Bỏ thẻ – dùng cho aria-label, title, test. */
export const plain = (text: string) => text.replace(/<\/?\w>/g, "");
