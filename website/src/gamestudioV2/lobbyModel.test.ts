import { describe, expect, it } from "vitest";
import { AVATARS, START_OPTIONS, V2_LOBBY, initialPreparation } from "./lobbyModel";

describe("GameStudio V2 lobby", () => {
  it("có ba bước khởi đầu xác định và không phụ thuộc màn Hành trình cũ", () => {
    expect(V2_LOBBY.place).toBe("Phố đi bộ Nguyễn Huệ");
    expect(V2_LOBBY.missions).toEqual(["Chuẩn bị an toàn", "Đi đến trường", "Quan sát giao thông"]);
  });

  it("khởi tạo chuẩn bị tất định với avatar, phương tiện và mũ bảo hiểm hợp lệ", () => {
    const prep = initialPreparation();
    expect(AVATARS.some((x) => x.id === prep.avatar)).toBe(true);
    expect(AVATARS.map((x) => x.model)).toEqual(["male", "female"]);
    expect(START_OPTIONS.some((x) => x.id === prep.option)).toBe(true);
    expect(prep.helmet).toBe(false);
    expect(prep.helmetStrapped).toBe(false);
    expect(prep.tiresChecked).toBe(false);
    expect(prep.brakesChecked).toBe(false);
    expect(prep.bellOrLightsChecked).toBe(false);
  });
});
