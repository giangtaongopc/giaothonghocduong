// Từ điển Thoát Điểm Mù – nhóm 23 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín.":
    "회전교차로에 들어가려는 오토바이 운전자는 큰 트럭은 보지만, 그 뒤에서 트럭 차체에 완전히 가려진 작은 자동차는 보지 못합니다.",
  "Thân xe tải lớn trong vòng xuyến che chiếc ô tô nhỏ chạy ngay sau nó. Người chờ nhập vòng xuyến thấy xe tải vừa qua nên nhập ngay, đúng lúc ô tô bị che tới nơi. Giảm tốc, nhìn dòng xe trong vòng xuyến từ chỗ nhìn rõ và nhường xe đang chạy trong đó.":
    "회전교차로 안의 큰 트럭 차체가 바로 뒤를 달리는 작은 자동차를 가립니다. 들어가려고 기다리던 사람은 트럭이 지나가는 것을 보고 바로 들어가는데, 마침 가려진 차가 다다릅니다. 속도를 줄이고, 잘 보이는 곳에서 회전교차로 안의 차 흐름을 보고, 달리는 차에 양보하세요.",
  "Thấy xe tải lớn che vòng xuyến nên nhập ngay.": "큰 트럭이 회전교차로를 가리는데 바로 들어가기.",
  "Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.":
    "속도를 줄이고, 잘 보이는 자리에서 회전교차로의 차 흐름을 살피세요. 회전교차로 표지에 따라 양보하세요.",
  "Bạn tới vòng xuyến, thấy xe tải lớn đang chạy trong vòng. Đuôi xe tải vừa qua trước mặt là bạn nhập vào ngay. Chiếc ô tô nhỏ chạy sát sau xe tải bị thân xe che kín từ nãy giờ lộ ra ngay bên trái, không ai kịp tránh.":
    "회전교차로에 이른 나는 안에서 큰 트럭이 달리는 것을 본다. 트럭 뒷부분이 앞을 지나자마자 들어간다. 지금까지 차체에 가려져 있던, 트럭에 바짝 붙은 작은 자동차가 바로 왼쪽에 나타나 서로 피하지 못한다.",
  "Bạn giảm tốc và dừng ở mép vòng xuyến. Xe tải qua rồi, bạn vẫn chờ vì phía sau nó có thể còn xe. Ô tô nhỏ hiện ra và chạy qua. Bạn nhìn sang trái lần nữa, thấy trống mới vào vòng, rồi xi nhan phải khi sắp ra.":
    "나는 속도를 줄여 회전교차로 가장자리에 멈춘다. 트럭이 지나가도 뒤에 차가 더 있을 수 있어 계속 기다린다. 작은 자동차가 나타나 지나간다. 왼쪽을 다시 보고 비었을 때만 들어가며, 나갈 때쯤 오른쪽 방향지시등을 켠다.",
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe tải lớn che vòng xuyến nên nhập ngay. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "회전교차로에 들어가려는 오토바이 운전자는 큰 트럭은 보지만, 그 뒤에서 트럭 차체에 완전히 가려진 작은 자동차는 보지 못합니다. 위험의 원인은 회전교차로에서의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “큰 트럭이 회전교차로를 가리는데 바로 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy chuẩn bị vào vòng xuyến không thấy ô tô nhỏ sau xe tải.": "트럭 뒤의 작은 자동차를 보지 못하고 회전교차로에 들어가려는 오토바이.",
  "Vòng xuyến đô thị có xe lớn di chuyển theo vòng, các nhánh nhập riêng.": "큰 차가 돌고, 여러 길이 따로 들어오는 도시 회전교차로.",
  "Xe máy ở lối vào; xe tải trong vòng xuyến; ô tô nhỏ bị xe tải che.": "들어가는 곳의 오토바이, 회전교차로 안의 트럭, 트럭에 가려진 작은 자동차.",
  "Giả định: Giờ đông các xe đi theo cụm; thấy khoảng trống sau xe tải dễ đánh giá sai. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 붐비는 시간에는 차가 무리 지어 갑니다. 트럭 뒤 빈틈을 잘못 판단하기 쉽습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.206 giao nhau chạy theo vòng xuyến; R.303 nơi có chỉ dẫn bắt buộc, vạch hướng dòng.":
    "어울릴 수 있는 표지: 회전교차로 W.206, 의무 방향 표시가 있는 곳의 R.303, 차로 방향 노면표시.",
  "Phải nhìn hết dòng phương tiện đang lưu thông trong vòng xuyến, không vào ngay sau đuôi xe tải khi chưa thấy xe khuất. Phương án an toàn đề xuất: Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.":
    "회전교차로 안을 달리는 모든 차를 보아야 합니다. 가려진 차를 보지 못했으면 트럭 바로 뒤에 붙어 들어가지 마세요. 제안하는 안전한 방법: 속도를 줄이고, 잘 보이는 자리에서 회전교차로의 차 흐름을 살피세요. 회전교차로 표지에 따라 양보하세요.",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện.":
    "회전교차로 가운데의 나무나 장식이 교통섬을 가로지르는 시야를 막아, 운전자가 맞은편 길의 차를 잘못 판단합니다.",
  "Cây xanh hoặc tiểu cảnh giữa đảo trung tâm che xe từ nhánh đối diện. Người lái tưởng vòng xuyến trống chỉ vì không thấy ai qua đám cây. Giảm tốc, nhìn lại ở chỗ thông thoáng, đi theo làn và nhường xe đã có quyền đi.":
    "가운데 섬의 나무나 조경이 맞은편 길에서 오는 차를 가립니다. 운전자는 나무 너머로 아무도 보이지 않는다고 회전교차로가 비었다고 생각합니다. 속도를 줄이고, 트인 곳에서 다시 보고, 차로를 따라가고, 이미 갈 권리가 있는 차에 양보하세요.",
  "Dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ.": "나무가 갈림길을 가리는데도 회전교차로가 비었다는 느낌에 의존하기.",
  "Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.":
    "속도를 줄이고 트인 곳에서 다시 살피세요. 차로를 따르고, 이미 갈 권리가 있는 차에 양보하세요.",
  "Từ xa, bạn liếc qua vòng xuyến và không thấy ai nên nghĩ là trống. Thật ra cây trên đảo đang che chiếc ô tô vừa vào từ nhánh đối diện. Bạn chạy thẳng vào mà không nhìn sang trái lần nữa. Ô tô vòng qua hết đám cây, tới ngay bên trái bạn.":
    "멀리서 회전교차로를 힐끗 보고 아무도 보이지 않자, 나는 비었다고 생각한다. 사실 섬의 나무가 맞은편 길에서 막 들어온 자동차를 가리고 있다. 나는 왼쪽을 다시 보지 않고 곧장 들어간다. 자동차가 나무를 돌아 바로 내 왼쪽에 이른다.",
  "Bạn biết cây trên đảo có thể che xe nên giảm tốc và nhìn sang trái lần nữa khi tới gần. Thấy ô tô đang vòng tới, bạn dừng ở mép vòng xuyến để nhường. Ô tô qua rồi, bạn nhìn lại lần nữa mới vào vòng.":
    "섬의 나무가 차를 가릴 수 있다는 것을 아는 나는 속도를 줄이고 가까이 가면서 왼쪽을 다시 본다. 자동차가 돌아오는 것이 보여 회전교차로 가장자리에 멈춰 양보한다. 자동차가 지나간 뒤 다시 보고 나서 들어간다.",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "회전교차로 가운데의 나무나 장식이 교통섬을 가로지르는 시야를 막아, 운전자가 맞은편 길의 차를 잘못 판단합니다. 위험의 원인은 회전교차로에서의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “나무가 갈림길을 가리는데도 회전교차로가 비었다는 느낌에 의존하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô/xe máy tại vòng xuyến bị tiểu cảnh cây xanh trên đảo che xe ở nhánh xa.": "회전교차로의 자동차나 오토바이, 섬의 나무 조경에 가려진 먼 길의 차.",
  "Vòng xuyến có đảo trồng cây cao che góc nhìn xuyên ngang.": "키 큰 나무를 심은 섬이 가로지르는 시야를 막는 회전교차로.",
  "Xe máy từ nhánh tiếp cận; xe từ nhánh đối diện; đảo cây cao.": "다가오는 길의 오토바이, 맞은편 길의 차, 키 큰 나무가 있는 섬.",
  "Giả định: Trung bình, các xe liên tục đổi hướng đi vòng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통이며, 차들이 계속 방향을 바꿔 돕니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.206 và biển chỉ hướng vòng xuyến theo thực tế; biển nhường đường nếu có.":
    "어울릴 수 있는 표지: 실제에 따른 W.206과 회전교차로 방향 안내, 있다면 양보 표지.",
  "Không dựa vào việc nhìn xuyên qua đảo cây để kết luận vòng xuyến trống; quan sát làn gần mình và tuân thủ nhường đường. Phương án an toàn đề xuất: Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.":
    "섬의 나무 사이로 보고 회전교차로가 비었다고 결론짓지 마세요. 가까운 차로를 살피고 양보 규칙을 지키세요. 제안하는 안전한 방법: 속도를 줄이고 트인 곳에서 다시 살피세요. 차로를 따르고, 이미 갈 권리가 있는 차에 양보하세요.",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo.":
    "자동차가 안쪽 차로에서 출구로 나가며, 궤적이 만나는 곳에서 바깥 차로에 나란히 달리는 오토바이를 보지 못합니다.",
  "Ô tô ở làn trong định ra lối thoát, trong khi xe máy chạy song song ở làn ngoài nằm trong vùng mù bên hông. Cắt thẳng ra lối ra là đi ngang qua đường của xe máy. Bật xi nhan, nhìn gương và ngoảnh kiểm tra bên ngoài, nhường xe làn ngoài rồi mới chuyển ra.":
    "안쪽 차로의 자동차가 출구로 나가려는데, 바깥 차로에 나란한 오토바이는 옆쪽 사각지대에 있습니다. 출구로 곧장 가로지르면 오토바이의 길을 지나게 됩니다. 방향지시등을 켜고, 거울을 보고, 고개를 돌려 바깥쪽을 확인하고, 바깥 차로의 차에 양보한 뒤 옮기세요.",
  "Ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài.": "자동차가 안쪽 차로에서 출구로 곧장 가로질러 바깥 차로의 오토바이를 밀어붙이기.",
  "Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "신호하고, 바깥쪽을 확인하고, 허용된 곳에서 차로를 바꾸세요. 회전교차로를 나가기 전에 차로에서 가는 차에 양보하세요.",
  "Bạn lái ô tô ở làn trong của vòng xuyến. Tới lối ra, bạn đánh lái cắt thẳng ra ngoài, không xi nhan, không nhìn sang phải. Chiếc xe máy chạy song song ở làn ngoài đang nằm trong điểm mù gương phải và bị ép ngay trước lối ra.":
    "나는 자동차로 회전교차로 안쪽 차로를 간다. 출구에 이르자 방향지시등도 켜지 않고 오른쪽도 보지 않은 채 곧장 밖으로 핸들을 꺾는다. 바깥 차로에서 나란히 달리는 오토바이가 바로 오른쪽 거울의 사각지대에 있고, 출구 앞에서 밀린다.",
  "Bạn xi nhan phải sớm, nhìn gương rồi ngoảnh nhìn sang phải và thấy xe máy ở làn ngoài. Bạn chậm lại cho xe máy đi trước, thấy trống mới chuyển sang làn ngoài, rồi từ làn ngoài ra khỏi vòng xuyến.":
    "나는 일찍 오른쪽 방향지시등을 켜고, 거울을 보고, 고개를 돌려 오른쪽을 보아 바깥 차로의 오토바이를 알아챈다. 속도를 줄여 오토바이를 먼저 보내고, 비었을 때 바깥 차로로 옮긴 뒤 거기서 회전교차로를 나간다.",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 안쪽 차로에서 출구로 나가며, 궤적이 만나는 곳에서 바깥 차로에 나란히 달리는 오토바이를 보지 못합니다. 위험의 원인은 회전교차로에서의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “자동차가 안쪽 차로에서 출구로 곧장 가로질러 바깥 차로의 오토바이를 밀어붙이기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô rời vòng xuyến, xe máy chạy song song làn ngoài.": "회전교차로를 나가는 자동차, 바깥 차로에 나란히 달리는 오토바이.",
  "Vòng xuyến có từ hai làn, một lối thoát nằm bên phải ô tô.": "두 차로 이상이고, 자동차 오른쪽에 출구가 있는 회전교차로.",
  "Ô tô làn trong; xe máy làn ngoài; dòng xe xung quanh.": "안쪽 차로의 자동차, 바깥 차로의 오토바이, 주위의 차 흐름.",
  "Giả định: Mật độ cao khi các làn nhập/tách liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차로가 계속 합쳐지고 갈라질 때 많습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.206, R.303 và vạch hướng làn tùy tổ chức thực tế.": "어울릴 수 있는 표지: 실제 도로에 따른 W.206, R.303, 차로 방향 노면표시.",
  "Ô tô không được cắt ngang xe máy làn ngoài chỉ để kịp lối ra; kiểm tra điểm mù và chỉ chuyển hướng khi có khoảng trống. Phương án an toàn đề xuất: Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "자동차가 출구를 놓치지 않으려고 바깥 차로의 오토바이 앞을 가로지르면 안 됩니다. 사각지대를 확인하고 빈틈이 있을 때만 방향을 바꾸세요. 제안하는 안전한 방법: 신호하고, 바깥쪽을 확인하고, 허용된 곳에서 차로를 바꾸세요. 회전교차로를 나가기 전에 차로에서 가는 차에 양보하세요.",
  "Xe tải trắng chạy qua trước đầu xe máy ở mép vòng xuyến, ô tô đỏ chạy ngay sau xe tải nằm trong vùng bị thân xe che.":
    "흰 트럭이 회전교차로 가장자리의 오토바이 앞을 지나고, 바로 뒤의 빨간 차는 차체에 가려진 곳에 있다.",
  "Ô tô đỏ chạy sát sau xe tải, bạn đi xe máy chưa nhìn thấy.": "빨간 차가 트럭 바로 뒤를 달리는데, 오토바이를 탄 나는 아직 보지 못한다.",
  "Ô tô đỏ vòng qua đảo trồng cây rậm, xe máy từ nhánh dưới đang sắp vào vòng xuyến.":
    "빨간 차가 나무가 빽빽한 섬을 돌고, 아래쪽 길에서 온 오토바이가 회전교차로에 들어가려 한다.",
  "Ô tô vừa vòng qua đám cây trên đảo thì xe máy cũng sắp vào vòng.": "자동차가 막 섬의 나무를 돌자, 오토바이도 들어가려 한다.",
  "Ô tô xanh ở làn trong vòng xuyến bắt đầu chếch ra lối thoát, xe máy ở làn ngoài nằm trong vùng mù bên phải ô tô.":
    "회전교차로 안쪽 차로의 파란 차가 출구로 비스듬히 나가기 시작하고, 바깥 차로의 오토바이는 자동차 오른쪽 사각지대에 있다.",
  "Xe máy ở làn ngoài nằm trong điểm mù gương phải khi ô tô cắt ra.": "자동차가 나갈 때, 바깥 차로의 오토바이가 오른쪽 거울 사각지대에 있다.",
};
export default dict;
