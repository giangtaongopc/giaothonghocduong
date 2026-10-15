// Chạy MỌI migration trong supabase/migrations trên PGlite (Postgres chạy trong Node). Phần riêng của Supabase
// (các role của API kèm quyền mặc định Supabase tự cấp cho bảng / hàm mới, auth.uid() / auth.jwt() đọc JWT như
// PostgREST, realtime.messages / topic() / send(), pg_cron, storage) được giả lập trong supabase-stubs.sql.
// Dùng cho test quyền (RLS) – không cần mạng, không đụng database thật.
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const MIGRATIONS_DIR = fileURLToPath(new URL("../migrations/", import.meta.url));
const STUBS_FILE = fileURLToPath(new URL("./supabase-stubs.sql", import.meta.url));


export type Who = "anon" | "service" | { id: string; aal?: "aal1" | "aal2" };

export interface Result<T> {
  rows?: T[];
  error?: string;
}

export function migrationFiles(): string[] {
  return readdirSync(MIGRATIONS_DIR)
    .filter((f) => /^\d{3}_.*\.sql$/.test(f))
    .sort();
}

export function readMigration(file: string): string {
  // pg_cron không có trong PGlite – lịch chạy được giả lập bằng bảng cron.job
  return readFileSync(`${MIGRATIONS_DIR}${file}`, "utf8").replace(/create extension if not exists pg_cron;/g, "");
}

export class TestDb {
  readonly pg: PGlite;

  private constructor(pg: PGlite) {
    this.pg = pg;
  }

  /** Database mới đã chạy toàn bộ migration. */
  static async create(): Promise<TestDb> {
    const pg = new PGlite({ extensions: { pgcrypto } });
    await pg.exec(readFileSync(STUBS_FILE, "utf8"));
    for (const f of migrationFiles()) {
      try {
        await pg.exec(readMigration(f));
      } catch (e) {
        throw new Error(`Migration ${f} lỗi: ${(e as Error).message}`);
      }
    }
    return new TestDb(pg);
  }

  /** Chạy bằng quyền chủ database (như SQL Editor / hàm security definer). */
  async su<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return (await this.pg.query<T>(sql, params)).rows;
  }

  /** Chạy như một client gọi qua API: anon, service_role, hoặc người dùng đã đăng nhập (JWT có sub, aal). */
  async as<T = Record<string, unknown>>(
    who: Who,
    sql: string,
    params: unknown[] = [],
    opts: { topic?: string; headers?: Record<string, string> } = {},
  ): Promise<Result<T>> {
    const claims =
      who === "anon"
        ? { role: "anon" }
        : who === "service"
          ? { role: "service_role" }
          : { sub: who.id, role: "authenticated", aal: who.aal ?? "aal1" };
    const role = who === "anon" ? "anon" : who === "service" ? "service_role" : "authenticated";
    await this.pg.exec("reset role");
    // request.headers: PostgREST đưa header HTTP (vd. cf-connecting-ip – IP người gọi) vào đây
    await this.pg.query(
      "select set_config('request.jwt.claims', $1, false), set_config('realtime.topic', $2, false), set_config('request.headers', $3, false)",
      [JSON.stringify(claims), opts.topic ?? "", JSON.stringify(opts.headers ?? {})],
    );
    await this.pg.exec(`set role ${role}`);
    try {
      return { rows: (await this.pg.query<T>(sql, params)).rows };
    } catch (e) {
      return { error: (e as Error).message };
    } finally {
      await this.pg.exec("reset role");
      await this.pg.query("select set_config('request.jwt.claims', '', false), set_config('realtime.topic', '', false), set_config('request.headers', '', false)");
    }
  }

  /** Tạo tài khoản Auth + hồ sơ. */
  async user(email: string, role: "student" | "teacher" | "admin" | "super_admin", displayName: string): Promise<string> {
    const [u] = await this.su<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email]);
    await this.su("insert into public.profiles (id, display_name, role) values ($1, $2, $3)", [u.id, displayName, role]);
    return u.id;
  }
}
