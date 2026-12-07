// Từ điển Biển báo QCVN 41 (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Cấm xe đạp": "No bicycles",
  'Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.':
    'To indicate a road closed to bicycles, sign P.110a "No bicycles" is placed. The sign does not prohibit people walking their bicycles.',
  "Cấm xe ba bánh loại không có động cơ": "No non-motorised three-wheelers",
  'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".':
    'To indicate a road closed to non-motorised three-wheelers such as cyclos, pedal carts, etc., sign P.111d "No non-motorised three-wheelers" is placed.',
  "Cấm xe gắn máy": "No mopeds",
  'Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.':
    'To indicate a road closed to mopeds, sign P.111a "No mopeds" is placed. The sign does not apply to bicycles.',
  "Cấm xe máy": "No motorcycles",
  'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.':
    'To indicate a road closed to all motorcycles, except priority vehicles as prescribed, sign P.104 "No motorcycles" is placed. The sign does not prohibit people walking their motorcycles.',
  "Cấm xe ô tô": "No cars",
  'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".':
    'To indicate a road closed to all motor vehicles, including three-wheeled motorcycles with a cargo box, except two-wheeled motorcycles, mopeds and priority vehicles as prescribed, sign P.103a "No cars" is placed.',
  "Bến xe buýt": "Bus stop",
  'Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".':
    'To show where buses stop for passengers to get on and off, sign I.434a "Bus stop" is placed.',
  "Cấm xe ô tô khách": "No coaches",
  "Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt.":
    "To indicate a road closed to passenger coaches, except priority vehicles as prescribed, sign P.107a “No coaches” is placed. This sign does not prohibit buses.",
  "Cấm xe ô tô tải": "No trucks",
  'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.':
    'To indicate a road closed to all trucks, except priority vehicles as prescribed, sign P.106a "No trucks" is placed. The prohibition also applies to tractors and special-purpose machines entering the section with sign P.106a.',
  "Cấm xe sơ-mi rơ-moóc": "No semi-trailers",
  'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".':
    'To indicate a road closed to all semi-trailer vehicles and vehicles towing trailers, except priority vehicles as prescribed (in semi-trailer form or towing a trailer), sign P.108a "No semi-trailers" is placed.',
  "Cấm xe ô tô và xe máy": "No cars or motorcycles",
  'Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".':
    'To indicate a road closed to all motor vehicles and motorcycles, except priority vehicles as prescribed, sign P.105 "No cars or motorcycles" is placed.',
  "Cấm xe ô tô khách và xe ô tô tải": "No coaches or trucks",
  'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".':
    'To indicate a road closed to passenger coaches and all trucks, including tractors and special-purpose machines, except priority vehicles as prescribed, sign P.107 "No coaches or trucks" is placed.',
  "Biển số {so} – {ten}": "Sign {so} – {ten}",
};
export default dict;
