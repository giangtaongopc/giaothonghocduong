// Từ điển Biển báo QCVN 41 (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Cấm xe đạp": "禁止自行车",
  'Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.':
    "为表示道路禁止自行车通行，设置P.110a号“禁止自行车”标志。该标志不禁止推行自行车的人。",
  "Cấm xe ba bánh loại không có động cơ": "禁止无动力三轮车",
  'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".':
    "为表示道路禁止三轮人力车、脚踏拖车等无动力三轮车通行，设置P.111d号“禁止无动力三轮车”标志。",
  "Cấm xe gắn máy": "禁止轻便摩托车",
  'Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.':
    "为表示道路禁止轻便摩托车通行，设置P.111a号“禁止轻便摩托车”标志。该标志对自行车无效。",
  "Cấm xe máy": "禁止摩托车",
  'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.':
    "为表示道路禁止各类摩托车通行（依规定的优先车辆除外），设置P.104号“禁止摩托车”标志。该标志不禁止推行摩托车的人。",
  "Cấm xe ô tô": "禁止汽车",
  'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".':
    "为表示道路禁止各类机动车（包括带车厢的三轮摩托车）通行（两轮摩托车、轻便摩托车及依规定的优先车辆除外），设置P.103a号“禁止汽车”标志。",
  "Bến xe buýt": "公交车站",
  'Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".': "为指示公交车停靠供乘客上下车的地点，设置I.434a号“公交车站”标志。",
  "Cấm xe ô tô khách": "禁止客车",
  "Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt.":
    "为表示道路禁止载客汽车通行（依规定的优先车辆除外），设置P.107a号“禁止客车”标志。该标志不禁止公交车。",
  "Cấm xe ô tô tải": "禁止货车",
  'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.':
    "为表示道路禁止各类货车通行（依规定的优先车辆除外），设置P.106a号“禁止货车”标志。该标志对驶入设有P.106a号标志路段的拖拉机和专用机械同样有效。",
  "Cấm xe sơ-mi rơ-moóc": "禁止半挂车",
  'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".':
    "为表示道路禁止各类半挂车及牵引挂车的车辆通行（依规定的优先车辆除外，含半挂车形式或牵引挂车的），设置P.108a号“禁止半挂车”标志。",
  "Cấm xe ô tô và xe máy": "禁止汽车和摩托车",
  'Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".':
    "为表示道路禁止各类机动车和摩托车通行（依规定的优先车辆除外），设置P.105号“禁止汽车和摩托车”标志。",
  "Cấm xe ô tô khách và xe ô tô tải": "禁止客车和货车",
  'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".':
    "为表示道路禁止载客汽车和各类货车（包括拖拉机和专用机械）通行（依规定的优先车辆除外），设置P.107号“禁止客车和货车”标志。",
  "Biển số {so} – {ten}": "标志{so} – {ten}",
};
export default dict;
