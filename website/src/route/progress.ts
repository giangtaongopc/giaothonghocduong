// Ghi nhớ trạm đã hoàn thành trên máy học sinh (tiện ích – không phải điểm số; mất cũng không sao).
const KEY = "duong-den-truong:xong";

export function readDone(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

export function markDone(id: string) {
  try {
    const s = readDone();
    s.add(id);
    localStorage.setItem(KEY, JSON.stringify([...s]));
  } catch {
    // trình duyệt chặn lưu trữ – bỏ qua
  }
}
