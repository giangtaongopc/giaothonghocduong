// Vai trò tài khoản – tách khỏi api.ts để khung trang (Layout) dùng được mà không kéo thư viện Supabase vào lượt tải đầu.
export type Role = "student" | "teacher" | "admin" | "super_admin";

export const isAdminRole = (r: Role | null | undefined) => r === "admin" || r === "super_admin";
export const isStaffRole = (r: Role | null | undefined) => r === "teacher" || isAdminRole(r);
