// GIỌNG LOA của trung tâm sát hạch (người dùng chốt 21/10): dùng giọng đọc tiếng Việt CÓ SẴN trên máy (Web Speech API) –
// miễn phí, không tệp âm thanh, không lo giấy phép. Máy không có giọng tiếng Việt thì im lặng (lời loa vẫn hiện bằng chữ).

let voice: SpeechSynthesisVoice | null = null;

function pick(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  voice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().replace("_", "-").startsWith("vi")) ?? null;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  pick();
  window.speechSynthesis.addEventListener?.("voiceschanged", pick);
}

/** Máy có giọng đọc tiếng Việt không */
export const hasVietnameseVoice = () => {
  if (!voice) pick();
  return voice !== null;
};

/** Đọc lời loa (ngắt câu đang đọc dở). Trả về false nếu không đọc được. */
export function speak(text: string, muted = false): boolean {
  if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  if (!voice) pick();
  if (!voice) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch {
    /* không bắt buộc */
  }
}
