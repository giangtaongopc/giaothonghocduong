import type { ReviewMap } from "./acceptance";

/**
 * Phiếu chấm của Claude cho /game-3d-lab – Claude ghi vào tệp này sau khi xem bản mẫu Codex bằng Playwright (ảnh + video),
 * kèm đường dẫn bằng chứng trong `note`. Chỉ là ĐỀ XUẤT; kết luận cuối do chủ dự án chấm trên trang.
 */
export const CLAUDE_REVIEW: { reviewedAt: string | null; version: string | null; items: ReviewMap } = {
  reviewedAt: null,
  version: null,
  items: {},
};
