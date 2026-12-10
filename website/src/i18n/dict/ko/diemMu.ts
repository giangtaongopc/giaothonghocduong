// Từ điển Điểm mù xe lớn (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Luật trích dẫn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe container": "컨테이너 트럭",
  Container: "컨테이너",
  "xe container": "컨테이너 트럭",
  "Đây là một xe container": "이것은 컨테이너 트럭입니다",
  "Dài khoảng 16 mét, cabin cao gần gấp đôi bạn. Tài xế ngồi bên trái, nhìn đường qua kính chắn gió và các gương chiếu hậu. Nhưng vẫn có những chỗ tài xế không thể nhìn thấy…":
    "길이 약 16미터, 운전석 높이는 여러분 키의 거의 두 배입니다. 운전자는 왼쪽에 앉아 앞유리와 백미러로 도로를 봅니다. 그래도 운전자가 전혀 볼 수 없는 곳이 있습니다…",
  "Dài nhất, có rơ-moóc phía sau: khi rẽ, thùng xe cắt vào phía trong cua rất sâu.":
    "가장 길고 뒤에 트레일러가 있습니다. 회전할 때 적재함이 커브 안쪽으로 깊이 파고듭니다.",
  "Không đi song song bên phải xe": "트럭 오른쪽에서 나란히 달리지 않기",
  "Tránh xa góc cua khi xe rẽ": "트럭이 회전할 때 모퉁이에서 멀리 떨어지기",
  "Không chen lên trước mũi xe": "차 앞머리 앞으로 끼어들지 않기",
  "Vùng mù phía trước": "전방 사각지대",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch; bạn chen vào khoảng trống sát mũi xe thì tài xế không thấy, hoặc cùng lắm chỉ thấy đỉnh mũ của bạn.":
    "트럭과 컨테이너 트럭의 운전석은 매우 높습니다. 운전자는 차 바로 앞의 사람이나 작은 차량을 보지 못합니다. 트럭이 정지선에서 멀리 떨어져 서 있으면 정지선에 선 여러분이 보이지만, 차 앞의 빈틈으로 끼어들면 운전자는 여러분을 보지 못하거나 기껏해야 헬멧 꼭대기만 봅니다.",
  "Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.": "빨간불에 멈출 때 큰 차 바로 앞으로 끼어들지 마세요.",
  "Vùng mù bên phải – lớn nhất": "오른쪽 사각지대 – 가장 큼",
  "Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương.":
    "가장 큰 사각지대입니다. 운전자가 왼쪽에 앉아 있어서 거울을 보더라도 차 오른쪽 바로 옆의 여러분을 보기가 매우 어렵습니다.",
  "Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.": "신호를 기다릴 때 큰 차 오른쪽 바로 옆에 서지 말고, 오른쪽으로 추월하지 마세요.",
  "Vùng mù bên trái": "왼쪽 사각지대",
  "Ngay sau cửa tài xế có một vùng hẹp mà gương trái không bao quát hết.": "운전석 문 바로 뒤에 왼쪽 거울로 다 보이지 않는 좁은 구역이 있습니다.",
  "Không đi song song sát thân xe.": "차체 바로 옆에서 나란히 달리지 마세요.",
  "Vùng mù phía sau": "후방 사각지대",
  "Thùng xe che kín phía sau. Tài xế không thể thấy bạn khi bạn bám sát đuôi xe.":
    "적재함이 뒤를 완전히 가립니다. 차 꽁무니에 바짝 붙으면 운전자는 여러분을 볼 수 없습니다.",
  "Giữ khoảng cách, đừng bám đuôi – nhất là khi xe có thể lùi.": "거리를 두고 바짝 따라가지 마세요 – 특히 차가 후진할 수 있을 때.",
  "Khi xe rẽ": "트럭이 회전할 때",
  "Thùng xe cắt vào phía trong cua": "적재함이 커브 안쪽으로 파고듦",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của đuôi thùng. Đuôi thùng đi lệch vào phía trong khá nhiều – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Hãy chờ phía sau như bạn trong hình.":
    "노란 선은 차 앞머리가 지나는 길, 빨간 선은 적재함 끝이 지나는 길입니다. 적재함 끝은 커브 안쪽으로 꽤 많이 치우칩니다 – 오른쪽 모퉁이에 바짝 서 있는 사람은 운전석이 지나간 뒤에도 적재함에 치일 수 있습니다. 그림 속 학생처럼 뒤에서 기다리세요.",
  "Mũi xe": "차 앞머리",
  "Đuôi thùng": "적재함 끝",
  "4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.":
    "사각지대 4곳: 앞, 오른쪽(가장 큼), 왼쪽, 뒤. 운전자가 볼 수 있는 곳에서 기다리고, 거리를 두고, 큰 차에 길을 양보하세요.",
  "Trước khi rẽ, tài xế phải quan sát, giảm tốc độ, bật tín hiệu báo rẽ và chỉ rẽ khi bảo đảm an toàn.":
    "회전하기 전에 운전자는 주위를 살피고, 속도를 줄이고, 방향 지시등을 켜고, 안전할 때만 회전해야 한다.",
  "Khi rẽ, người lái xe phải nhường đường cho người đi bộ, xe thô sơ (xe đạp điện là xe thô sơ – Điều 34) và xe đi ngược chiều.":
    "회전할 때 운전자는 보행자, 비동력 차량(전기자전거는 비동력 차량 – 제34조), 마주 오는 차량에 길을 양보해야 한다.",
  "Xe tải thùng": "탑차(박스 트럭)",
  "Xe tải": "트럭",
  "xe tải": "트럭",
  "Đây là một xe tải thùng": "이것은 탑차입니다",
  "Xe tải chở hàng trong phố, dài khoảng 8,6 mét. Cabin cao gần bằng xe container, thùng hàng kín che hết phía sau: tài xế chỉ nhìn được ra sau qua hai gương hai bên.":
    "시내를 다니는 배송 트럭으로 길이 약 8.6미터입니다. 운전석은 컨테이너 트럭만큼 높고, 닫힌 적재함이 뒤를 모두 가립니다. 운전자는 양쪽 거울로만 뒤를 볼 수 있습니다.",
  "Nhỏ hơn container nhưng thùng kín che hết phía sau – nguy hiểm nhất là lúc xe lùi.":
    "컨테이너보다 작지만 닫힌 적재함이 뒤를 모두 가립니다 – 후진할 때가 가장 위험합니다.",
  "Xe lùi: tránh xa phía sau": "후진 중: 뒤에서 멀리 떨어지기",
  "Không đứng, không cúi nhặt đồ sát đầu xe": "차 앞에 서 있거나 몸을 숙여 물건을 줍지 않기",
  "Không đi song song bên phải": "오른쪽에서 나란히 달리지 않기",
  "Cabin cao, mép kính chắn gió cao hơn 2 mét: bạn đi xe đạp điện dừng ở vạch, xe tải dừng cách phía sau nên tài xế thấy bạn. Nhưng nếu bạn chen lên sát mũi xe, người bạn thấp hơn tia nhìn qua mép kính – tài xế cùng lắm chỉ thấy đỉnh mũ, rất dễ bỏ sót bạn.":
    "운전석이 높고 앞유리 아래 끝이 2미터가 넘습니다. 전기자전거를 타고 정지선에 서고 트럭이 뒤에 서면 운전자는 여러분을 봅니다. 하지만 차 앞머리에 바짝 붙으면 여러분 몸이 유리 아래 끝을 지나는 시선보다 낮아져, 운전자는 기껏해야 헬멧 꼭대기만 보고 여러분을 놓치기 쉽습니다.",
  "Đừng chen lên, đừng đứng hay cúi xuống ngay trước đầu xe tải.": "앞으로 끼어들지 말고, 트럭 바로 앞에 서거나 쪼그려 앉지 마세요.",
  "Vùng mù bên phải": "오른쪽 사각지대",
  "Tài xế ngồi bên trái nên khó thấy sát bên phải, nhất là cạnh cửa phụ và đoạn đầu thùng hàng.":
    "운전자가 왼쪽에 앉아 있어 오른쪽 가까이, 특히 조수석 문 옆과 적재함 앞부분을 보기 어렵습니다.",
  "Không đi song song bên phải, không vượt bên phải xe tải.": "오른쪽에서 나란히 달리지 말고, 트럭을 오른쪽으로 추월하지 마세요.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thùng hàng, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "왼쪽 거울에는 차체에 붙은 좁은 띠만 보입니다. 차체에서 1미터 넘게 떨어진 적재함 옆은 왼쪽 거울도 운전자의 눈도 닿지 않는 곳입니다.",
  "Vùng mù phía sau – rất lớn": "후방 사각지대 – 매우 큼",
  "Thùng kín che hết phía sau. Tài xế không thể nhìn thẳng ra sau – bạn đứng sát đuôi xe là hoàn toàn bị khuất.":
    "닫힌 적재함이 뒤를 모두 가립니다. 운전자는 뒤를 똑바로 볼 수 없습니다 – 차 꽁무니 바로 뒤에 서 있으면 완전히 가려집니다.",
  "Không đứng, không đi sát sau đuôi xe tải.": "트럭 꽁무니 바로 뒤에 서거나 걷지 마세요.",
  "Khi xe lùi": "트럭이 후진할 때",
  "Xe tải lùi vào cổng, vào ngõ": "대문이나 골목으로 후진하는 트럭",
  "Xe tải chở hàng hay lùi vào ngõ, vào cổng để giao hàng. Thấy đèn lùi màu trắng sáng, có thể nghe tiếng “tít tít”: tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế. Luật yêu cầu tài xế khi lùi phải quan sát hai bên và phía sau – nhưng bạn đừng trông chờ tài xế nhìn thấy mình.":
    "배송 트럭은 짐을 내리려고 골목이나 대문으로 자주 후진합니다. 하얀 후진등이 켜지고 “삐삐” 소리가 들리면 차 뒤에서 멀리 떨어져 운전자의 얼굴이 보이는 곳에 서세요. 법은 운전자가 후진할 때 양옆과 뒤를 살피도록 하지만, 운전자가 여러분을 볼 거라고 믿어서는 안 됩니다.",
  "Xe tải cũng có đủ 4 vùng mù. Phía sau gần như không nhìn thấy gì – khi xe lùi, hãy tránh thật xa phía sau.":
    "트럭에도 사각지대 4곳이 모두 있습니다. 뒤는 거의 보이지 않으니, 후진할 때는 뒤에서 멀리 떨어지세요.",
  "Khi lùi, tài xế phải quan sát hai bên và phía sau, có tín hiệu lùi và chỉ lùi khi bảo đảm an toàn.":
    "후진할 때 운전자는 양옆과 뒤를 살피고, 후진 신호를 보내고, 안전할 때만 후진해야 한다.",
  "Không được lùi xe ở nơi đường giao nhau, trên phần đường dành cho người đi bộ qua đường, nơi tầm nhìn bị che khuất…":
    "교차로, 횡단보도, 시야가 가려진 곳… 에서는 후진해서는 안 된다.",
  "Xe trộn bê tông": "레미콘 트럭",
  "Trộn bê tông": "레미콘",
  "xe trộn bê tông": "레미콘 트럭",
  "Đây là một xe trộn bê tông": "이것은 레미콘 트럭입니다",
  "Còn gọi là xe bồn trộn bê tông. Thùng trộn phía sau luôn quay để bê tông không đông cứng. Xe chở đầy rất nặng, cabin rất cao, thường ra vào công trường.":
    "콘크리트 믹서 트럭이라고도 합니다. 뒤의 드럼은 콘크리트가 굳지 않도록 계속 돕니다. 가득 실으면 매우 무겁고, 운전석이 매우 높으며, 공사장에 자주 드나듭니다.",
  "Cabin rất cao nên vùng mù phía trước rất dài; xe chở đầy rất nặng, khó dừng gấp.":
    "운전석이 매우 높아 전방 사각지대가 매우 길고, 가득 실으면 매우 무거워 급정거가 어렵습니다.",
  "Không chen lên trước mũi xe khi chờ đèn": "신호 대기 중 차 앞으로 끼어들지 않기",
  "Tránh xa xe ở cổng công trường": "공사장 출입구에서는 트럭과 멀리 떨어지기",
  "Vùng mù phía trước – rất dài": "전방 사각지대 – 매우 김",
  "Cabin xe trộn bê tông thường rất cao, nên chỗ tài xế không thấy trước mũi xe còn dài hơn xe container – che khuất cả một bạn đi xe đạp điện chen vào sát đầu xe. Xe dừng cách xa vạch thì tài xế mới thấy bạn đang dừng ở vạch.":
    "레미콘의 운전석은 보통 매우 높아서, 차 앞에서 운전자가 볼 수 없는 구역이 컨테이너 트럭보다도 깁니다 – 차 앞에 끼어든 전기자전거 학생이 통째로 가려질 정도입니다. 트럭이 정지선에서 멀리 서 있어야 정지선에 선 여러분이 보입니다.",
  "Khi chờ đèn đỏ, dừng phía sau xe, đừng chen lên trước mũi xe.": "빨간불을 기다릴 때는 차 뒤에 서고, 차 앞으로 끼어들지 마세요.",
  "Kéo dài từ cửa phụ dọc theo thùng trộn. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải.":
    "조수석 문에서 믹서 드럼을 따라 이어집니다. 운전자가 왼쪽에 앉아 있어 오른쪽 가까이의 여러분을 보기가 매우 어렵습니다.",
  "Không đi song song, không vượt bên phải.": "나란히 달리지 말고, 오른쪽으로 추월하지 마세요.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau cửa tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "왼쪽 거울에는 차체에 붙은 좁은 띠만 보입니다. 차체에서 1미터 넘게 떨어진, 운전석 문 뒤쪽 옆은 왼쪽 거울도 운전자의 눈도 닿지 않는 곳입니다.",
  "Thùng trộn và máng đổ bê tông che kín phía sau. Ở công trường, xe hay phải lùi.":
    "믹서 드럼과 배출 슈트가 뒤를 완전히 가립니다. 공사장에서는 자주 후진합니다.",
  "Tránh xa phía sau xe, nhất là gần cổng công trường.": "차 뒤에서 멀리 떨어지세요. 특히 공사장 출입구 근처에서.",
  "Khi đèn chuyển xanh": "신호가 초록불로 바뀔 때",
  "Xe lăn bánh – tài xế không thấy bạn": "차가 출발합니다 – 운전자는 여러분을 보지 못합니다",
  "Bạn chen vào khoảng trống ngay sát mũi xe trộn bê tông đang chờ đèn. Đèn chuyển xanh, xe bắt đầu lăn bánh – nhưng tài xế không nhìn thấy bạn! Xe chở đầy bê tông rất nặng nên cũng khó dừng gấp. Đừng chen lên trước mũi xe lớn: dừng phía sau, chờ xe đi rồi mới đi.":
    "신호를 기다리는 레미콘 바로 앞 빈틈에 끼어들었습니다. 초록불이 켜지고 차가 움직이기 시작합니다 – 그런데 운전자는 여러분을 보지 못합니다! 콘크리트를 가득 실은 차는 매우 무거워 급정거도 어렵습니다. 큰 차 앞으로 끼어들지 말고, 뒤에 섰다가 차가 간 다음에 출발하세요.",
  "Cabin càng cao, vùng mù phía trước càng dài. Với xe trộn bê tông: không chen lên trước mũi xe, không đi sát bên phải, tránh xa phía sau.":
    "운전석이 높을수록 전방 사각지대가 길어집니다. 레미콘을 만나면: 차 앞으로 끼어들지 않기, 오른쪽에 붙지 않기, 뒤에서 멀리 떨어지기.",
  "Nghiên cứu ở Anh cho thấy chiều cao cabin là yếu tố chính quyết định vùng mù lớn hay nhỏ. Với xe công trình, người đứng trước đầu xe có thể bị khuất ở khoảng cách trung bình gần gấp 3 lần so với xe tải giao hàng.":
    "영국의 연구에 따르면 사각지대의 크기를 결정하는 주요 요인은 운전석 높이입니다. 공사 차량에서는 차 앞에 선 사람이 가려지는 평균 거리가 배송 트럭의 거의 3배입니다.",
  "Ở khu vực trường học, khu vực đang thi công…, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "학교 구역, 공사 중인 구역… 에서 운전자는 주위를 살피고, 속도를 줄이거나 멈춰서 안전을 확보해야 한다.",
  "Xe bồn chở xăng dầu": "유조차",
  "Bồn xăng dầu": "유조차",
  "xe bồn xăng dầu": "유조차",
  "Đây là một xe bồn chở xăng dầu": "이것은 유조차입니다",
  "Xe chở hàng nguy hiểm, dễ cháy nổ. Bồn chứa dài che kín phía sau. Khi phanh gấp hay rẽ, xăng dầu trong bồn dồn mạnh làm xe khó dừng và dễ mất thăng bằng.":
    "불이 붙거나 폭발하기 쉬운 위험물을 실어 나릅니다. 긴 탱크가 뒤를 모두 가립니다. 급제동하거나 회전할 때 탱크 안의 연료가 크게 쏠려 차가 멈추기 어렵고 균형을 잃기 쉽습니다.",
  "Chở hàng dễ cháy nổ: tránh xa, không bám đuôi, không vượt ẩu.": "인화성 화물을 싣고 있습니다: 멀리 떨어지고, 바짝 따라가지 말고, 무리하게 추월하지 마세요.",
  "Giữ khoảng cách, không bám đuôi": "거리를 두고 바짝 따라가지 않기",
  "Không vượt ẩu, không đi song song": "무리하게 추월하지 않기, 나란히 달리지 않기",
  "Không đốt lửa gần xe bồn": "유조차 근처에서 불 피우지 않기",
  "Cabin cao, tài xế khó thấy người và xe nhỏ ở sát trước đầu xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch.":
    "운전석이 높아 운전자는 차 바로 앞의 사람이나 작은 차량을 보기 어렵습니다. 트럭이 정지선에서 멀리 서 있어서 정지선에 선 여러분은 보입니다.",
  "Không chen lên trước mũi xe khi chờ đèn.": "신호 대기 중 차 앞으로 끼어들지 마세요.",
  "Kéo dài dọc theo cửa phụ và bồn chứa. Tài xế ngồi bên trái nên khó thấy bạn ở sát bên phải.":
    "조수석 문과 탱크를 따라 이어집니다. 운전자가 왼쪽에 앉아 있어 오른쪽 가까이의 여러분을 보기 어렵습니다.",
  "Bồn chứa che kín phía sau. Bám đuôi xe bồn vừa bị khuất, vừa nguy hiểm nếu xe phanh gấp.":
    "탱크가 뒤를 모두 가립니다. 유조차에 바짝 붙으면 가려질 뿐 아니라 급제동할 때 위험합니다.",
  "Giữ khoảng cách xa phía sau.": "뒤에서 충분한 거리를 두세요.",
  "Xe chở hàng nguy hiểm": "위험물 운송 차량",
  "Nhận biết và tránh xa": "알아보고 멀리하기",
  "Xe chở xăng dầu có biểu trưng hàng nguy hiểm (hình thoi màu đỏ có ngọn lửa) và chữ CẤM LỬA. Luật yêu cầu người điều khiển phương tiện – kể cả xe đạp điện – khi gặp xe chở hàng nguy hiểm phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn. Không đi sát, không bám đuôi, không vượt ẩu; không đốt lửa gần xe. Thấy xe bồn gặp nạn, rò rỉ: tránh thật xa và báo người lớn gọi 114.":
    "유조차에는 위험물 표지(불꽃이 그려진 빨간 마름모)와 “화기 엄금”(CẤM LỬA) 글자가 있습니다. 법은 전기자전거를 포함한 차량 운전자가 위험물 운송 차량을 만나면 주위를 살피고, 속도를 줄이거나 멈춰서 안전을 확보하도록 합니다. 가까이 가지 말고, 바짝 따라가지 말고, 무리하게 추월하지 말고, 차 근처에서 불을 쓰지 마세요. 유조차 사고나 누출을 보면 멀리 피하고 어른에게 114(소방)에 전화해 달라고 하세요.",
  "Xe bồn có đủ 4 vùng mù như xe tải lớn, lại chở hàng dễ cháy nổ. Giữ khoảng cách, không bám đuôi, không vượt ẩu.":
    "유조차에는 대형 트럭처럼 사각지대 4곳이 있고, 게다가 인화성 화물을 싣고 있습니다. 거리를 두고, 바짝 따라가지 말고, 무리하게 추월하지 마세요.",
  "Gặp xe chở hàng hóa nguy hiểm: phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "위험물 운송 차량을 만나면: 주위를 살피고, 속도를 줄이거나 멈춰서 안전을 확보해야 한다.",
  "Xe chở hàng nguy hiểm phải dán biểu trưng nhận diện, lắp đèn và tín hiệu cảnh báo – nhờ vậy bạn nhận ra để tránh xa.":
    "위험물 운송 차량은 식별 표지를 붙이고 경고등과 경고 신호를 달아야 한다 – 그래서 알아보고 멀리할 수 있습니다.",
  "Xe buýt, xe đưa đón học sinh": "버스, 통학 버스",
  "Xe buýt": "버스",
  "xe buýt": "버스",
  "Đây là một xe đưa đón học sinh": "이것은 통학 버스입니다",
  "Xe buýt và xe đưa đón học sinh có đầu bằng, kính chắn gió rộng và thấp, nên tài xế nhìn phía trước tốt hơn xe tải. Nhưng thân xe dài vẫn có vùng mù – và chính chiếc xe đang dừng cũng che khuất bạn với các xe khác.":
    "버스와 통학 버스는 앞이 평평하고 앞유리가 넓고 낮아서 운전자가 트럭보다 앞을 잘 봅니다. 하지만 긴 차체에는 여전히 사각지대가 있고, 서 있는 버스 자체가 다른 차들로부터 여러분을 가립니다.",
  "Ít vùng mù phía trước hơn xe tải; nguy hiểm nhất là lúc lên, xuống xe và băng qua đầu xe.":
    "전방 사각지대는 트럭보다 작습니다. 가장 위험한 때는 타고 내릴 때와 버스 앞을 가로지를 때입니다.",
  "Chờ xe trên vỉa hè, lùi xa mép đường": "보도에서 버스를 기다리고, 차도 가장자리에서 물러서기",
  "Xuống xe: không băng qua đầu hay đuôi xe": "내린 뒤: 버스 앞이나 뒤로 길을 건너지 않기",
  "Không đứng sát bánh sau": "뒷바퀴 가까이에 서지 않기",
  "Vùng mù phía trước – nhỏ": "전방 사각지대 – 작음",
  "Kính chắn gió thấp nên vùng mù phía trước nhỏ: bạn đi xe đạp điện dừng ở vạch, xe buýt dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng một bạn nhỏ cúi nhặt đồ sát đầu xe, hay đứng ở góc trước bên phải – chỗ cột kính và gương che – vẫn có thể bị khuất.":
    "앞유리가 낮아서 전방 사각지대가 작습니다. 전기자전거를 타고 정지선에 서고 버스가 뒤에 서면 운전자는 여러분을 똑똑히 봅니다. 하지만 버스 바로 앞에서 몸을 숙여 물건을 줍는 어린아이나, 앞유리 기둥과 거울에 가리는 오른쪽 앞 모서리에 선 아이는 여전히 가려질 수 있습니다.",
  "Đừng đứng hay cúi nhặt đồ sát đầu xe buýt.": "버스 바로 앞에 서 있거나 몸을 숙여 물건을 줍지 마세요.",
  "Bên phải là phía cửa lên xuống. Từ sau cửa tới bánh sau là chỗ tài xế khó thấy nhất.":
    "오른쪽은 타고 내리는 문 쪽입니다. 문 뒤에서 뒷바퀴까지가 운전자가 가장 보기 어려운 곳입니다.",
  "Không chạy theo xe, không đứng sát bánh sau khi xe sắp chạy.": "버스를 쫓아 달리지 말고, 출발하려 할 때 뒷바퀴 가까이에 서지 마세요.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "왼쪽 거울에는 차체에 붙은 좁은 띠만 보입니다. 차체에서 1미터 넘게 떨어진, 운전석 뒤쪽 옆은 왼쪽 거울도 운전자의 눈도 닿지 않는 곳입니다.",
  "Tài xế khó thấy sát phía sau xe, nhất là khi xe đông người che mất kính sau.":
    "운전자는 버스 바로 뒤를 보기 어렵습니다. 특히 사람이 많아 뒷유리가 가려질 때 그렇습니다.",
  "Không đi vòng ra sau đuôi xe để qua đường.": "길을 건너려고 버스 뒤로 돌아가지 마세요.",
  "Ở điểm dừng xe buýt": "버스 정류장에서",
  "Đừng băng qua đầu xe buýt": "버스 앞으로 길을 건너지 않기",
  "Chờ xe trên vỉa hè, đứng lùi xa mép đường; chỉ lên xe khi xe đã dừng hẳn. Xuống xe rồi, đừng băng qua đường ngay trước đầu hay sau đuôi xe: xe đang dừng che khuất bạn, xe phía sau vượt lên không thấy bạn. Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ đường.":
    "보도에서 버스를 기다리고, 차도 가장자리에서 충분히 물러서 있으세요. 버스가 완전히 멈춘 뒤에만 타세요. 내린 뒤에는 버스 바로 앞이나 뒤로 길을 건너지 마세요: 서 있는 버스가 여러분을 가려서 뒤에서 추월하는 차가 여러분을 보지 못합니다. 버스가 떠난 뒤 양쪽을 살피고 횡단보도가 있는 곳에서 건너세요.",
  "Xe buýt có 4 vùng mù; bên phải – phía cửa lên xuống – rộng hơn bên trái. Lên, xuống xe đúng cách và đừng băng qua đầu xe buýt.":
    "버스에는 사각지대 4곳이 있고, 타고 내리는 문이 있는 오른쪽이 왼쪽보다 넓습니다. 바르게 타고 내리고, 버스 앞으로 길을 건너지 마세요.",
  "Xe ô tô kinh doanh vận tải chuyên chở học sinh phải sơn màu vàng đậm và có dấu hiệu nhận biết – nhờ vậy xe đưa đón học sinh dễ nhận ra từ xa.":
    "학생을 태우는 운송 사업용 자동차는 진한 노란색으로 칠하고 식별 표시를 해야 한다 – 그래서 통학 버스는 멀리서도 쉽게 알아볼 수 있습니다.",
  "Ở điểm dừng có khách đang lên, xuống xe, các xe khác phải quan sát, giảm tốc độ hoặc dừng lại.":
    "승객이 타고 내리는 정류장에서는 다른 차량이 주위를 살피고, 속도를 줄이거나 멈춰야 한다.",
  "Người đi bộ chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm; nơi không có thì quan sát kỹ và ra tín hiệu bằng tay.":
    "보행자는 신호등, 횡단보도, 육교 또는 지하도가 있는 곳에서만 길을 건너야 한다. 없는 곳에서는 잘 살피고 손으로 신호를 해야 한다.",
  "Xe ô tô kinh doanh vận tải chở học sinh phải có thiết bị ghi nhận hình ảnh học sinh, thiết bị cảnh báo chống bỏ quên trẻ em trên xe và màu sơn theo quy định của Chính phủ.":
    "학생을 태우는 운송 사업용 자동차는 학생 영상 기록 장치, 어린이 방치 방지 경보 장치를 갖추고 정부가 정한 색으로 칠해야 한다.",
  "Xe khách giường nằm": "침대 버스",
  "Giường nằm": "침대 버스",
  "xe giường nằm": "침대 버스",
  "Đây là một xe khách giường nằm": "이것은 침대 버스입니다",
  "Dài khoảng 12 mét, cao gần 4 mét, bên trong có hai tầng giường. Xe thường chạy đường dài, cả ban đêm. Thân xe rất dài nên vùng mù bên phải trải gần hết thân xe.":
    "길이 약 12미터, 높이 거의 4미터이고 안에 2층 침대가 있습니다. 밤을 포함해 장거리를 자주 달립니다. 차체가 매우 길어서 오른쪽 사각지대가 차체 거의 전체에 걸쳐 있습니다.",
  "Dài 12 mét: vùng mù bên phải kéo dài gần hết thân xe; khi rẽ, phần sau xe cắt vào phía trong cua.":
    "길이 12미터: 오른쪽 사각지대가 차체 거의 전체에 걸칩니다. 회전할 때 뒷부분이 커브 안쪽으로 파고듭니다.",
  "Xe bật xi nhan phải: dừng lại phía sau": "오른쪽 깜빡이를 켜면: 뒤에서 멈추기",
  "Kính chắn gió rộng nên vùng mù phía trước nhỏ hơn xe tải: bạn đi xe đạp điện dừng ở vạch, xe dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng sát đầu xe – nhất là góc trước bên phải – vẫn có chỗ khuất.":
    "앞유리가 넓어서 전방 사각지대가 트럭보다 작습니다. 전기자전거를 타고 정지선에 서고 버스가 뒤에 서면 운전자는 여러분을 똑똑히 봅니다. 하지만 차 바로 앞 – 특히 오른쪽 앞 모서리 – 에는 여전히 가려지는 곳이 있습니다.",
  "Đừng đứng sát đầu xe khi xe đang dừng.": "차가 서 있을 때 차 앞에 바짝 서지 마세요.",
  "Vùng mù bên phải – rất dài": "오른쪽 사각지대 – 매우 김",
  "Kéo dài theo thân xe 12 mét. Khi xe chuyển làn sang phải hay tấp vào lề đón khách, người đi xe máy, xe đạp điện ở bên phải rất dễ bị khuất.":
    "12미터 차체를 따라 이어집니다. 버스가 오른쪽 차로로 바꾸거나 손님을 태우려고 길가에 댈 때, 오른쪽의 오토바이나 전기자전거를 탄 사람은 매우 쉽게 가려집니다.",
  "Thấy xe khách bật xi nhan phải: giảm tốc, dừng lại phía sau.": "버스가 오른쪽 깜빡이를 켜면: 속도를 줄이고 뒤에서 멈추세요.",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, dọc thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "왼쪽 거울에는 차체에 붙은 좁은 띠만 보입니다. 차체에서 1미터 넘게 떨어진, 운전석 뒤쪽 차체를 따라가는 곳은 왼쪽 거울도 운전자의 눈도 닿지 않는 곳입니다.",
  "Hai tầng giường che kín bên trong, tài xế không nhìn được ra phía sau qua kính sau. Sát đuôi xe là vùng khuất.":
    "2층 침대가 안을 가려서 운전자는 뒷유리로 뒤를 볼 수 없습니다. 차 꽁무니 바로 뒤는 가려지는 곳입니다.",
  "Giữ khoảng cách, không bám đuôi.": "거리를 두고 바짝 따라가지 마세요.",
  "Thân dài: phần sau cắt vào trong cua": "긴 차체: 뒷부분이 커브 안쪽으로 파고듦",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của góc sau bên phải. Thân xe dài nên khi rẽ phải, phần sau đi lệch vào phía trong cua so với đầu xe. Đừng đi song song bên phải xe khách đang bật xi nhan phải – dừng lại phía sau, chờ xe rẽ xong.":
    "노란 선은 버스 앞머리가 지나는 길, 빨간 선은 오른쪽 뒤 모서리가 지나는 길입니다. 차체가 길어서 오른쪽으로 돌 때 뒷부분이 앞보다 커브 안쪽으로 지나갑니다. 오른쪽 깜빡이를 켠 버스 오른쪽에서 나란히 달리지 말고, 뒤에서 멈춰 회전이 끝날 때까지 기다리세요.",
  "Góc sau bên phải": "오른쪽 뒤 모서리",
  "Thân xe càng dài, vùng mù hai bên càng dài. Không đi song song, không vượt bên phải, chờ xe rẽ xong rồi mới đi.":
    "차체가 길수록 양옆 사각지대도 깁니다. 나란히 달리지 말고, 오른쪽으로 추월하지 말고, 회전이 끝난 뒤에 출발하세요.",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ đi làn bên phải trong cùng. Lời khuyên an toàn (không phải câu chữ của luật): vì vậy khi đi xe đạp điện, bạn thường ở ngay cạnh vùng mù bên phải của xe lớn – rộng hơn hẳn bên trái, nên đừng đi song song sát bên phải xe lớn.":
    "차로가 그어진 도로의 같은 방향에서 비동력 차량은 가장 오른쪽 차로로 다닙니다. 안전 조언(법 조문이 아님): 그래서 전기자전거를 탈 때 여러분은 큰 차의 오른쪽 사각지대 바로 옆에 있을 때가 많습니다 – 오른쪽은 왼쪽보다 훨씬 넓으니 큰 차 오른쪽에 바짝 붙어 나란히 달리지 마세요.",
  "Xe đạp điện thuộc nhóm xe thô sơ.": "전기자전거는 비동력 차량에 속한다.",
  "Khi vượt phải vượt bên trái; chỉ được vượt bên phải khi xe phía trước đang rẽ trái (hoặc có tín hiệu rẽ trái) hay xe chuyên dùng đang làm việc mà không vượt trái được. Lời khuyên an toàn (không phải câu chữ của luật): đừng lách lên bên phải xe lớn.":
    "추월은 왼쪽으로 해야 한다. 오른쪽 추월은 앞차가 좌회전 중(또는 좌회전 신호)이거나 작업 중인 특수 차량을 왼쪽으로 추월할 수 없을 때만 허용된다. 안전 조언(법 조문이 아님): 큰 차 오른쪽으로 빠져나가지 마세요.",
  "Đi xe đạp điện (người lái lẫn người ngồi sau) phải đội mũ bảo hiểm đạt quy chuẩn và cài quai đúng quy cách.":
    "전기자전거를 탈 때(운전자와 뒷좌석 탑승자 모두) 기준에 맞는 헬멧을 쓰고 턱끈을 올바르게 채워야 한다.",
  "Không thấy tài xế = tài xế không thấy bạn": "운전자가 안 보이면 = 운전자도 여러분을 못 봅니다",
  "Nếu bạn không nhìn thấy mặt tài xế trong gương chiếu hậu, tài xế cũng không nhìn thấy bạn.":
    "백미러에서 운전자의 얼굴이 보이지 않으면, 운전자도 여러분을 보지 못합니다.",
  "Không đi song song bên hông xe lớn": "큰 차 옆에서 나란히 달리지 않기",
  "Nhất là bên phải. Hãy đi chậm lại để xe lớn vượt qua, hoặc giữ khoảng cách phía sau.":
    "특히 오른쪽에서. 속도를 줄여 큰 차가 지나가게 하거나 뒤에서 거리를 두세요.",
  "Không vượt bên phải xe lớn": "큰 차를 오른쪽으로 추월하지 않기",
  "Bên phải là vùng mù lớn nhất. Xe lớn có thể rẽ hoặc tấp vào lề bất cứ lúc nào.":
    "오른쪽이 가장 큰 사각지대입니다. 큰 차는 언제든 회전하거나 길가에 댈 수 있습니다.",
  "Khi dừng đèn đỏ, đừng len lên đứng sát trước đầu xe lớn – tài xế không nhìn thấy bạn.":
    "빨간불에서 큰 차 바로 앞으로 비집고 들어가 서지 마세요 – 운전자는 여러분을 보지 못합니다.",
  "Không bám sát đuôi xe": "큰 차 꽁무니에 바짝 붙지 않기",
  "Giữ khoảng cách đủ xa phía sau để tài xế thấy bạn trong gương và bạn kịp phanh.":
    "운전자가 거울로 여러분을 볼 수 있고 여러분도 제때 브레이크를 잡을 수 있도록 뒤에서 충분히 거리를 두세요.",
  "Xe lớn bật xi nhan: nhường đường": "큰 차가 깜빡이를 켜면: 양보하기",
  "Thấy xe lớn bật xi nhan rẽ, hãy dừng lại phía sau, chờ xe rẽ xong rồi mới đi.": "큰 차가 회전 깜빡이를 켜면 뒤에서 멈추고, 회전이 끝난 뒤에 출발하세요.",
  "Tránh xa góc cua khi xe lớn rẽ": "큰 차가 회전할 때 모퉁이에서 멀리 떨어지기",
  "Bánh sau và thùng xe đi lệch vào phía trong cua. Đứng sát góc cua là đứng trên đường quét của thùng xe.":
    "뒷바퀴와 적재함은 커브 안쪽으로 지나갑니다. 모퉁이에 서 있는 것은 적재함이 휩쓸고 지나가는 길 위에 서 있는 것입니다.",
  "Đèn lùi, tiếng “tít tít”: tránh xa phía sau": "후진등, “삐삐” 소리: 뒤에서 멀리 떨어지기",
  "Xe lớn đang lùi thì không đi vòng ra phía sau. Chờ ở nơi tài xế nhìn thấy bạn.":
    "큰 차가 후진하고 있을 때는 뒤로 돌아가지 마세요. 운전자가 볼 수 있는 곳에서 기다리세요.",
  "Xuống xe buýt: đừng băng qua đầu xe": "버스에서 내리면: 버스 앞으로 건너지 않기",
  "Chờ xe buýt, xe đưa đón đi khỏi rồi quan sát hai phía, qua đường ở nơi có vạch kẻ. Xe đang dừng che khuất bạn với xe phía sau.":
    "버스나 통학 버스가 떠난 뒤 양쪽을 살피고 횡단보도가 있는 곳에서 건너세요. 서 있는 버스는 뒤에 오는 차들로부터 여러분을 가립니다.",
  "Gặp xe chở hàng nguy hiểm: tránh xa": "위험물 운송 차량을 만나면: 멀리하기",
  "Xe bồn xăng dầu, xe có biểu trưng hàng nguy hiểm, chữ CẤM LỬA: không đi sát, không bám đuôi, không vượt ẩu.":
    "유조차, 위험물 표지나 “화기 엄금”(CẤM LỬA) 글자가 있는 차량: 가까이 가지 말고, 바짝 따라가지 말고, 무리하게 추월하지 마세요.",
  "Để mình được nhìn thấy": "눈에 잘 띄게 하기",
  "Mặc áo sáng màu, bật đèn khi trời tối hoặc mưa, không đi vào góc khuất.":
    "밝은 색 옷을 입고, 어둡거나 비가 올 때 불을 켜고, 잘 안 보이는 구석으로 들어가지 마세요.",
  "Tập trung khi đi đường": "길에서는 집중하기",
  "Không dùng điện thoại, không đeo tai nghe – để nghe được còi và tiếng xe lớn đến gần.":
    "휴대폰을 쓰지 말고 이어폰을 끼지 마세요 – 경적과 큰 차가 다가오는 소리를 들을 수 있도록.",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe.":
    "트럭과 컨테이너 트럭의 운전석은 매우 높습니다. 운전자는 차 바로 앞의 사람이나 작은 차량을 보지 못합니다.",
  "Chỉ gương chính": "주 거울만",
  "+ gương cầu lồi / góc rộng": "+ 볼록 거울 / 광각 거울",
  "+ gương sát thân & gương trước đầu xe": "+ 근접 거울 & 전방 거울",
  "+ camera điểm mù": "+ 사각지대 카메라",
  "Học sinh đi bộ": "걸어가는 학생",
  "Đỉnh đầu": "정수리",
  Vai: "어깨",
  Hông: "엉덩이",
  "Đầu gối": "무릎",
  "Học sinh đi xe đạp / xe đạp điện": "자전거 / 전기자전거를 탄 학생",
  "Đỉnh mũ bảo hiểm": "헬멧 꼭대기",
  "Yên xe": "안장",
  "Bánh xe": "바퀴",
  "Người đi xe máy": "오토바이를 탄 사람",
  "Xe container (đầu kéo + sơ mi rơ moóc)": "컨테이너 트럭(트랙터 + 세미트레일러)",
  "Bắt đầu": "시작",
  "Vùng mù {n}/4": "사각지대 {n}/4",
  "Tổng kết": "정리",
  "Nếu bạn không thấy tài xế qua gương, tài xế cũng không thấy bạn": "거울에서 운전자가 안 보이면, 운전자도 여러분을 못 봅니다",
  "Phần 3 · Chuyên đề": "3부 · 주제",
  "Điểm mù là gì?": "사각지대란?",
  "Điểm mù là vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Chọn một loại xe, rồi cuộn xuống để camera bay quanh xe và lần lượt bật từng vùng mù.":
    "사각지대는 거울을 봐도 운전자가 볼 수 없는 차 주변 구역입니다. 차를 고른 뒤 아래로 스크롤하면 카메라가 차 주위를 날며 사각지대를 하나씩 보여 줍니다.",
  "Chọn loại xe": "차 고르기",
  "Cuộn hoặc dùng mũi tên để xem {xe}": "스크롤하거나 화살표로 {xe} 보기",
  "Câu chuyện điểm mù – {xe}": "사각지대 이야기 – {xe}",
  "Mô hình 3D {xe} và các vùng mù": "{xe} 3D 모델과 사각지대",
  "Mở phần mô tả tình huống": "상황 설명 펼치기",
  "Thu gọn phần mô tả tình huống": "상황 설명 접기",
  "Điều hướng các bước điểm mù": "사각지대 단계 이동",
  "Xem bước trước": "이전 단계",
  Trước: "이전",
  "Xem bước tiếp theo": "다음 단계",
  Tiếp: "다음",
  "So sánh": "비교",
  "6 loại xe lớn – 6 kiểu vùng mù": "큰 차 6종 – 사각지대 6가지",
  "Cả 6 sơ đồ vẽ cùng một tỉ lệ, mũi xe ở cùng một chỗ: xe càng dài, vùng mù hai bên càng dài; cabin càng cao, vùng mù phía trước càng dài.":
    "6개 그림은 같은 비율로, 차 앞머리를 같은 위치에 맞춰 그렸습니다. 차가 길수록 양옆 사각지대가 길고, 운전석이 높을수록 전방 사각지대가 깁니다.",
  "So sánh vùng mù 6 loại xe": "차 6종의 사각지대 비교",
  "Đang xem": "보는 중",
  "Xem câu chuyện 3D": "3D 이야기 보기",
  "Thí nghiệm": "실험",
  "Vùng mù của {xe} thay đổi thế nào?": "{xe}의 사각지대는 어떻게 바뀔까?",
  "Vùng đỏ trên mặt đường là chỗ tài xế không thể thấy bạn. Kéo để xoay xe, bấm “Xem khi xe rẽ phải” để thấy thân xe quét qua đâu.":
    "도로 위 빨간 구역은 운전자가 여러분을 볼 수 없는 곳입니다. 끌어서 차를 돌리고, “우회전할 때 보기”를 누르면 차체가 휩쓸고 지나가는 곳을 볼 수 있습니다.",
  "Đổi người đứng quanh xe và bộ gương của xe: vùng đỏ là chỗ tài xế không thể thấy, tính bằng cách dò từng tia nhìn qua kính và qua từng gương.":
    "차 주변에 있는 사람과 차의 거울 구성을 바꿔 보세요. 빨간 구역은 운전자가 볼 수 없는 곳으로, 창과 각 거울을 지나는 시선을 하나하나 따라가 계산했습니다.",
  "Chế độ xem": "보기 모드",
  "Dễ hiểu": "쉽게",
  "Chi tiết": "자세히",
  "Thí nghiệm vùng mù {xe}": "사각지대 실험 – {xe}",
  "Đang tải thí nghiệm…": "실험을 불러오는 중…",
  "Thử tính": "직접 계산해 보기",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài?": "왜 운전석이 높을수록 전방 사각지대가 길어질까?",
  "Chọn một loại xe và kéo thanh chiều cao: bạn đứng gần hơn khoảng cách màu đỏ là tài xế không nhìn thấy bạn qua kính chắn gió.":
    "차를 고르고 키 슬라이더를 움직여 보세요. 빨간 거리보다 가까이 서 있으면 운전자는 앞유리로 여러분을 볼 수 없습니다.",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài": "왜 운전석이 높을수록 전방 사각지대가 길어지는가",
  "Căn cứ pháp lý": "법적 근거",
  "Luật nói gì?": "법은 뭐라고 할까?",
  "Luật Trật tự, an toàn giao thông đường bộ 2024 không dùng chữ “điểm mù”. Nhưng nhiều quy định giúp tránh tai nạn vì điểm mù: tài xế phải quan sát trước khi rẽ, khi lùi; gặp xe chở hàng nguy hiểm phải giảm tốc độ; xe đạp điện đi đúng làn… Dưới đây là nguyên văn các quy định liên quan.":
    "2024년 도로교통 질서·안전법에는 “사각지대”라는 말이 없습니다. 하지만 많은 규정이 사각지대 사고를 막는 데 도움이 됩니다: 운전자는 회전·후진 전에 살펴야 하고, 위험물 운송 차량을 만나면 속도를 줄여야 하며, 전기자전거는 정해진 차로로 다녀야 합니다… 아래는 관련 규정의 참고용 번역입니다.",
  "Luật nói gì về điểm mù": "사각지대에 관한 법 규정",
  "Với {xe}": "{xe}의 경우",
  "Với mọi xe lớn": "모든 큰 차",
  "Trích nguyên văn từ Luật số 36/2024/QH15 (hiệu lực từ 01/01/2025). Trang này không nêu mức phạt. Nội dung đang chờ thầy cô đối chiếu văn bản gốc.":
    "법률 제36/2024/QH15호(2025년 1월 1일 시행)의 참고용 번역이며, 베트남어 원문이 공식입니다. 이 페이지는 벌금액을 다루지 않습니다. 선생님이 원문과 대조하는 중입니다.",
  "Ghi nhớ": "기억하기",
  "{n} nguyên tắc vàng tránh điểm mù": "사각지대를 피하는 황금 규칙 {n}가지",
  "Đọc tiêu đề, đoán xem vì sao – rồi lật thẻ để kiểm tra.": "제목을 읽고 이유를 짐작해 본 뒤, 카드를 뒤집어 확인하세요.",
  "{n} nguyên tắc vàng": "황금 규칙 {n}가지",
  Nguồn: "출처",
  "Đây là sản phẩm giáo dục – có thể còn sai sót. Xem mọi nguồn, phần nào chưa kiểm chứng và cách báo sai ở trang <l>Tính minh bạch</l>.":
    "이것은 교육용 콘텐츠로, 아직 오류가 있을 수 있습니다. 모든 출처, 아직 검증되지 않은 부분, 오류 신고 방법은 <l>투명성</l> 페이지에서 확인하세요.",
  "Đến lượt bạn thử!": "이제 직접 해 보세요!",
  "Góc nhìn tài xế – 3 trạm trên đường từ nhà đến trường: ngồi ghế tài xế, đặt đúng vị trí và đến trường an toàn.":
    "운전자 시점 – 집에서 학교까지 가는 길의 3개 정거장: 운전석에 앉아 보고, 올바른 위치에 서고, 안전하게 학교에 가요.",
  "Chọn màn chơi": "단계 고르기",
  "Ôn bài": "복습",
  "Phòng CSGT Công an TP.HCM": "호찌민시 공안 교통경찰과",
  "khuyến cáo về điểm mù xe tải, xe container": "트럭·컨테이너 트럭 사각지대에 관한 권고",
  "Xem {xe} 3D": "{xe} 3D로 보기",
  "Vùng đỏ: vùng mù (minh hoạ). Cả 6 loại xe vẽ cùng một tỉ lệ.": "빨간 구역: 사각지대(예시). 차 6종은 같은 비율로 그렸습니다.",
  "Vùng quét khi rẽ – tránh xa": "회전 시 휩쓰는 구역 – 멀리하기",
  "{xe} 3D đứng chờ đèn, các vùng mù tô đỏ trên mặt đường": "신호를 기다리는 3D {xe}, 사각지대는 도로에 빨갛게 표시",
  "Vùng mù": "사각지대",
  "Thân xe quét qua khi rẽ": "회전할 때 차체가 휩씀",
  "Xem lại 4 vùng mù": "사각지대 4곳 다시 보기",
  "Xem khi xe rẽ phải": "우회전할 때 보기",
  "Kéo để xoay · chụm/cuộn để phóng to": "끌어서 회전 · 집기/스크롤로 확대",
  "Vùng quét khi rẽ": "회전 시 휩쓰는 구역",
  "Khi xe rẽ phải, thân xe quét qua cả phần mặt đường sọc cam – phần sau xe đi lệch vào phía trong cua. Đứng chờ ở đây là có thể bị cuốn vào gầm xe.":
    "차가 우회전할 때 차체는 주황 줄무늬 구역까지 휩쓸고 지나갑니다 – 뒷부분이 커브 안쪽으로 치우치기 때문입니다. 여기서 기다리면 차 밑으로 끌려 들어갈 수 있습니다.",
  "Vùng mù tính theo mô hình hình học, mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Hình vùng mù: dò tia nhìn từ mắt tài xế qua kính và 2 gương chính (mức bắt buộc theo QCVN 09:2024/BGTVT, hướng chỉnh theo QCVN 33:2024/BGTVT), người đi xe đạp. Lời khuyên đối chiếu: {nguon}.":
    "사각지대는 기하 모델로 계산한 예시이며, 실제는 차종마다 다릅니다. 사각지대 모양: 운전자의 눈에서 창과 주 거울 2개(QCVN 09:2024/BGTVT가 정한 최소 요건, 방향은 QCVN 33:2024/BGTVT 기준)를 지나는 시선을 따라가 계산했으며, 자전거를 탄 사람을 기준으로 했습니다. 조언 대조 출처: {nguon}.",
  "Đèn lùi · tít tít": "후진등 · 삐삐",
  "Đèn đỏ: đang chờ": "빨간불: 대기 중",
  "Đèn xanh: xe lăn bánh": "초록불: 출발",
  "Xe sau không thấy bạn": "뒤차는 여러분을 못 봐요",
  "Bản đồ vùng mù nhìn từ trên xuống": "위에서 본 사각지대 지도",
  "Chưa tải được dữ liệu vùng mù. Bạn tải lại trang thử nhé.": "사각지대 데이터를 불러오지 못했습니다. 페이지를 새로 고쳐 보세요.",
  "Đang tải bản đồ vùng mù…": "사각지대 지도를 불러오는 중…",
  "Bản vẽ vùng mù {xe} nhìn từ trên xuống, {nguoi}, đường viền chính xác theo ô lưới": "{xe} 사각지대 평면도, {nguoi}, 윤곽은 격자대로 정확",
  "Thu nhỏ": "축소",
  "Phóng to bản vẽ": "그림 확대",
  "{xe} 3D với bản đồ vùng mù của {nguoi}": "3D {xe}와 {nguoi}의 사각지대 지도",
  "Tài xế không thấy": "운전자가 못 봄",
  "Chỉ thấy qua gương": "거울로만 보임",
  "Chỉ thấy qua camera": "카메라로만 보임",
  "Người ở quanh xe": "차 주변의 사람",
  "Xe có những gương nào": "차에 어떤 거울이 있나",
  "{g} (bắt buộc)": "{g} (의무)",
  "Góc xem": "보는 각도",
  "Hiện vùng chỉ thấy qua gương": "거울로만 보이는 구역 표시",
  "Diện tích tài xế không thấy": "운전자가 못 보는 면적",
  Tổng: "합계",
  "So với chỉ có gương chính: vùng mù còn": "주 거울만 있을 때와 비교하면 남은 사각지대는",
  "Thêm gương giúp tài xế thấy nhiều hơn – nhưng hình trong gương cầu lồi rất nhỏ, tài xế liếc nhanh vẫn dễ bỏ sót.":
    "거울을 더 달면 운전자가 더 많이 볼 수 있지만, 볼록 거울 속 모습은 매우 작아서 잠깐 보면 여전히 놓치기 쉽습니다.",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Bản đồ tính bằng cách dò từng tia nhìn từ mắt tài xế qua kính, qua từng gương, có tính phần thân xe che khuất. Theo QCVN 09:2024/BGTVT (Phụ lục C), xe ô tô bắt buộc có ít nhất 2 gương chính, mỗi bên một gương – gương góc rộng, gương sát thân, gương trước đầu xe là tuỳ chọn. Hướng chỉnh và độ cong gương lấy theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Kích thước xe, vị trí ghế lái và chỗ lắp gương vẫn là <b>số giả định</b> (chưa đối chiếu catalogue xe) – hình dạng vùng mù đúng về nguyên lý, con số cụ thể có thể khác trên xe thật.":
    "사각지대는 기하 모델(운전자 눈 위치, 운전석, 거울)로 계산한 예시이며, 실제는 차종마다 다릅니다. 지도는 운전자의 눈에서 창과 각 거울을 지나는 시선을 하나하나 따라가고, 차체에 가리는 부분까지 반영해 만들었습니다. QCVN 09:2024/BGTVT(부속서 C)에 따라 자동차는 양쪽에 하나씩 최소 2개의 주 거울을 갖춰야 하며, 광각 거울·근접 거울·전방 거울은 선택 사항입니다. 거울 방향과 곡률은 QCVN 33:2024/BGTVT의 필수 시야 범위를 따릅니다. 차 크기, 운전석 위치, 거울 설치 위치는 아직 <b>가정한 값</b>(차량 카탈로그와 미대조)입니다 – 사각지대 모양은 원리상 맞지만, 실제 차에서는 구체적인 수치가 다를 수 있습니다.",
  "Mặt cắt đầu {xe} nhìn ngang: tia nhìn của tài xế đi sát mép dưới kính chắn gió; bạn cao {h} mét đứng gần hơn {d} mét trước mũi xe thì bị khuất":
    "{xe} 앞부분을 옆에서 본 단면: 운전자의 시선은 앞유리 아래 끝을 스치듯 지나갑니다. 키 {h}미터인 학생이 차 앞 {d}미터보다 가까이 서 있으면 가려집니다",
  "Mắt tài xế": "운전자의 눈",
  "Vùng tài xế không thấy": "운전자가 못 보는 구역",
  "Tia nhìn sát mép dưới kính chắn gió": "앞유리 아래 끝을 스치는 시선",
  "Chiều cao của bạn: {h} m": "내 키: {h} m",
  "Tính tới đỉnh đầu (đi bộ) hoặc đỉnh mũ bảo hiểm (ngồi trên xe).": "걸을 때는 정수리까지, 탈것을 탈 때는 헬멧 꼭대기까지 잽니다.",
  "{h} mét": "{h}미터",
  "Đứng trước mũi {xe} gần hơn khoảng {d} m là tài xế <b>không nhìn thấy bạn</b> qua kính chắn gió.":
    "{xe} 앞 약 {d} m보다 가까이 서 있으면 운전자는 앞유리로 <b>여러분을 볼 수 없습니다</b>.",
  "Thấy được đầu bạn": "머리는 보여요",
  "Bạn cao hơn tia nhìn sát mép kính của {xe}. Nhưng một bạn thấp hơn, hay một bạn đang cúi nhặt đồ sát đầu xe, vẫn có thể bị khuất.":
    "여러분은 {xe} 유리 아래 끝을 지나는 시선보다 키가 큽니다. 하지만 키가 더 작은 친구나, 차 바로 앞에서 몸을 숙여 물건을 줍는 친구는 여전히 가려질 수 있습니다.",
  "Mắt tài xế càng cao, tia nhìn qua mép kính càng chúc xuống xa phía trước – vùng khuất càng dài. Đây chính là <b>hai tam giác đồng dạng</b> trong môn Toán lớp 8!":
    "운전자의 눈이 높을수록 유리 아래 끝을 지나는 시선이 앞쪽 더 먼 곳에서야 땅에 닿아, 가려지는 구역이 길어집니다. 바로 8학년 수학의 <b>두 닮은 삼각형</b>이에요!",
  "Xem cách tính": "계산 방법 보기",
  "Mắt tài xế cao <b>{mat} m</b>, lùi sau mũi xe <b>{matLui} m</b>; mép dưới kính cao <b>{kinh} m</b>, lùi <b>{kinhLui} m</b>. Cứ đi về phía trước 1 m, tia nhìn hạ thấp {doc} m. Để hạ từ tầm mắt xuống ngang đầu bạn ({h} m) cần đi ({mat} − {h}) : {doc} ≈ {tuMat} m tính từ mắt, tức khoảng {tuMui} m tính từ mũi xe.":
    "운전자의 눈 높이는 <b>{mat} m</b>, 차 앞끝에서 <b>{matLui} m</b> 뒤에 있습니다. 앞유리 아래 끝 높이는 <b>{kinh} m</b>, <b>{kinhLui} m</b> 뒤입니다. 앞으로 1 m 갈 때마다 시선은 {doc} m 내려갑니다. 눈높이에서 여러분 머리({h} m)까지 내려가려면 ({mat} − {h}) : {doc} ≈ {tuMat} m(눈에서부터), 즉 차 앞끝에서 약 {tuMui} m가 필요합니다.",
  "Số đo mắt tài xế và mép kính là ước lượng minh hoạ cho từng loại xe; xe thật khác nhau theo đời xe, ghế ngồi và gương nhìn phía trước (nếu có).":
    "운전자 눈과 앞유리 아래 끝의 수치는 차종별 예시용 추정값입니다. 실제 차는 연식, 좌석, 전방 거울(있는 경우)에 따라 다릅니다.",
  "Sơ đồ {xe} nhìn từ trên xuống, tô đỏ {vung}": "{xe}를 위에서 본 그림, {vung}을 빨갛게 표시",
  "Sơ đồ 4 vùng mù của {xe} nhìn từ trên xuống": "{xe}의 사각지대 4곳을 위에서 본 그림",
  "Trước: tài xế thấy bạn": "앞: 운전자가 여러분을 봄",
  "2 gương chính – mức bắt buộc theo QCVN 09:2024/BGTVT Phụ lục C": "주 거울 2개 – QCVN 09:2024/BGTVT 부속서 C의 의무 수준",
  "cấu hình gương ({cauHinh})": "거울 구성({cauHinh})",
  "Tài xế không thấy (vùng mù)": "운전자가 못 봄(사각지대)",
  "Thấy được (trực tiếp hoặc qua gương)": "보임(직접 또는 거울로)",
  "Thấy trực tiếp qua kính": "유리로 직접 보임",
  "Vùng tài xế không thấy {nguoi} – tổng {dt} m²": "운전자가 {nguoi}을(를) 못 보는 구역 – 합계 {dt} m²",
  "Gương: {g}.": "거울: {g}.",
  " · viền theo ô lưới {o} m (chính xác)": " · 윤곽은 {o} m 격자대로(정확)",
  "Hướng chỉnh + độ cong gương theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Đầu xe hướng lên trên; chấm xanh lá: mắt tài xế.":
    "거울 방향과 곡률은 QCVN 33:2024/BGTVT의 필수 시야를 따릅니다. 차 앞이 위쪽, 초록 점: 운전자의 눈.",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe.":
    "사각지대는 기하 모델(운전자 눈 위치, 운전석, 거울)로 계산한 예시이며, 실제는 차종마다 다릅니다.",
  "Kích thước xe, vị trí ghế lái, chỗ lắp gương là số giả định (chưa đối chiếu catalogue). Dữ liệu {ban}.":
    "차 크기, 운전석 위치, 거울 설치 위치는 가정한 값입니다(카탈로그와 미대조). 데이터 {ban}.",
  "Trước mũi xe": "차 앞머리 앞",
  "Bên phải": "오른쪽",
  "Bên trái": "왼쪽",
  "Sau đuôi xe": "차 꽁무니 뒤",
  "Phía trước": "앞쪽",
  "Phía sau": "뒤쪽",
  "Bản vẽ chính xác": "정밀 도면",
  "Từ trên cao": "위에서",
  "Góc nghiêng": "비스듬히",
  "Ghế tài xế": "운전석",
  "Điều {n}": "제{n}조",
  "điều {n}": "제{n}조",
  "khoản {n}": "제{n}항",
  "điểm {x}": "{x}목",
  "Luật 36/2024/QH15, {ref}:": "법률 제36/2024/QH15호, {ref}:",
  "Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "안전이 확보되고 다른 사람과 차량에 방해가 되지 않을 때에만 방향을 바꿀 수 있다. (참고용 번역)",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "도로교통 질서·안전법 제36/2024/QH15호",
  "Hiệu lực từ 01/01/2025. Các đoạn trích (Điều 12, 13, 14, 15, 16, 30, 31, 34, 46, 51) lấy nguyên văn từ tệp luật nhóm dự án cung cấp; máy tự so từng chữ, đúng điều, khoản, điểm.":
    "2025년 1월 1일 시행. 발췌문(제12, 13, 14, 15, 16, 30, 31, 34, 46, 51조)은 프로젝트 팀이 제공한 법령 파일에서 그대로 옮겼으며, 프로그램이 글자 하나하나와 조·항·목을 대조합니다.",
  "Nghị định số 151/2024/NĐ-CP của Chính phủ": "정부 시행령 제151/2024/NĐ-CP호",
  "Xe ô tô kinh doanh vận tải chuyên chở trẻ em mầm non, học sinh sơn màu vàng đậm, có dấu hiệu nhận biết; hiệu lực từ 01/01/2025. Cần đối chiếu điều, khoản trong văn bản gốc.":
    "유아·학생을 태우는 운송 사업용 자동차는 진한 노란색으로 칠하고 식별 표시를 한다. 2025년 1월 1일 시행. 조·항 번호는 원문과 대조가 필요합니다.",
  "Khuyến cáo của Cục Cảnh sát giao thông và Phòng CSGT Công an TP.HCM về điểm mù xe tải, xe container":
    "교통경찰국과 호찌민시 공안 교통경찰과의 트럭·컨테이너 트럭 사각지대 권고",
  "Không đi gần, đi ngay phía trước đầu xe, đi sát hai bên thành xe hoặc cắt ngang hướng xe; không chạy song song lâu bên xe container. Theo báo Tuổi Trẻ (04/09/2025) và Ngôi Sao (14/06/2026).":
    "차에 가까이 가거나, 차 바로 앞이나 양옆에 바짝 붙거나, 차 진행 방향을 가로지르지 마세요. 컨테이너 트럭과 오래 나란히 달리지 마세요. 뚜오이째(2025년 9월 4일)와 응오이사오(2026년 6월 14일) 보도.",
  "Phòng Cảnh sát giao thông Công an TP. Hồ Chí Minh – Nhận biết nguy hiểm và phòng tránh tai nạn giao thông đối với các “Điểm mù” của xe tải, xe container (12/05/2025)":
    "호찌민시 공안 교통경찰과 – 트럭·컨테이너 트럭 “사각지대”의 위험 알기와 교통사고 예방(2025년 5월 12일)",
  "Bài khuyến cáo của Lực lượng CSGT Cát Lái: điểm mù phía trước, phía sau, hai bên hông, khi xe chuyển hướng, trên gương chiếu hậu và cột chữ A; cách nhận biết: nhìn vào kính chiếu hậu thấy tài xế thì tài xế cũng thấy bạn.":
    "깟라이 교통경찰대의 권고: 앞, 뒤, 양옆, 차가 방향을 바꿀 때, 백미러와 A필러의 사각지대. 알아보는 법: 거울에서 운전자가 보이면 운전자도 여러분을 봅니다.",
  "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles (Đại học Loughborough, Anh, 2016)":
    "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles(영국 러프버러 대학교, 2016)",
  "Nghiên cứu do Giao thông London (TfL) đặt hàng: chiều cao cabin là yếu tố chính quyết định độ lớn vùng mù; xe công trình có vùng khuất phía trước lớn nhất.":
    "런던교통공사(TfL)가 의뢰한 연구: 운전석 높이가 사각지대 크기를 결정하는 주요 요인이며, 공사 차량의 전방 가림 구역이 가장 큽니다.",
  "Tổng hợp từ khuyến cáo của Cục Cảnh sát giao thông và tài liệu tuyên truyền an toàn giao thông về điểm mù xe lớn":
    "교통경찰국 권고와 큰 차 사각지대에 관한 교통안전 홍보 자료를 종합",
  "Nhóm dự án cần đối chiếu và chỉnh lại theo đúng khuyến cáo chính thức trước khi phát hành.": "프로젝트 팀이 공개 전에 공식 권고와 대조해 수정해야 합니다.",
};
export default dict;
