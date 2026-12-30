// Từ điển Thoát Điểm Mù – nhóm 7 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua.":
    "컨테이너 트럭이 우회전하려고 크게 바깥으로 돌면서 가짜 틈이 생깁니다. 오토바이가 안쪽으로 끼어들었다가 트레일러에 쓸립니다.",
  "Container phải lấy lái rộng sang trái trước khi rẽ phải, mở ra một khoảng trống bên phải trông như mời xe chen vào. Khoảng trống đó là chỗ rơ-moóc sắp quét qua, lại nằm ở hông phải mà tài xế khó thấy. Giữ hẳn phía sau container cho đến khi xe rẽ xong thì xe máy ở ngoài đường quét.":
    "컨테이너 트럭은 우회전하기 전에 왼쪽으로 크게 돌아야 해서, 오른쪽에 들어오라는 듯한 공간이 열립니다. 그곳은 트레일러가 곧 쓸고 갈 자리이고, 운전자가 보기 어려운 오른쪽이기도 합니다. 회전이 끝날 때까지 완전히 뒤에 있으면 오토바이는 쓸고 가는 길 밖에 있게 됩니다.",
  "Thấy container đánh lái rộng thì chen vào khoảng trống bên phải.": "컨테이너 트럭이 크게 도는 것을 보고 오른쪽 틈으로 끼어들기.",
  "Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "트레일러의 궤적을 알아보고, 완전히 뒤쪽이자 쓸고 가는 범위 밖에 있으세요. 가짜 틈으로 끼어들지 마세요.",
  "Container xi nhan phải, chậm lại rồi lấn sang sát tim đường để lấy lái rộng – bên phải mở ra một khoảng trống như mời vượt. Bạn tăng ga lách vào khoảng trống đó; đầu kéo rẽ cắt ngang trước mặt, rơ-moóc gập vào phía trong cua quét đúng chỗ bạn.":
    "컨테이너 트럭이 오른쪽 방향지시등을 켜고, 속도를 줄이며 중앙선 가까이 붙어 크게 돈다. 오른쪽에 앞지르라는 듯한 공간이 열린다. 나는 속도를 높여 그곳으로 들어간다. 트랙터가 눈앞을 가로질러 돌고, 트레일러가 안쪽으로 꺾이며 바로 내가 있는 곳을 쓸고 간다.",
  "Thấy container xi nhan phải và lấy lái sang trái, bạn hiểu đó là chỗ rơ-moóc sắp quét qua: giảm tốc, dừng hẳn phía sau đuôi rơ-moóc, chờ cả rơ-moóc rẽ xong khỏi đường chính rồi mới đi thẳng.":
    "컨테이너 트럭이 오른쪽 신호를 켜고 왼쪽으로 도는 것을 보고, 나는 그곳이 트레일러가 곧 쓸고 갈 자리라는 것을 안다. 속도를 줄여 트레일러 뒤에 완전히 멈추고, 트레일러 전체가 큰길에서 다 돌아 나간 뒤 직진한다.",
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy container đánh lái rộng thì chen vào khoảng trống bên phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "컨테이너 트럭이 우회전하려고 크게 바깥으로 돌면서 가짜 틈이 생깁니다. 오토바이가 안쪽으로 끼어들었다가 트레일러에 쓸립니다. 위험의 원인은 사각지대와 회전하는 차의 궤적이 겹치는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “컨테이너 트럭이 크게 도는 것을 보고 오른쪽 틈으로 끼어들기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Container rẽ phải và xe máy cố luồn vào khoảng trống phía trong.": "우회전하는 컨테이너 트럭과 안쪽 공간으로 끼어들려는 오토바이.",
  "Ngã tư rộng vừa đủ cho đầu kéo lấy lái, cạnh góc cua có lề đường.": "트랙터가 겨우 돌 수 있는 너비의 교차로로, 모퉁이에 길가 턱이 있습니다.",
  "Đầu kéo, rơ-moóc dài; một xe máy chạy sát trong cua phải.": "트랙터와 긴 트레일러, 우회전 안쪽에 바짝 붙어 달리는 오토바이.",
  "Giả định: Trung bình trên tuyến xe hàng; xe máy dễ hiểu nhầm khoảng trống được mở ra. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 화물 도로에서 보통. 오토바이 운전자는 열린 공간을 잘못 이해하기 쉽습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Đèn xi nhan, biển hướng đi và làn rẽ nếu có; không đặt biển giả cảnh báo quét đuôi.":
    "어울릴 수 있는 표지: 방향지시등, 방향 표지, 있다면 회전 차로. 뒷부분 쓸림을 경고하는 가짜 표지는 두지 마세요.",
  "Đầu xe container lấy lái sang trái trước khi rẽ phải không phải mời xe máy vượt; phải dự đoán quỹ đạo phần đuôi kéo. Phương án an toàn đề xuất: Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "우회전하기 전에 컨테이너 트럭 앞부분이 왼쪽으로 도는 것은 오토바이에게 앞지르라는 뜻이 아닙니다. 끌려오는 부분의 궤적을 예측해야 합니다. 제안하는 안전한 방법: 트레일러의 궤적을 알아보고, 완전히 뒤쪽이자 쓸고 가는 범위 밖에 있으세요. 가짜 틈으로 끼어들지 마세요.",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác.":
    "유턴하는 트럭이 여러 차로를 차지합니다. 운전자가 다른 방향을 살피는 데 집중할 때 오토바이가 트럭 앞으로 지나가려 합니다.",
  "Xe tải quay đầu chắn nhiều làn, và khoảng ngay trước mũi xe cao nằm dưới tầm mắt tài xế. Tài xế lại đang tập trung nhìn các hướng khác, nên xe máy vượt qua đầu xe gần như vô hình. Giảm tốc, giữ khoảng cách và chờ xe quay đầu xong thì xe máy không lọt vào phạm vi quay.":
    "유턴하는 트럭은 여러 차로를 막고, 높은 앞부분 바로 앞은 운전자의 시선보다 아래에 있습니다. 운전자는 다른 방향에 집중하고 있어, 앞으로 지나가는 오토바이는 거의 보이지 않습니다. 속도를 줄이고 거리를 두며 유턴이 끝나기를 기다리면 도는 범위에 들어가지 않습니다.",
  "Cố vượt đầu xe tải đang quay đầu.": "유턴하는 트럭 앞을 무리하게 지나가기.",
  "Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "속도를 줄이고 거리를 두며, 큰 차의 유턴이 끝나기를 기다리세요. 도는 범위와 앞쪽 사각지대에 들어가지 마세요.",
  "Xe tải bên kia dải phân cách xi nhan trái, quay đầu qua chỗ mở; cung quay rộng nên thân xe chắn hai làn ô tô chiều bạn, mũi xe lấn vào làn xe máy. Bạn tăng ga lách sát bó vỉa cố qua trước mũi xe – sát mũi xe cao là chỗ tài xế không thấy, mũi xe tiếp tục quét tới.":
    "중앙분리대 건너편 트럭이 왼쪽 방향지시등을 켜고 트인 곳에서 유턴한다. 크게 돌기 때문에 차체가 내 쪽 자동차 차로 두 개를 막고 앞부분이 오토바이 차로까지 들어온다. 나는 길가 턱에 붙어 속도를 높여 트럭 앞을 지나가려 한다. 높은 앞부분 바로 앞은 운전자가 볼 수 없는 곳이고, 앞부분은 계속 다가온다.",
  "Thấy xe tải quay đầu cắt sang chiều mình, bạn giảm tốc, dừng cách xa phạm vi quay. Xe tải quay đầu xong vào làn ô tô và chạy đi, bạn mới đi tiếp ở làn xe máy.":
    "트럭이 유턴해 내 쪽으로 오는 것을 보고, 나는 속도를 줄여 도는 범위에서 멀리 떨어져 멈춘다. 트럭이 자동차 차로로 다 들어가 달려간 뒤에 오토바이 차로에서 계속 간다.",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cố vượt đầu xe tải đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "유턴하는 트럭이 여러 차로를 차지합니다. 운전자가 다른 방향을 살피는 데 집중할 때 오토바이가 트럭 앞으로 지나가려 합니다. 위험의 원인은 사각지대와 회전하는 차의 궤적이 겹치는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “유턴하는 트럭 앞을 무리하게 지나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe tải quay đầu; xe máy cố vượt qua khu vực đầu xe.": "유턴하는 트럭, 그 앞을 지나가려는 오토바이.",
  "Đường hai chiều có chỗ quay đầu hoặc giao lộ cho phép quay đầu.": "유턴할 수 있는 트인 곳이나 유턴이 허용된 교차로가 있는 양방향 도로.",
  "Xe tải đang quay đầu chiếm nhiều phần đường; xe máy áp sát đầu xe.": "유턴하며 도로를 많이 차지한 트럭, 앞부분에 바짝 붙은 오토바이.",
  "Giả định: Mật độ trung bình, khoảng chờ quay đầu làm xe máy nôn nóng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통 교통량. 유턴을 기다리는 시간이 오토바이 운전자를 조급하게 만듭니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển cho phép/cấm quay đầu và vạch kẻ nếu có; không tự thêm biển.":
    "어울릴 수 있는 표지: 있다면 유턴 허용이나 금지 표지와 노면 표시. 임의로 표지를 더하지 마세요.",
  "Xe tải cần không gian rất lớn khi quay đầu; không vượt trước mũi hoặc len sát thân xe ngay trong lúc xe đang xoay. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "트럭이 유턴하려면 매우 넓은 공간이 필요합니다. 도는 동안 앞으로 지나가거나 차체 옆에 바짝 끼어들지 마세요. 제안하는 안전한 방법: 속도를 줄이고 거리를 두며, 큰 차의 유턴이 끝나기를 기다리세요. 도는 범위와 앞쪽 사각지대에 들어가지 마세요.",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe.":
    "자동차가 좁은 도로에서 유턴합니다. 오토바이가 차 뒤나 옆의 보이지 않는 구역으로 들어갑니다.",
  "Ô tô quay đầu trên đường hẹp phải tiến lùi nhiều lần, và đuôi, hông xe là những chỗ tài xế khó thấy. Xe máy bám sát đuôi đi vào đúng chỗ ô tô sắp lùi hoặc quét qua. Dừng ngoài quỹ đạo quay và chờ ô tô quay xong thì hai xe không chung một khoảng đường.":
    "좁은 도로에서 유턴하는 자동차는 여러 번 앞뒤로 움직여야 하고, 뒤와 옆은 운전자가 보기 어려운 곳입니다. 뒤에 바짝 붙은 오토바이는 자동차가 후진하거나 쓸고 갈 자리로 들어가게 됩니다. 도는 궤적 밖에 멈춰 다 돌기를 기다리면 두 차가 같은 공간을 쓰지 않습니다.",
  "Bám đuôi ô tô đang quay đầu trong đường hẹp.": "좁은 도로에서 유턴하는 자동차 뒤에 바짝 붙기.",
  "Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "도는 궤적 밖에 멈춰 자동차가 다 돌 공간을 만들어 주고, 갈 방향이 분명해진 뒤에만 가세요.",
  "Ô tô phía trước bật xi nhan trái, chậm lại rồi dừng để quay đầu trên phố hẹp. Bạn bám sát rồi lấn sang trái vượt đúng lúc ô tô đánh hết lái sang trái – xe máy nằm ở góc khuất sau trái của ô tô, đầu xe quét vào bạn.":
    "앞의 자동차가 왼쪽 방향지시등을 켜고 속도를 줄이다가 좁은 거리에서 유턴하려고 멈춘다. 바짝 뒤따르던 나는 자동차가 왼쪽으로 핸들을 끝까지 꺾는 바로 그때 왼쪽으로 앞지른다. 오토바이는 자동차의 왼쪽 뒤 사각지대에 있고, 차 앞부분이 나를 쓸고 간다.",
  "Thấy ô tô xi nhan trái và chậm lại, bạn giữ khoảng cách, dừng ngoài cả vùng ô tô tiến – lùi. Ô tô tiến, lùi, tiến ba nhịp mới quay đầu xong vào làn bên kia; lúc đó bạn mới đi tiếp.":
    "자동차가 왼쪽 신호를 켜고 속도를 줄이는 것을 보고, 나는 거리를 두고 자동차가 앞뒤로 움직이는 범위 전체의 밖에 멈춘다. 자동차는 전진, 후진, 전진 세 번 만에 건너편 차로로 다 돌아간다. 그때 나는 계속 간다.",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám đuôi ô tô đang quay đầu trong đường hẹp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 좁은 도로에서 유턴합니다. 오토바이가 차 뒤나 옆의 보이지 않는 구역으로 들어갑니다. 위험의 원인은 사각지대와 회전하는 차의 궤적이 겹치는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “좁은 도로에서 유턴하는 자동차 뒤에 바짝 붙기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô quay đầu cùng xe máy theo quá sát phía sau.": "유턴하는 자동차와 너무 바짝 뒤따르는 오토바이.",
  "Đường phố hẹp, xe ô tô phải đánh lái nhiều nhịp.": "좁은 거리에서 자동차가 여러 번 핸들을 돌려야 합니다.",
  "Ô tô quay đầu; xe máy đi vào khuất đuôi và hông; phương tiện ngược chiều.": "유턴하는 자동차, 뒤와 옆의 사각지대로 들어가는 오토바이, 맞은편 차량.",
  "Giả định: Trung bình, dòng xe thường chậm vì ô tô quay đầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통이며, 자동차가 유턴하느라 흐름이 느려지는 일이 많습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển quay đầu hay cấm quay đầu, vạch phân chia theo thực tế tuyến đường.":
    "어울릴 수 있는 표지: 유턴 허용이나 금지 표지, 구분선은 도로 실제에 따릅니다.",
  "Lúc quay đầu, phía đuôi có thể quét rộng và xe phải lùi chỉnh lái; giữ khoảng cách, không bám vào quỹ đạo đang thay đổi. Phương án an toàn đề xuất: Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "유턴할 때 뒷부분이 넓게 돌 수 있고 후진해 고쳐야 할 수도 있습니다. 거리를 두고, 계속 바뀌는 궤적으로 따라 들어가지 마세요. 제안하는 안전한 방법: 도는 궤적 밖에 멈춰 자동차가 다 돌 공간을 만들어 주고, 갈 방향이 분명해진 뒤에만 가세요.",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn.":
    "트랙터가 회전하면 트레일러 바퀴는 앞바퀴 궤적의 안쪽으로 지나갑니다. 모퉁이에 바짝 붙은 두 바퀴 차는 말려들 수 있습니다.",
  "Khi xe đầu kéo rẽ, bánh rơ-moóc đi lẹm vào phía trong góc cua hơn bánh trước. Người đứng sát góc cua thấy đầu xe đã qua nên tưởng an toàn, trong khi rơ-moóc vẫn đang tiến vào chỗ họ. Tránh xa cả vùng bánh sau cắt góc và chờ xe qua hết thì không bị cuốn vào.":
    "트랙터가 회전할 때 트레일러 바퀴는 앞바퀴보다 더 안쪽으로 파고듭니다. 모퉁이에 바짝 선 사람은 앞부분이 지나가면 안전하다고 생각하지만, 트레일러는 아직 그쪽으로 다가오고 있습니다. 뒷바퀴가 지나는 구역 전체에서 멀리 떨어져 완전히 지나가기를 기다리면 말려들지 않습니다.",
  "Bám sát phía trong bánh rơ-moóc ở khúc cua.": "굽은 곳에서 트레일러 바퀴 안쪽에 바짝 붙기.",
  "Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "트레일러와 거리를 두고, 뒷바퀴가 모퉁이를 파고드는 구역 전체를 피하세요. 트랙터가 방향을 바꾸는지 살피세요.",
  "Xe đầu kéo xi nhan phải, chậm lại để rẽ vào cổng kho. Bạn vượt lên bên phải rơ-moóc rồi dừng sát mép đường ở góc cổng chờ đầu kéo qua. Đầu kéo đi qua trước mặt nên tưởng đã an toàn – nhưng bánh rơ-moóc đi lẹm vào phía trong cua, quét đúng chỗ bạn đứng.":
    "트랙터가 오른쪽 방향지시등을 켜고 창고 정문으로 들어가려고 속도를 줄인다. 나는 트레일러 오른쪽으로 앞질러 정문 모퉁이 길가에 멈춰 트랙터가 지나가기를 기다린다. 눈앞을 지나가자 안전하다고 생각했지만, 트레일러 바퀴가 안쪽으로 파고들어 바로 내가 서 있는 곳을 쓸고 간다.",
  "Thấy xe đầu kéo xi nhan phải, bạn giữ khoảng cách, dừng hẳn phía sau đuôi rơ-moóc – ngoài cả vùng bánh sau cắt góc. Chờ cả đoàn xe vào hẳn bãi kho rồi mới đi thẳng.":
    "트랙터가 오른쪽 신호를 켜는 것을 보고, 나는 거리를 두고 트레일러 뒤에 완전히 멈춘다. 뒷바퀴가 파고드는 구역 밖이다. 차 전체가 창고 마당으로 다 들어간 뒤에 직진한다.",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát phía trong bánh rơ-moóc ở khúc cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "트랙터가 회전하면 트레일러 바퀴는 앞바퀴 궤적의 안쪽으로 지나갑니다. 모퉁이에 바짝 붙은 두 바퀴 차는 말려들 수 있습니다. 위험의 원인은 사각지대와 회전하는 차의 궤적이 겹치는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “굽은 곳에서 트레일러 바퀴 안쪽에 바짝 붙기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp đi sát bánh sau rơ-moóc xe đầu kéo đang rẽ.": "회전하는 트레일러의 뒷바퀴에 바짝 붙은 오토바이와 자전거.",
  "Góc đường hẹp hoặc cửa kho, xe đầu kéo rẽ qua góc vuông.": "좁은 모퉁이나 창고 정문에서 트랙터가 직각으로 돕니다.",
  "Đầu kéo, rơ-moóc dài; xe hai bánh ở góc trong; bánh sau rơ-moóc.": "트랙터와 긴 트레일러, 안쪽 모퉁이의 두 바퀴 차, 트레일러 뒷바퀴.",
  "Giả định: Lưu lượng không nhất thiết đông; xung đột do quỹ đạo bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 교통량이 꼭 많은 것은 아닙니다. 위험은 뒷바퀴의 궤적에서 생깁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển hạn chế xe lớn/biển hướng rẽ tùy nơi; không cần biển cho tình huống tự thân.":
    "어울릴 수 있는 표지: 곳에 따라 큰 차 제한 표지나 회전 방향 표지. 이 상황 자체에는 표지가 필요 없습니다.",
  "Cho thấy đường đi bánh sau cắt vào phía trong so với bánh đầu kéo; người chơi phải đứng ngoài toàn bộ quỹ đạo quét. Phương án an toàn đề xuất: Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "뒷바퀴가 트랙터 바퀴보다 안쪽으로 지나가는 길을 보여 줍니다. 플레이어는 쓸고 가는 궤적 전체의 밖에 있어야 합니다. 제안하는 안전한 방법: 트레일러와 거리를 두고, 뒷바퀴가 모퉁이를 파고드는 구역 전체를 피하세요. 트랙터가 방향을 바꾸는지 살피세요.",
  "Xe máy đi bên phải rơ-moóc xám, sát vệt quét màu vàng khi đầu kéo đỏ bắt đầu rẽ phải.":
    "빨간 트랙터가 우회전을 시작할 때, 오토바이가 회색 트레일러 오른쪽, 노란 쓸림 구역 가까이를 달린다.",
  "Thùng xe dài che người đi xe máy, còn vệt vàng cho thấy rơ-moóc sẽ quét vào trong góc cua.":
    "긴 차체가 오토바이 운전자를 가리고, 노란 구역은 트레일러가 안쪽으로 쓸고 갈 곳을 보여 준다.",
  "Xe tải xoay ngang qua các làn đường trong lúc một xe máy đi tới trước mũi xe sát lề.":
    "트럭이 차로를 가로질러 도는 동안 오토바이가 길가에 붙어 트럭 앞으로 다가온다.",
  "Xe máy tiến vào vùng gần mũi khi tài xế xe tải đang tập trung quay đầu.": "트럭 운전자가 유턴에 집중할 때 오토바이가 앞부분 가까이로 들어간다.",
  "Xe máy trong vòng đỏ đi đến cạnh đuôi ô tô xanh đang xoay đầu trên đường hẹp.":
    "빨간 원 안의 오토바이가 좁은 도로에서 방향을 돌리는 파란 차 뒷부분 옆으로 다가간다.",
  "Người đi xe máy áp sát góc đuôi đúng lúc ô tô chuyển hướng để quay đầu.":
    "자동차가 유턴하려고 방향을 바꾸는 바로 그때 오토바이 운전자가 뒤 모서리에 바짝 붙어 있다.",
  "Xe máy nằm trong vòng vàng cạnh bánh rơ-moóc, khi đầu kéo tím đã hướng vào cổng kho bên phải.":
    "보라색 트랙터가 이미 오른쪽 창고 정문을 향했을 때, 오토바이는 트레일러 바퀴 옆 노란 원 안에 있다.",
  "Bánh rơ-moóc cắt vào trong góc cua và tiến sát xe máy đang chạy cạnh thùng xe.":
    "트레일러 바퀴가 안쪽으로 파고들어 차체 옆을 달리는 오토바이에 바짝 다가간다.",
};
export default dict;
