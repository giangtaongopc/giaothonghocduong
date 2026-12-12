// Gọi xe theo góc nhìn của bạn ("bạn (A)", "xe con bên trái bạn (B)") – dùng chung cho các thẻ dựng từ cấu hình Tự dựng
// ngã tư (Ví dụ của luật, Tình huống của bạn). Trang Tự dựng ngã tư có bản riêng cùng cách gọi.
import type { Scene } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { KINDS, LETTERS, REL_PHRASE, type VehCfg } from "./builderModel";
import type { Rename, YieldText } from "./yieldText";

export function relNames(scene: Scene, veh: readonly VehCfg[], yt: YieldText): { rename: Rename; nameOf: (id: string) => string } {
  const { tx } = yt;
  const rename: Rename = (label) => {
    const v = scene.vehicles.find((x) => x.label === label);
    const c = v && veh[Number(v.id.slice(1)) - 1];
    if (!v || !c) return undefined;
    const chu = LETTERS[Number(v.id.slice(1)) - 1];
    if (c.rel === "ban") return tx("bạn ({chu})", { chu });
    const xe = tx(KINDS.find((k) => k.v === c.kind)!.t);
    return tx("{xe} {vitri} ({chu})", { xe: xe.charAt(0).toLocaleLowerCase("vi") + xe.slice(1), vitri: tx(REL_PHRASE[c.rel]), chu });
  };
  const nameOf = (id: string) => {
    const label = scene.vehicles.find((v) => v.id === id)?.label ?? id;
    return rename(label) ?? yt.vehicle(label);
  };
  return { rename, nameOf };
}
