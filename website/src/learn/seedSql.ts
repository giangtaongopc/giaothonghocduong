// Phần SQL dữ liệu gốc của migration 042 (sinh từ code – scripts/gen_learn_seed.ts ghi vào, test so khớp).
//  * learn_refs: thay toàn bộ bằng danh mục trong code (mã luật / biển / cảnh… chỉ đổi khi code đổi).
//  * learn_items: mục có sẵn – thêm nếu chưa có; nếu có rồi cập nhật cột seed (bản gốc). Mục quản trị CHƯA sửa (data = bản gốc
//    cũ) thì data theo bản gốc mới; mục đã sửa thì KHÔNG ghi đè chữ quản trị.
import { codeItems, codeRefs } from "./codeContent";

/** Một mục / mã trên một dòng – diff dễ đọc khi nội dung trong code đổi. */
function lines(rows: unknown[]): string {
  return "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]";
}

export function seedSql(): string {
  const refs = lines(codeRefs());
  const items = lines(codeItems());
  if (refs.includes("$seed$") || items.includes("$seed$")) throw new Error("Nội dung chứa $seed$");
  return `with r as (select * from jsonb_to_recordset($seed$${refs}$seed$::jsonb) as x(kind text, key text, label text)),
del as (delete from public.learn_refs t where not exists (select 1 from r where r.kind = t.kind and r.key = t.key))
insert into public.learn_refs (kind, key, label) select kind, key, label from r
on conflict (kind, key) do update set label = excluded.label;

insert into public.learn_items as t (kind, id, parent, ord, data, seed, builtin, published)
select x.kind, x.id, x.parent, x.ord, x.data, x.data, true, true
  from jsonb_to_recordset($seed$${items}$seed$::jsonb) as x(kind text, id text, parent text, ord smallint, data jsonb)
on conflict (kind, id) do update
  set data = case when t.data is not distinct from t.seed then excluded.data else t.data end, seed = excluded.seed, builtin = true;
`;
}
