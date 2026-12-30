// Từ điển Thoát Điểm Mù – nhóm 8 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua.":
    "산비탈이 시야를 막는 고갯길의 급한 굽은 길. 맞은편 차는 굽은 길의 정점 가까이에 와서야 나타납니다.",
  "Sườn núi ở phía trong khúc cua che xe ngược chiều cho đến khi hai xe đã vào gần đỉnh cua. Đi nhanh hoặc cắt cua sang làn ngược thì không còn đủ quãng để dừng hay tránh. Giảm tốc trước cua và đi sát phần đường của mình thì khi gặp xe vẫn còn chỗ và thời gian.":
    "굽은 길 안쪽의 산비탈이, 두 차가 정점 가까이 들어설 때까지 맞은편 차를 가립니다. 빨리 달리거나 길을 가로질러 반대 차로로 들어가면 멈추거나 피할 거리가 남지 않습니다. 굽은 길 앞에서 속도를 줄이고 내 쪽으로 붙어 가면 차를 만나도 공간과 시간이 있습니다.",
  "Ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược.": "고갯길의 굽은 곳을 빠르게 돌거나 반대쪽으로 가로질러 돌기.",
  "Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "굽은 길 앞에서 속도를 줄이고, 내 쪽 도로를 지키며, 보이는 만큼 살피고, 맞은편 차를 만나면 멈출 준비를 하세요.",
  "Khúc cua tay áo ôm quanh mỏm núi, vạch tim liền. Bạn vào cua 40 km/h, ôm cua cắt góc lấn hẳn sang làn bên kia. Mỏm núi che ô tô đang đi lên ở làn sát vách – tới khi thấy nhau thì cả hai đã ở giữa cua, không còn quãng để dừng.":
    "산모퉁이를 감싸는 급커브, 중앙선은 실선. 나는 40 km/h로 들어가 길을 가로질러 반대 차로로 완전히 넘어간다. 산모퉁이가 바위벽 쪽 차로로 올라오는 자동차를 가린다. 서로 보았을 때는 둘 다 굽은 길 한가운데라 멈출 거리가 없다.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 25 km/h trước khi vào cua, bấm còi báo hiệu và giữ phần đường bên phải. Ô tô hiện ra sau mỏm núi nhưng hai xe đi đúng làn của mình nên qua nhau an toàn.":
    "위험한 굽은 길 표지를 보고, 나는 들어가기 전에 약 25 km/h로 줄이고, 경적으로 알리고, 오른쪽을 지킨다. 자동차가 산모퉁이 뒤에서 나타나지만 두 차 모두 자기 차로에 있어 안전하게 지나친다.",
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "산비탈이 시야를 막는 고갯길의 급한 굽은 길. 맞은편 차는 굽은 길의 정점 가까이에 와서야 나타납니다. 위험의 원인은 지형 때문에 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “고갯길의 굽은 곳을 빠르게 돌거나 반대쪽으로 가로질러 돌기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, ô tô và xe khách đi ngược chiều tại cua đèo khuất.": "보이지 않는 고갯길 굽은 곳에서 반대 방향으로 달리는 오토바이, 자동차, 대형버스.",
  "Đường đèo hai chiều, sườn núi sát mép trong cua gấp.": "급하게 굽은 길 안쪽에 산비탈이 바짝 붙은 양방향 고갯길.",
  "Hai xe ngược chiều; vách núi chắn đường nhìn; có thể có xe tải đi trong cua.": "반대 방향의 두 차, 시야를 막는 바위벽. 굽은 길에 트럭이 있을 수도 있습니다.",
  "Giả định: Lưu lượng thấp đến trung bình nhưng tốc độ không phù hợp vẫn nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 교통량은 적거나 보통이지만, 맞지 않는 속도는 여전히 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.201a/b hoặc W.202 tại cua nguy hiểm; W.223a/b khi đường sát vách núi thực tế.":
    "어울릴 수 있는 표지: 위험한 굽은 길에는 W.201a/b 또는 W.202, 실제로 바위벽 옆 도로면 W.223a/b.",
  "Không vượt ở cua khuất; bám đúng phần đường, giảm tốc trước cua chứ không chờ tới khi đã gặp xe. Phương án an toàn đề xuất: Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "보이지 않는 굽은 길에서 앞지르지 마세요. 내 쪽 도로를 지키고, 차를 만난 뒤가 아니라 굽은 길 앞에서 속도를 줄이세요. 제안하는 안전한 방법: 굽은 길 앞에서 속도를 줄이고, 내 쪽 도로를 지키며, 보이는 만큼 살피고, 맞은편 차를 만나면 멈출 준비를 하세요.",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện.":
    "오토바이가 다리 꼭대기 바로 앞에서 앞지릅니다. 경사가 반대편에서 올라오는 차를 모두 가립니다.",
  "Đỉnh dốc cầu che toàn bộ xe đang lên từ phía bên kia. Vượt ở đó là lấn sang làn ngược chiều mà không thể thấy ai đang tới, và xe kia cũng không thấy mình. Giữ sau xe trước qua hết đỉnh dốc, đến đoạn nhìn rõ mới tính chuyện vượt.":
    "다리 꼭대기가 건너편에서 올라오는 차를 모두 가립니다. 그곳에서 앞지르면 누가 오는지 볼 수 없는 채 반대 차로로 들어가게 되고, 상대도 나를 볼 수 없습니다. 앞차 뒤에서 꼭대기를 다 넘고, 잘 보이는 구간에 이른 뒤에 앞지르기를 생각하세요.",
  "Vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều.": "맞은편 차가 보이지 않는데 다리 꼭대기 가까이에서 앞지르기.",
  "Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "시야가 제한된 경사 꼭대기에서 앞지르지 마세요. 속도를 줄이고 조건이 되는 구간까지 앞차 뒤에 있으세요.",
  "Bạn bám sát đuôi xe tải chở nặng leo dốc cầu chỉ 25 km/h – lọt vào vùng mù phía sau, tài xế xe tải không thấy bạn. Sốt ruột, bạn xi nhan trái rồi lấn qua vạch liền để vượt ngay khi lên dốc. Đỉnh cầu che ô tô đang lên từ phía bên kia – khi hai bên thấy nhau thì đã quá gần, không kịp dừng.":
    "나는 무거운 짐을 싣고 겨우 25 km/h로 다리를 오르는 트럭 뒤에 바짝 붙어 있다. 뒤쪽 사각지대라 트럭 운전자는 나를 보지 못한다. 조급해진 나는 왼쪽 방향지시등을 켜고 오르막에서 실선을 넘어 앞지른다. 다리 꼭대기가 반대편에서 올라오는 자동차를 가려, 서로 보았을 때는 너무 가까워 멈출 수 없다.",
  "Đỉnh dốc cầu che phía bên kia, vạch tim liền: bạn giữ khoảng cách sau xe tải qua hết cầu (ô tô bên kia đi qua đúng lúc đó). Tới đoạn đường thẳng vạch đứt, nhìn rõ không có xe ngược chiều, bạn bấm còi, xi nhan trái, vượt rồi xi nhan phải trở về làn.":
    "다리 꼭대기가 건너편을 가리고 중앙선은 실선이다. 나는 거리를 두고 트럭 뒤에서 다리를 다 건넌다(바로 그때 건너편 자동차가 지나간다). 점선인 곧은 구간에 이르러 맞은편 차가 없는 것을 분명히 보고, 경적을 울리고 왼쪽 방향지시등을 켜고 앞지른 뒤, 오른쪽 방향지시등을 켜고 차로로 돌아온다.",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 다리 꼭대기 바로 앞에서 앞지릅니다. 경사가 반대편에서 올라오는 차를 모두 가립니다. 위험의 원인은 지형 때문에 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “맞은편 차가 보이지 않는데 다리 꼭대기 가까이에서 앞지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy vượt ô tô gần đỉnh cầu, xe ngược chiều bị dốc che.": "다리 꼭대기 가까이에서 자동차를 앞지르는 오토바이, 경사에 가려진 맞은편 차.",
  "Cầu có độ dốc hai phía và đỉnh lồi giới hạn tầm nhìn xa.": "양쪽에 경사가 있고 솟은 꼭대기가 먼 시야를 제한하는 다리.",
  "Xe máy định vượt; ô tô cùng chiều phía trước; ô tô ngược chiều lên từ dốc bên kia.":
    "앞지르려는 오토바이, 앞에서 같은 방향으로 가는 자동차, 건너편 경사를 올라오는 맞은편 자동차.",
  "Giả định: Ít xe vẫn có nguy cơ vì xe đối diện xuất hiện đột ngột sau đỉnh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차가 적어도 맞은편 차가 꼭대기 너머에서 갑자기 나타나므로 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; biển cảnh báo dốc nếu phù hợp; không mặc định cầu nào cũng có.":
    "어울릴 수 있는 표지: 다리가 좁으면 W.212, 알맞으면 경사 주의표지. 모든 다리에 있다고 단정하지 마세요.",
  "Đỉnh cầu làm mất tầm nhìn dọc theo chiều đường; không vượt xe khi chưa nhìn hết phần đường đối diện sau đỉnh. Phương án an toàn đề xuất: Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "다리 꼭대기에서 도로 방향의 시야가 끊깁니다. 꼭대기 너머 맞은편 도로가 다 보이기 전에는 앞지르지 마세요. 제안하는 안전한 방법: 시야가 제한된 경사 꼭대기에서 앞지르지 마세요. 속도를 줄이고 조건이 되는 구간까지 앞차 뒤에 있으세요.",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu.":
    "오토바이가 다리 아래에서 회전하거나 차량 흐름에 들어갈 때 교각이나 구조물이 살피는 방향을 막습니다.",
  "Trụ cầu to che hướng nhìn của người đang rẽ hoặc nhập dòng dưới gầm cầu. Xe chạy trên hướng ưu tiên bị trụ che cho đến lúc rất gần, và cũng không thấy xe máy. Giảm tốc, dịch ra chỗ nhìn được qua trụ rồi nhường xe ưu tiên trước khi rẽ.":
    "큰 교각이 다리 아래에서 회전하거나 흐름에 들어가는 사람의 시야를 가립니다. 우선 방향의 차는 매우 가까워질 때까지 교각에 가려지고, 그 차도 오토바이를 볼 수 없습니다. 속도를 줄이고, 교각 너머가 보이는 곳으로 옮겨, 돌기 전에 우선 차량에 양보하세요.",
  "Rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác.": "다른 차를 확인하지 않고 교각 뒤에서 가로질러 돌기.",
  "Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "속도를 줄이고, 교각에 가려지지 않는 곳에서 더 잘 살피고, 돌기 전에 우선 방향의 차에 양보하세요.",
  "Bạn ra từ đường nhánh dưới gầm cầu vượt, muốn rẽ trái. Dừng ở vạch, nhìn bên trái trống, bạn băng qua nửa đường bên này rồi rẽ luôn qua khe dải phân cách – hàng trụ cầu và bồn cây che kín chiều xe bên kia. Ô tô đang tới ở làn trong chỉ hiện ra khi bạn đã ra giữa làn.":
    "나는 고가도로 아래 샛길에서 나와 좌회전하려 한다. 정지선에서 멈춰 왼쪽이 빈 것을 보고 이쪽 절반을 건넌 뒤 곧장 중앙분리대 틈으로 돈다. 줄지은 교각과 화단이 반대 방향을 완전히 가린다. 안쪽 차로로 오는 자동차는 내가 이미 차로 가운데로 나온 뒤에야 나타난다.",
  "Qua nửa đường bên này, bạn dừng hẳn ở mép khe dải phân cách (đầu xe chưa ra làn), nhìn qua khe giữa các trụ cầu sang chiều bên kia. Thấy ô tô đang tới, bạn nhường cho ô tô qua hẳn rồi mới rẽ trái vào làn ngoài.":
    "이쪽 절반을 건넌 뒤, 나는 중앙분리대 틈 끝에서 완전히 멈춘다(차 앞부분은 아직 차로에 나가지 않았다). 교각 사이로 반대 방향을 본다. 자동차가 오는 것을 보고 다 지나가게 한 뒤, 바깥 차로로 좌회전한다.",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 다리 아래에서 회전하거나 차량 흐름에 들어갈 때 교각이나 구조물이 살피는 방향을 막습니다. 위험의 원인은 지형 때문에 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “다른 차를 확인하지 않고 교각 뒤에서 가로질러 돌기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy rẽ/nhập dòng dưới cầu, ô tô đi ngang bị trụ cầu che.": "다리 아래에서 회전하거나 흐름에 들어가는 오토바이, 교각에 가려져 지나가는 자동차.",
  "Đường gom bên dưới cầu vượt có trụ cầu lớn sát khu vực rẽ.": "고가도로 아래 옆 도로로, 회전하는 곳 바로 옆에 큰 교각이 있습니다.",
  "Xe máy từ nhánh rẽ; ô tô đi trên đường gom; trụ bê tông chắn tầm nhìn.": "샛길에서 오는 오토바이, 옆 도로를 달리는 자동차, 시야를 막는 콘크리트 교각.",
  "Giả định: Trung bình, xe nối nhau qua nút giao nhiều nhánh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 갈래가 많은 교차로를 차들이 잇따라 지나갑니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển chỉ hướng làn, W.205/W.208 tùy phân cấp giao lộ; vạch dừng nếu có.":
    "어울릴 수 있는 표지: 차로 방향 표지, 교차로 우선 관계에 따라 W.205/W.208, 있다면 정지선.",
  "Trụ cầu là vật che cố định rất rộng; dừng tại vị trí nhìn được dòng xe nhưng không lấn vào dòng đang chạy. Phương án an toàn đề xuất: Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "교각은 매우 넓은 고정 장애물입니다. 차량 흐름이 보이되 달리는 흐름으로 들어가지 않는 자리에 멈추세요. 제안하는 안전한 방법: 속도를 줄이고, 교각에 가려지지 않는 곳에서 더 잘 살피고, 돌기 전에 우선 방향의 차에 양보하세요.",
  "Xe máy vào khúc cua sát vách núi, đối diện ô tô xanh vừa ló ra bên kia mỏm đá.":
    "바위벽 바로 옆 굽은 길로 들어가는 오토바이가, 바위 건너편에서 막 나타난 파란 차와 마주한다.",
  "Mỏm núi che ô tô ngược chiều cho tới khi cả hai xe đã vào khúc cua.": "두 차가 모두 굽은 길에 들어설 때까지 산모퉁이가 맞은편 차를 가린다.",
  "Xe máy vượt bên trái xe tải gần đỉnh cầu, đối diện ô tô xanh vừa hiện ra ở dốc bên kia.":
    "오토바이가 다리 꼭대기 가까이에서 트럭을 왼쪽으로 앞지르며, 건너편 경사에 막 나타난 파란 차와 마주한다.",
  "Đỉnh dốc che xe từ phía đối diện cho tới khi xe máy đã lấn sang để vượt.": "오토바이가 앞지르려고 이미 나갈 때까지 경사 꼭대기가 맞은편 차를 가린다.",
  "Xe máy rẽ dưới gầm cầu khi ô tô cam xuất hiện cạnh một trụ cầu xám lớn.": "오토바이가 다리 아래에서 돌 때 큰 회색 교각 옆에 주황색 자동차가 나타난다.",
  "Trụ cầu che ô tô đang tới cho đến khi xe máy đã bắt đầu rẽ.": "오토바이가 이미 돌기 시작할 때까지 교각이 다가오는 자동차를 가린다.",
};
export default dict;
