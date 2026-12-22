// TỰ SINH bởi scripts/gen_dieu27.ts từ src/vanBanLuat/data/luat-36-2024.json (đã sửa theo Luật 118/2025/QH15) – KHÔNG sửa tay.
// Điều 27 "Xe ưu tiên", Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 – trích nguyên văn từng đoạn.
// Test dieu27.test.ts so khớp từng chữ với kho văn bản luật. Dùng cho Phần 3 chế độ thi đấu (thứ tự & chức năng xe ưu tiên).

export const DIEU27_DOCUMENT = "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15";
export const DIEU27_ARTICLE = "Điều 27";
export const DIEU27_TITLE = "Xe ưu tiên";

export interface Dieu27Clause {
  /** Số khoản. */
  no: number;
  /** Nguyên văn khoản (đã bỏ số thứ tự "2. "). */
  text: string;
  /** Các điểm a), b)… – nguyên văn, đã bỏ chữ cái đầu. */
  points: readonly { letter: string; text: string }[];
}

export const DIEU27_CLAUSES: readonly Dieu27Clause[] = [
  {
    "no": 1,
    "text": "Xe ưu tiên gồm xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy; xe của lực lượng quân sự, công an và kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường; xe cứu thương đi làm nhiệm vụ cấp cứu; xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật; đoàn xe tang.",
    "points": []
  },
  {
    "no": 2,
    "text": "Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:",
    "points": [
      {
        "letter": "a",
        "text": "Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;"
      },
      {
        "letter": "b",
        "text": "Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;"
      },
      {
        "letter": "c",
        "text": "Xe cứu thương đi làm nhiệm vụ cấp cứu;"
      },
      {
        "letter": "d",
        "text": "Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;"
      },
      {
        "letter": "đ",
        "text": "Đoàn xe tang."
      }
    ]
  },
  {
    "no": 3,
    "text": "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:",
    "points": [
      {
        "letter": "a",
        "text": "Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;"
      },
      {
        "letter": "b",
        "text": "Xe của lực lượng công an, quân sự, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;"
      },
      {
        "letter": "c",
        "text": "Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật có đèn nhấp nháy màu xanh."
      }
    ]
  },
  {
    "no": 4,
    "text": "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này không bị hạn chế tốc độ; được phép đi không phụ thuộc vào tín hiệu đèn giao thông, đi vào đường ngược chiều, các đường khác có thể đi được; riêng đối với đường cao tốc, chỉ được đi ngược chiều trên làn dừng xe khẩn cấp; phải tuân theo hiệu lệnh của người điều khiển giao thông, biển báo hiệu tạm thời.",
    "points": []
  },
  {
    "no": 5,
    "text": "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.",
    "points": []
  },
  {
    "no": 6,
    "text": "Chính phủ quy định về quản lý, lắp đặt, sử dụng thiết bị phát tín hiệu của xe ưu tiên và trình tự, thủ tục cấp mới, cấp lại và thu hồi giấy phép sử dụng thiết bị phát tín hiệu của xe ưu tiên.",
    "points": []
  },
  {
    "no": 7,
    "text": "Bộ trưởng Bộ Công an quy định các đoàn trong nước và khách nước ngoài đến Việt Nam có bố trí xe Cảnh sát giao thông dẫn đường; quy định quy trình dẫn đường của Cảnh sát giao thông đối với các đoàn trong nước và khách nước ngoài đến Việt Nam.",
    "points": []
  }
];

/**
 * Thứ tự ưu tiên khi qua đường giao nhau (khoản 2): mức 1 = được đi trước nhất.
 * Mỗi điểm có thể gồm nhiều nhóm xe CÙNG mức – tách theo dấu ";" của nguyên văn.
 */
export const PRIORITY_LEVELS: readonly { level: number; point: string; groups: readonly string[] }[] = [
  {
    "level": 1,
    "point": "a",
    "groups": [
      "Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy"
    ]
  },
  {
    "level": 2,
    "point": "b",
    "groups": [
      "Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp",
      "đoàn xe có xe Cảnh sát giao thông dẫn đường"
    ]
  },
  {
    "level": 3,
    "point": "c",
    "groups": [
      "Xe cứu thương đi làm nhiệm vụ cấp cứu"
    ]
  },
  {
    "level": 4,
    "point": "d",
    "groups": [
      "Xe hộ đê đi làm nhiệm vụ",
      "xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật"
    ]
  },
  {
    "level": 5,
    "point": "đ",
    "groups": [
      "Đoàn xe tang"
    ]
  }
];

/** Màu tín hiệu đèn ưu tiên (khoản 3) – cụm "màu …" lấy nguyên văn từ cuối mỗi điểm. */
export const PRIORITY_SIGNALS: readonly { point: string; color: string }[] = [
  {
    "point": "a",
    "color": "màu đỏ"
  },
  {
    "point": "b",
    "color": "màu xanh và đỏ"
  },
  {
    "point": "c",
    "color": "màu xanh"
  }
];
