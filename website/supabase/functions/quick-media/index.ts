// supabase/functions/quick-media/index.ts
// Đường dẫn hình / video (Cloudflare R2, ký có hạn 15 phút) cho màn hình Chơi nhanh – người chơi không cần đăng nhập.
//   POST { kind: "solo" | "host" | "player", id, ticket } → { urls: { media_id: url }, expires_in }
//
// SECURITY:
// - Hàm SQL quick_media_ids kiểm vé (băm) và chỉ trả media của câu ĐANG hiện trên màn hình đó (mảnh biển đã mở, hình
//   nguyên biển chỉ khi câu đã đóng) – giống contest-media/round_media của Giải đấu.
// - Không log vé. Deploy với --no-verify-jwt.

import { createClient } from "npm:@supabase/supabase-js@2";
import { AwsClient } from "npm:aws4fetch@1.0.20";
import { z } from "npm:zod@3";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGINS = parseOrigins(Deno.env.get("ALLOWED_ORIGIN") ?? "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const R2_ACCOUNT_ID = (Deno.env.get("R2_ACCOUNT_ID") ?? "").trim();
const R2_ACCESS_KEY_ID = (Deno.env.get("R2_ACCESS_KEY_ID") ?? "").trim();
const R2_SECRET_ACCESS_KEY = (Deno.env.get("R2_SECRET_ACCESS_KEY") ?? "").trim();
const R2_BUCKET = (Deno.env.get("R2_BUCKET") ?? "").trim();
const VIEW_TTL_SEC = 15 * 60;

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const Body = z.object({
  kind: z.enum(["solo", "host", "player"]),
  id: z.string().uuid(),
  ticket: z.string().regex(/^[0-9a-f]{64}$/),
}).strict();

const r2 = R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET
  ? new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: "s3", region: "auto" })
  : null;

async function signedGet(key: string): Promise<string> {
  const url = new URL(`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${key}`);
  url.searchParams.set("X-Amz-Expires", String(VIEW_TTL_SEC));
  const signed = await r2!.sign(new Request(url, { method: "GET" }), { aws: { signQuery: true } });
  return signed.url;
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

Deno.serve(withCors(ALLOWED_ORIGINS, async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!originAllowed(req.headers.get("origin"), ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json(400, { error: "invalid_body" });
  }
  const anon = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false } });
  const { data: allowed, error } = await anon.rpc("quick_media_ids", { p_kind: body.kind, p_id: body.id, p_ticket: body.ticket });
  if (error) return json(403, { error: "forbidden" });
  const ids = (allowed as string[] | null) ?? [];
  if (ids.length === 0) return json(200, { urls: {}, expires_in: VIEW_TTL_SEC });
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const { data: rows, error: e2 } = await admin.from("contest_media").select("id, storage, path").in("id", ids);
  if (e2) {
    console.error("media lookup failed", e2.code);
    return json(500, { error: "server_error" });
  }
  const urls: Record<string, string> = {};
  for (const r of rows ?? []) {
    if (r.storage === "r2") {
      if (r2) urls[r.id] = await signedGet(r.path);
    } else urls[r.id] = `/${r.path}`;
  }
  return json(200, { urls, expires_in: VIEW_TTL_SEC });
}));
