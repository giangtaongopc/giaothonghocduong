// Từ điển Thoát Điểm Mù – nhóm 12 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh.":
    "많은 비, 큰 차 바퀴에서 튀는 물, 젖은 헬멧 유리가 두 바퀴 차 운전자의 시야를 떨어뜨립니다.",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ ướt làm người đi xe hai bánh chỉ nhìn được rất gần. Xe phía trước có thể phanh hay dừng mà người phía sau không kịp nhận ra. Giảm tốc, giãn khoảng cách và bật đèn giúp có thêm thời gian phản ứng và để người khác thấy mình.":
    "많은 비와 큰 바퀴에서 튀는 물, 젖은 헬멧 유리 때문에 두 바퀴 차 운전자는 아주 가까운 곳만 볼 수 있습니다. 앞차가 브레이크를 잡거나 멈춰도 뒷사람은 제때 알아차리지 못할 수 있습니다. 속도를 줄이고, 간격을 벌리고, 등을 켜면 반응할 시간이 늘고 다른 사람도 나를 볼 수 있습니다.",
  "Đi nhanh dưới mưa lớn, bám đuôi xe trước.": "많은 비 속에서 빠르게 달리며 앞차 뒤에 바짝 붙기.",
  "Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "비와 노면에 맞게 속도를 줄이고, 거리를 늘리고, 알맞은 등을 켜세요. 잘 보이지 않으면 안전한 곳에 멈추세요.",
  "Mưa lớn, kính mũ ướt nhòe mà bạn vẫn chạy ≈ 40 km/h, bám đuôi xe tải chỉ 8 m, không bật đèn. Bụi nước từ bánh xe tải trắng xóa nên bạn không thấy đèn phanh. Xe tải dừng nhường người đi bộ, bạn nhận ra thì đã quá gần, đường ướt phanh không kịp.":
    "비가 많이 와 헬멧 유리가 흐릿한데도 나는 ≈ 40 km/h로 달리며 트럭 뒤 8 m에 바짝 붙고, 등도 켜지 않는다. 트럭 바퀴의 물보라가 하얗게 퍼져 브레이크등이 보이지 않는다. 트럭이 보행자에게 양보하려고 멈추고, 알아차렸을 때는 너무 가까워 젖은 도로에서 브레이크가 늦다.",
  "Bạn bật đèn chiếu gần, giảm còn ≈ 25 km/h và lùi ra xa khỏi đám bụi nước sau xe tải nên nhìn được xa hơn. Thấy xe tải dừng, bạn phanh êm, dừng cách một khoảng rồi mới đi tiếp. Mưa to tới mức không còn nhìn rõ thì tìm chỗ an toàn dừng lại.":
    "나는 하향등을 켜고 ≈ 25 km/h로 줄이며 트럭 뒤 물보라에서 멀리 물러나 더 멀리 볼 수 있다. 트럭이 멈추는 것을 보고 부드럽게 브레이크를 잡아 간격을 두고 멈춘 뒤 다시 간다. 잘 보이지 않을 만큼 비가 많이 오면 안전한 곳을 찾아 멈춘다.",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh dưới mưa lớn, bám đuôi xe trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "많은 비, 큰 차 바퀴에서 튀는 물, 젖은 헬멧 유리가 두 바퀴 차 운전자의 시야를 떨어뜨립니다. 위험의 원인은 날씨나 빛 때문에 잘 보이지 않는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “많은 비 속에서 빠르게 달리며 앞차 뒤에 바짝 붙기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp điện lưu thông dưới mưa, ô tô lớn bắn nước.": "빗속을 달리는 오토바이와 전기자전거, 물을 튀기는 큰 차.",
  "Đường đô thị hoặc quốc lộ dưới mưa nặng hạt, mặt đường có nước.": "많은 비가 내리는 도시 도로나 국도로, 노면에 물이 있습니다.",
  "Xe máy người chơi; xe tải phía trước bắn nước; phương tiện đi cùng chiều.": "플레이어의 오토바이, 앞에서 물을 튀기는 트럭, 같은 방향으로 달리는 차.",
  "Giả định: Có thể thưa vì mưa nhưng các xe bị giảm khoảng cách phát hiện và khoảng phanh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 비 때문에 차가 적을 수 있지만, 발견하는 거리와 제동거리가 모두 나빠집니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: P.127 theo đoạn đường; W.222a nếu nơi có nguy cơ trơn trượt; không cần biển mưa.":
    "어울릴 수 있는 표지: P.127은 구간에 따르고, 미끄러질 위험이 있는 곳이면 W.222a. 비 표지는 필요 없습니다.",
  "Nước trên kính mũ và bụi nước sau xe tải cùng gây mất hình ảnh; giảm tốc, tăng khoảng cách, dừng chỗ an toàn nếu không thấy rõ. Phương án an toàn đề xuất: Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "헬멧 유리의 물과 트럭 뒤 물보라가 함께 시야를 빼앗습니다. 속도를 줄이고, 거리를 늘리고, 잘 보이지 않으면 안전한 곳에 멈추세요. 제안하는 안전한 방법: 비와 노면에 맞게 속도를 줄이고, 거리를 늘리고, 알맞은 등을 켜세요. 잘 보이지 않으면 안전한 곳에 멈추세요.",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường.":
    "아침이나 오후에 정면으로 비치는 햇빛에 운전자가 눈이 부셔, 도로의 보행자와 자전거를 알아차리기 어렵습니다.",
  "Nắng thấp chiếu thẳng vào mắt làm tài xế gần như không thấy người đi bộ và xe đạp trong vùng chói. Người đi đường thì tưởng tài xế đã thấy mình. Giảm tốc, hạ tấm chắn nắng và giữ kính sạch giúp tài xế có thời gian phát hiện người phía trước.":
    "낮은 햇빛이 눈에 바로 들어와 운전자는 눈부신 구역의 보행자와 자전거를 거의 볼 수 없습니다. 도로 위의 사람은 운전자가 이미 자기를 보았다고 생각합니다. 속도를 줄이고, 햇빛 가리개를 내리고, 유리를 깨끗이 하면 앞사람을 발견할 시간이 생깁니다.",
  "Tiếp tục tăng tốc khi nắng thấp làm chói mắt.": "낮은 햇빛에 눈이 부신데도 계속 속도 높이기.",
  "Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "속도를 줄이고, 햇빛 가리개를 알맞게 쓰고, 유리를 깨끗이 하세요. 충분히 보이지 않으면 안전한 곳에 멈추세요.",
  "Sáng sớm, bạn lái ô tô về hướng đông, mặt trời thấp chiếu thẳng vào mắt. Bạn vẫn giữ ≈ 40 km/h. Người đi bộ đang qua đường trên vạch kẻ chìm trong vùng chói, còn họ thì tưởng bạn đã thấy mình. Tới khi bạn nhận ra, xe chỉ còn cách hơn chục mét.":
    "이른 아침, 나는 동쪽으로 운전하고 낮은 해가 눈에 바로 비친다. 그래도 ≈ 40 km/h를 유지한다. 횡단보도를 건너는 보행자는 눈부심에 묻히고, 내가 이미 보았다고 생각한다. 알아차렸을 때는 차와의 거리가 십몇 미터뿐이다.",
  "Vừa bị chói, bạn giảm tốc ngay và hạ tấm chắn nắng. Đi chậm ≈ 22 km/h, bạn thấy người đi bộ từ xa, dừng trước vạch chờ họ sang hẳn rồi mới đi. Kính lái sạch cũng giúp đỡ chói hơn.":
    "눈이 부시자마자 나는 속도를 줄이고 햇빛 가리개를 내린다. ≈ 22 km/h로 천천히 가니 멀리서 보행자가 보이고, 횡단보도 앞에 멈춰 다 건널 때까지 기다린 뒤 간다. 깨끗한 앞유리도 눈부심을 줄여 준다.",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp tục tăng tốc khi nắng thấp làm chói mắt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "아침이나 오후에 정면으로 비치는 햇빛에 운전자가 눈이 부셔, 도로의 보행자와 자전거를 알아차리기 어렵습니다. 위험의 원인은 날씨나 빛 때문에 잘 보이지 않는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “낮은 햇빛에 눈이 부신데도 계속 속도 높이기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô hoặc xe máy đi về hướng nắng thấp; xe đạp và người đi bộ phía trước.": "낮은 햇빛 쪽으로 가는 자동차나 오토바이, 앞쪽의 자전거와 보행자.",
  "Đường đông–tây buổi sáng sớm hoặc chiều, hướng mặt trời ngay đường nhìn.": "이른 아침이나 오후의 동서 방향 도로로, 해가 시선 정면에 있습니다.",
  "Ô tô đi theo hướng ánh sáng; người đi bộ hoặc xe đạp phía trước.": "빛을 향해 가는 자동차, 앞쪽의 보행자나 자전거.",
  "Giả định: Giờ đi học/ tan làm có thể đông; góc nắng thấp làm vật nhỏ mất tương phản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 등교나 퇴근 시간에 붐빌 수 있습니다. 낮은 햇빛 때문에 작은 물체의 명암 차이가 사라집니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.224/W.225 tại nơi thích hợp; P.127 tùy tuyến; không có biển nắng chói phổ thông.":
    "어울릴 수 있는 표지: 알맞은 곳에는 W.224/W.225, P.127은 도로에 따릅니다. 햇빛 눈부심을 알리는 일반 표지는 없습니다.",
  "Chói do nắng thấp khiến người đi bộ tối thành bóng; giảm tốc và làm sạch kính, không chỉ nhìn vào vùng sáng. Phương án an toàn đề xuất: Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "낮은 햇빛에 보행자가 어두운 그림자가 됩니다. 속도를 줄이고 유리를 깨끗이 하며, 밝은 곳만 보지 마세요. 제안하는 안전한 방법: 속도를 줄이고, 햇빛 가리개를 알맞게 쓰고, 유리를 깨끗이 하세요. 충분히 보이지 않으면 안전한 곳에 멈추세요.",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát.":
    "맞은편 차가 강한 상향등을 켜 두 바퀴 차 운전자가 잠시 볼 수 없게 됩니다.",
  "Đèn pha xe ngược chiều làm người đi xe hai bánh lóa mắt trong vài giây, mọi thứ ngoài luồng sáng như biến mất. Trong lúc đó người đi bộ hay vật cản ven đường hoàn toàn bị che. Chuyển đèn chiếu gần, giảm tốc và nhìn theo vạch hoặc lề phải thay vì nhìn vào luồng sáng.":
    "맞은편 차의 상향등에 두 바퀴 차 운전자는 몇 초 동안 눈이 부시고, 빛 밖의 모든 것이 사라진 듯합니다. 그동안 길가의 보행자나 장애물은 완전히 가려집니다. 하향등으로 바꾸고, 속도를 줄이고, 빛이 아니라 노면 선이나 오른쪽 가장자리를 보세요.",
  "Bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng.": "맞은편 차에 상향등을 비추거나 불빛을 똑바로 보기.",
  "Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "규정대로 하향등으로 바꾸고, 속도를 줄이고, 노면 선이나 오른쪽 가장자리를 따라 방향을 지키세요. 볼 수 없으면 멈추세요.",
  "Đêm tối, bạn để đèn chiếu xa rọi vào ô tô ngược chiều, ô tô cũng để đèn pha rọi lại. Bạn nhìn thẳng vào luồng sáng nên lóa mắt, vẫn giữ ≈ 40 km/h và theo phản xạ dạt sang phải. Người đi bộ áo tối đi sát mép đường chỉ hiện ra khi đã ở ngay trước bánh xe.":
    "어두운 밤, 나는 맞은편 자동차에 상향등을 비추고, 그 차도 상향등을 맞비춘다. 불빛을 똑바로 봐서 눈이 부신데도 ≈ 40 km/h를 유지하며 반사적으로 오른쪽으로 붙는다. 길가에 붙어 걷는 어두운 옷의 보행자는 바퀴 바로 앞에 와서야 나타난다.",
  "Thấy ô tô ngược chiều từ xa, bạn chuyển sang đèn chiếu gần, tài xế ô tô cũng hạ đèn theo. Bạn giảm tốc, không nhìn vào luồng sáng mà nhìn theo vạch mép đường bên phải nên thấy người đi bộ. Bạn đi chậm phía sau, ô tô qua hẳn mới xi nhan trái đi vòng qua.":
    "멀리서 맞은편 자동차를 보고 나는 하향등으로 바꾸고, 자동차 운전자도 따라 등을 낮춘다. 나는 속도를 줄이고 불빛 대신 오른쪽 가장자리 선을 보아 보행자를 본다. 그 뒤에서 천천히 가다가 자동차가 다 지나간 뒤 왼쪽 방향지시등을 켜고 돌아서 간다.",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "맞은편 차가 강한 상향등을 켜 두 바퀴 차 운전자가 잠시 볼 수 없게 됩니다. 위험의 원인은 날씨나 빛 때문에 잘 보이지 않는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “맞은편 차에 상향등을 비추거나 불빛을 똑바로 보기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/xe đạp điện đi ban đêm gặp ô tô bật đèn pha ngược chiều.": "밤에 달리다가 상향등을 켠 맞은편 자동차를 만나는 오토바이나 전기자전거.",
  "Đường hai chiều thiếu phân cách, vào tối muộn hoặc sớm tinh mơ.": "중앙분리대가 없는 양방향 도로로, 늦은 밤이나 새벽.",
  "Xe hai bánh; ô tô ngược chiều sử dụng đèn quá chói; người đi bộ có thể bên lề.":
    "두 바퀴 차, 등이 너무 눈부신 맞은편 자동차, 길가에 보행자가 있을 수 있습니다.",
  "Giả định: Lưu lượng vừa/thấp ban đêm, thời gian mất tầm nhìn ngắn nhưng đủ gây va chạm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 밤 교통량은 보통이거나 적습니다. 보이지 않는 시간은 짧지만 충돌하기에 충분합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Vạch tim đường, đèn đường nếu có; không thêm biển chiếu sáng giả.":
    "어울릴 수 있는 표지: 도로 중앙선, 있다면 가로등. 가짜 조명 표지를 더하지 마세요.",
  "Không nhìn trực diện nguồn pha; giảm tốc, giữ phần đường và dừng ở vị trí an toàn khi mất khả năng quan sát. Phương án an toàn đề xuất: Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "상향등 불빛을 똑바로 보지 마세요. 속도를 줄이고, 내 쪽 도로를 지키고, 볼 수 없으면 안전한 자리에 멈추세요. 제안하는 안전한 방법: 규정대로 하향등으로 바꾸고, 속도를 줄이고, 노면 선이나 오른쪽 가장자리를 따라 방향을 지키세요. 볼 수 없으면 멈추세요.",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước.":
    "산길이나 강변도로의 짙은 안개가 앞에서 달리거나 멈춘 차가 보이는 거리를 줄입니다.",
  "Sương mù dày rút ngắn quãng nhìn, xe đang chạy chậm hay đứng yên phía trước chỉ hiện ra khi đã rất gần. Vượt trong sương thì không thấy xe ngược chiều. Giảm tốc, giãn khoảng cách, bật đèn đúng quy định và không vượt để luôn dừng kịp trong quãng nhìn thấy.":
    "짙은 안개는 보이는 거리를 줄여, 앞에서 천천히 가거나 서 있는 차가 아주 가까워져야 나타납니다. 안개 속에서 앞지르면 맞은편 차를 볼 수 없습니다. 속도를 줄이고, 간격을 벌리고, 규정대로 등을 켜고, 앞지르지 말고, 늘 보이는 거리 안에서 멈출 수 있게 하세요.",
  "Đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn.": "안개 속에서 빠르게 달리고, 보이는 거리가 아주 짧은데 앞지르기.",
  "Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "속도를 줄이고, 거리를 늘리고, 규정대로 등을 쓰세요. 시야가 부족하면 앞지르지 말고, 필요하면 안전하게 멈추세요.",
  "Đường đèo sương mù dày, bạn chỉ nhìn được ≈ 20 m mà không bật đèn. Gặp xe tải lên dốc chậm, bạn xi nhan rồi đè vạch liền vượt luôn. Ô tô ngược chiều hiện ra từ trong sương khi hai xe đã quá gần, một bên là xe tải, một bên là hộ lan, không còn chỗ tránh.":
    "안개가 짙은 고갯길에서 나는 ≈ 20 m밖에 볼 수 없는데 등을 켜지 않는다. 천천히 오르는 트럭을 만나 방향지시등을 켜고 실선을 넘어 바로 앞지른다. 맞은편 자동차가 안개에서 나타났을 때는 이미 너무 가깝고, 한쪽은 트럭, 한쪽은 가드레일이라 피할 곳이 없다.",
  "Bạn bật đèn chiếu gần, giảm tốc để luôn dừng kịp trong quãng nhìn thấy. Gặp xe tải chậm, bạn giữ khoảng cách và không vượt. Ít giây sau ô tô ngược chiều hiện ra từ trong sương và đi qua an toàn. Sương quá dày thì tìm chỗ an toàn dừng lại chờ tan bớt.":
    "나는 하향등을 켜고, 늘 보이는 거리 안에서 멈출 수 있게 속도를 줄인다. 느린 트럭 뒤에서 거리를 두고 앞지르지 않는다. 몇 초 뒤 맞은편 자동차가 안개에서 나타나 안전하게 지나간다. 안개가 너무 짙으면 안전한 곳에 멈춰 옅어지기를 기다린다.",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "산길이나 강변도로의 짙은 안개가 앞에서 달리거나 멈춘 차가 보이는 거리를 줄입니다. 위험의 원인은 날씨나 빛 때문에 잘 보이지 않는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “안개 속에서 빠르게 달리고, 보이는 거리가 아주 짧은데 앞지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy và ô tô đi trong sương mù, xe dừng khuất ở phía trước.": "안개 속을 달리는 오토바이와 자동차, 앞쪽에 가려진 서 있는 차.",
  "Đường đèo, tuyến ven sông hoặc đồng bằng sáng sớm nhiều sương.": "이른 아침 안개가 많은 고갯길, 강변도로, 들판.",
  "Xe máy; ô tô phía trước hoặc xe dừng; lớp sương dày làm mất dấu xe.": "오토바이, 앞쪽 자동차나 서 있는 차, 차의 모습을 지우는 짙은 안개.",
  "Giả định: Mật độ thấp vì thời tiết xấu, cự ly nhìn hữu dụng rất ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 날씨가 나빠 차는 적지만, 쓸 수 있는 시야 거리가 매우 짧습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.201 tại đoạn cua nguy hiểm, P.127 theo tuyến; không có biển bắt buộc riêng do sương.":
    "어울릴 수 있는 표지: 위험한 굽은 길에는 W.201, P.127은 도로에 따릅니다. 안개 때문에 꼭 필요한 별도 표지는 없습니다.",
  "Không tăng tốc theo đèn xe trước; giảm tốc theo tầm nhìn thật, dùng đèn phù hợp và tìm nơi dừng an toàn nếu sương quá dày. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "앞차의 불빛을 따라 속도를 높이지 마세요. 실제로 보이는 거리에 맞춰 줄이고, 알맞은 등을 쓰고, 안개가 너무 짙으면 안전하게 멈출 곳을 찾으세요. 제안하는 안전한 방법: 속도를 줄이고, 거리를 늘리고, 규정대로 등을 쓰세요. 시야가 부족하면 앞지르지 말고, 필요하면 안전하게 멈추세요.",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa.":
    "등이 없는 구간에서 어두운 옷을 입은 보행자는 운전자가 멀리서 발견하기 어렵습니다.",
  "Đường không có đèn, người đi bộ mặc đồ tối gần như lẫn vào bóng đêm. Người lái chỉ thấy họ khi đèn xe chiếu tới gần. Bật đèn đúng quy định, giảm tốc ở đoạn có người qua lại và chủ động nhìn vùng tối hai bên đường.":
    "등이 없는 도로에서 어두운 옷의 보행자는 밤 어둠에 거의 묻힙니다. 운전자는 등이 가까이 비칠 때에야 봅니다. 규정대로 등을 켜고, 사람이 다니는 구간에서 속도를 줄이고, 길 양쪽 어두운 곳을 먼저 살피세요.",
  "Đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ.": "어둠 속에서 알맞은 등을 쓰지 않고 보행자도 살피지 않으며 가기.",
  "Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "규정대로 등을 켜고, 사람이 건너는 곳에서 속도를 줄이고, 어두운 곳을 먼저 살피세요.",
  "Đường ngoại ô không có đèn, bạn chạy ≈ 50 km/h và chỉ bật đèn chiếu gần. Người đi bộ mặc đồ tối lẫn vào bóng đêm, chỉ hiện ra khi lọt vào vùng đèn, lúc đó xe không còn đủ quãng để dừng.":
    "등이 없는 교외 도로에서 나는 ≈ 50 km/h로 하향등만 켜고 달린다. 어두운 옷의 보행자는 어둠에 묻혀 있다가 불빛 안에 들어와서야 나타나고, 그때는 멈출 거리가 부족하다.",
  "Đường tối, vắng xe, bạn bật đèn chiếu xa, chạy chậm ≈ 30 km/h và để ý hai bên đường. Thấy người đi bộ từ xa, bạn giảm tốc, chuyển sang đèn chiếu gần cho người ta khỏi lóa rồi dừng lại nhường. Người đi bộ ban đêm nên mặc đồ sáng màu hoặc mang vật phản quang.":
    "어둡고 차가 드문 도로에서 나는 상향등을 켜고 ≈ 30 km/h로 천천히 가며 길 양쪽을 살핀다. 멀리서 보행자를 보고 속도를 줄이고, 눈부시지 않게 하향등으로 바꾼 뒤 멈춰 양보한다. 밤에 걷는 사람은 밝은색 옷을 입거나 반사되는 물건을 지니는 것이 좋다.",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "등이 없는 구간에서 어두운 옷을 입은 보행자는 운전자가 멀리서 발견하기 어렵습니다. 위험의 원인은 날씨나 빛 때문에 잘 보이지 않는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “어둠 속에서 알맞은 등을 쓰지 않고 보행자도 살피지 않으며 가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/ô tô gặp người đi bộ mặc tối màu khi thiếu chiếu sáng.": "빛이 부족한 곳에서 어두운 옷의 보행자를 만나는 오토바이나 자동차.",
  "Đường dân sinh ngoại ô không có đèn, hai bên ít nhà dân.": "등이 없는 교외 생활도로로, 양쪽에 집이 드뭅니다.",
  "Người đi bộ sát mép đường; xe máy đang tới; cây hoặc vật phản quang nếu có.": "길가에 붙은 보행자, 다가오는 오토바이, 있다면 나무나 반사되는 물건.",
  "Giả định: Rất ít xe ban đêm, nhưng người đi bộ khó phân biệt khỏi nền tối. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 밤에는 차가 매우 적지만, 보행자가 어두운 배경과 잘 구분되지 않습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: P.127 theo tuyến; biển cảnh báo người đi bộ nơi phù hợp; không có biển bắt buộc.":
    "어울릴 수 있는 표지: P.127은 도로에 따르고, 알맞은 곳에는 보행자 주의표지. 꼭 필요한 표지는 없습니다.",
  "Sự tương phản thấp không phải vật che chắn; người đi bộ cần chọn lối an toàn, vật phản quang giúp tăng khả năng được nhận biết. Phương án an toàn đề xuất: Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "명암 차이가 적은 것은 가리는 물체가 아닙니다. 보행자는 안전한 길을 고르고, 반사되는 물건을 쓰면 더 잘 발견됩니다. 제안하는 안전한 방법: 규정대로 등을 켜고, 사람이 건너는 곳에서 속도를 줄이고, 어두운 곳을 먼저 살피세요.",
  "Qua kính lấm tấm giọt mưa, thấy hai đèn đỏ và dáng xe tải mờ ngay trước tay lái xe máy.":
    "빗방울이 맺힌 헬멧 유리 너머로, 오토바이 핸들 바로 앞에 빨간 등 두 개와 흐릿한 트럭 모습이 보인다.",
  "Mưa và nước bắn làm nhòe đuôi xe tải đang giảm tốc ở phía trước.": "비와 튀는 물 때문에 앞에서 속도를 줄이는 트럭의 뒷부분이 흐릿하다.",
  "Ánh nắng chói thẳng vào hướng nhìn của tài xế ô tô, làm người đi bộ trên vạch sang đường mờ đi.":
    "눈부신 햇빛이 자동차 운전자의 시선에 바로 비쳐 횡단보도의 보행자가 흐려 보인다.",
  "Người trên vạch sang đường bị chìm trong ánh nắng chói.": "횡단보도의 사람이 눈부신 햇빛에 묻혀 있다.",
  "Đèn ô tô ngược chiều lóe sáng bên trái, bên phải là xe máy tiến đến người đi bộ áo tối sát lề.":
    "왼쪽에서 맞은편 자동차의 등이 번쩍이고, 오른쪽에서는 오토바이가 길가의 어두운 옷 입은 보행자에게 다가간다.",
  "Đèn xe ngược chiều làm người áo tối khó nhận ra.": "맞은편 차의 등 때문에 어두운 옷을 입은 사람을 알아보기 어렵다.",
  "Xe máy ở bên trái xe tải trên đèo có sương, ô tô đỏ bật đèn vừa xuất hiện theo hướng ngược lại.":
    "안개 낀 고갯길에서 오토바이가 트럭 왼쪽에 있고, 등을 켠 빨간 차가 반대 방향에서 막 나타났다.",
  "Ô tô ngược chiều hiện ra khi xe máy đang bên cạnh xe tải.": "오토바이가 트럭 옆에 있을 때 맞은편 자동차가 나타난다.",
  "Trên đường tối, đèn xe máy chiếu tới người đi bộ mặc áo tối ngay phía trước trong làn xe.":
    "어두운 도로에서 오토바이 불빛이 차로 바로 앞의 어두운 옷 입은 보행자를 비춘다.",
  "Người mặc áo tối vừa hiện trong vùng đèn xe máy.": "어두운 옷을 입은 사람이 오토바이 불빛 안에 막 나타났다.",
};
export default dict;
