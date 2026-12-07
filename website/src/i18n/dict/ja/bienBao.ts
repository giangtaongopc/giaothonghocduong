// Từ điển Biển báo QCVN 41 (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Cấm xe đạp": "自転車通行止め",
  'Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.':
    "自転車の通行を禁止する道路を示すため、P.110a「自転車通行止め」標識を設置する。この標識は自転車を押して歩く人を禁止しない。",
  "Cấm xe ba bánh loại không có động cơ": "原動機のない三輪車通行止め",
  'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".':
    "シクロ、足こぎ荷車などの原動機のない三輪車の通行を禁止する道路を示すため、P.111d「原動機のない三輪車通行止め」標識を設置する。",
  "Cấm xe gắn máy": "原動機付二輪車通行止め",
  'Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.':
    "原動機付二輪車の通行を禁止する道路を示すため、P.111a「原動機付二輪車通行止め」標識を設置する。この標識は自転車には適用されない。",
  "Cấm xe máy": "オートバイ通行止め",
  'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.':
    "規定による優先車両を除き、すべてのオートバイの通行を禁止する道路を示すため、P.104「オートバイ通行止め」標識を設置する。この標識はオートバイを押して歩く人を禁止しない。",
  "Cấm xe ô tô": "自動車通行止め",
  'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".':
    "荷台付き三輪オートバイを含むすべての動力車両の通行を禁止する道路を示すため（二輪オートバイ、原動機付二輪車および規定による優先車両を除く）、P.103a「自動車通行止め」標識を設置する。",
  "Bến xe buýt": "バス停",
  'Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".':
    "乗客が乗り降りするためにバスが停車する場所を案内するため、I.434a「バス停」標識を設置する。",
  "Cấm xe ô tô khách": "旅客自動車通行止め",
  "Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt.":
    "規定による優先車両を除き、旅客自動車の通行を禁止する道路を示すため、P.107a「旅客自動車通行止め」標識を設置する。この標識は路線バスを禁止しない。",
  "Cấm xe ô tô tải": "貨物自動車通行止め",
  'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.':
    "規定による優先車両を除き、すべての貨物自動車の通行を禁止する道路を示すため、P.106a「貨物自動車通行止め」標識を設置する。この禁止はP.106a標識のある区間に入るトラクターおよび特殊作業機械にも適用される。",
  "Cấm xe sơ-mi rơ-moóc": "セミトレーラー通行止め",
  'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".':
    "規定による優先車両（セミトレーラー型またはトレーラーをけん引するもの）を除き、すべてのセミトレーラーおよびトレーラーをけん引する車両の通行を禁止する道路を示すため、P.108a「セミトレーラー通行止め」標識を設置する。",
  "Cấm xe ô tô và xe máy": "自動車・オートバイ通行止め",
  'Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".':
    "規定による優先車両を除き、すべての動力車両およびオートバイの通行を禁止する道路を示すため、P.105「自動車・オートバイ通行止め」標識を設置する。",
  "Cấm xe ô tô khách và xe ô tô tải": "旅客自動車・貨物自動車通行止め",
  'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".':
    "規定による優先車両を除き、旅客自動車およびすべての貨物自動車（トラクター・特殊作業機械を含む）の通行を禁止する道路を示すため、P.107「旅客自動車・貨物自動車通行止め」標識を設置する。",
  "Biển số {so} – {ten}": "標識{so} — {ten}",
};
export default dict;
