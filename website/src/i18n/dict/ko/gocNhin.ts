// Từ điển Góc nhìn đa tình huống (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Rẽ phải ở ngã tư – xe đạp sát bên phải": "교차로 우회전 – 오른쪽에 바짝 붙은 자전거",
  "Rẽ phải": "우회전",
  "Xe tải chờ đèn đỏ để rẽ phải. Bạn đi xe đạp chạy lên sát bên phải rồi dừng – vừa thấy trong gương, giờ ở đâu?":
    "트럭이 우회전하려고 빨간불에 서 있어요. 자전거 탄 친구가 오른쪽에 바짝 와서 멈췄어요 – 방금 거울에 보였는데, 지금은 어디 있을까요?",
  "Xe tải của bạn đang chờ đèn đỏ, bật xi nhan phải. Theo dõi kính chắn gió và cả 3 gương, chạm vào người đi đường bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "당신의 트럭이 오른쪽 방향지시등을 켜고 빨간불에 서 있어요. 앞유리와 거울 3개를 보고 보이는 사람을 누르세요. 초록불: 언제 돌지 스스로 정하세요.",
  "Cho xe rẽ phải": "우회전하기",
  "Bạn đi xe đạp": "자전거 탄 친구",
  "Xe máy phía sau": "뒤쪽 오토바이",
  rẽ: "회전",
  "Bạn đi xe đạp dừng chéo ngay trước góc phải đầu xe: thấp dưới mép kính, táp-lô và cột kính phải che, gương không với tới. Lúc chạy lên thì hiện trong gương – dừng lại là biến mất.":
    "자전거 탄 친구가 차 오른쪽 앞 모서리 바로 앞에 비스듬히 멈췄어요: 유리 가장자리보다 낮고, 계기판과 오른쪽 기둥에 가려지며, 거울도 닿지 않아요. 달려올 때는 거울에 보였지만 멈추자 사라졌어요.",
  "Xe máy dừng sau, lệch phải: thấy được trong gương phải.": "오토바이는 뒤쪽 오른편에 멈춤: 오른쪽 거울로 보여요.",
  "Đi xe đạp, xe máy: đừng dừng sát bên phải xe lớn đang bật xi nhan phải – dừng lùi lại phía sau, nơi bạn thấy được gương của tài xế.":
    "자전거, 오토바이를 탈 때: 오른쪽 방향지시등을 켠 대형차 오른쪽에 바짝 서지 마세요 – 뒤로 물러나 운전자 거울이 보이는 곳에 서세요.",
  "Người đi đường hiện trong gương lúc chạy lên, rồi “biến mất” khi dừng chéo ngay trước góc phải đầu xe. Rẽ phải phải chờ họ đi qua hết.":
    "달려올 때 거울에 보이던 사람이 오른쪽 앞 모서리 바로 앞에 비스듬히 멈추면 ‘사라집니다’. 우회전은 그 사람이 다 지나갈 때까지 기다려야 해요.",
  "Lùi xe sát lề – em nhỏ sau đuôi xe": "길가 후진 – 차 꼬리 뒤의 어린이",
  "Lùi xe": "후진",
  "Xe tải đỗ sát lề cần lùi 9 m. Em nhỏ chạy ra nhặt đồ ngay sau đuôi xe – chỗ không gương nào thấy.":
    "길가에 세운 트럭이 9 m 후진해야 해요. 어린이가 물건을 주우러 차 꼬리 바로 뒤로 달려왔어요 – 어느 거울로도 안 보이는 곳이에요.",
  "Xe tải của bạn đỗ sát lề, cần lùi lại khoảng 9 m. Theo dõi gương, chạm vào người đi đường bạn thấy. Bạn có thể xuống xe kiểm tra phía sau trước khi lùi.":
    "당신의 트럭이 길가에 서 있고 약 9 m 후진해야 해요. 거울을 보고 보이는 사람을 누르세요. 후진 전에 차에서 내려 뒤를 확인할 수도 있어요.",
  "Bắt đầu lùi": "후진 시작",
  "Em nhỏ đi bộ": "걸어가는 어린이",
  "Xe máy chạy qua": "지나가는 오토바이",
  lùi: "후진",
  "Em nhỏ cúi nhặt đồ ngay sau đuôi thùng: thân xe che kín, không gương nào thấy. Em thấp nên càng khuất.":
    "어린이가 짐칸 바로 뒤에서 몸을 숙여 물건을 줍고 있어요: 차체에 완전히 가려 어느 거울로도 안 보여요. 키가 작아서 더 안 보여요.",
  "Xe máy chạy ở làn bên trái: thấy được trong gương trái rồi qua kính chắn gió, sau đó dừng chờ đèn đỏ ở ngã tư phía trước.":
    "오토바이는 왼쪽 차로를 달려요: 왼쪽 거울에 이어 앞유리로 보이고, 그다음 앞 교차로에서 빨간불에 멈춰요.",
  "Thấy xe lớn đang lùi (đèn lùi, còi báo lùi): tránh xa phía sau đuôi xe – tài xế không thể thấy em ở đó.":
    "대형차가 후진할 때(후진등, 후진 경고음): 차 꼬리 뒤에서 멀리 떨어지세요 – 운전자는 거기 있는 당신을 볼 수 없어요.",
  "Ngay sau đuôi xe là chỗ không gương nào thấy – trước khi lùi phải xuống xe kiểm tra hoặc nhờ người hướng dẫn.":
    "차 꼬리 바로 뒤는 어느 거울로도 안 보이는 곳이에요 – 후진 전에 내려서 확인하거나 다른 사람의 안내를 받아야 해요.",
  "Xe buýt rời trạm – bạn học sinh băng qua trước đầu xe": "버스 출발 – 학생이 차 앞을 건넘",
  "Xe buýt": "버스",
  "Xe buýt đón trả học sinh xong, chuẩn bị ra làn. Một bạn vòng lên trước đầu xe để qua đường – rồi đứng ở đâu?":
    "버스가 학생들을 태우고 내려준 뒤 차로로 나가려 해요. 한 친구가 길을 건너려고 버스 앞으로 돌아갔어요 – 그다음 어디에 서 있을까요?",
  "Bạn lái xe buýt vừa đón trả học sinh ở trạm, bật xi nhan trái để ra làn. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Tự quyết định lúc nào cho xe ra làn.":
    "당신이 모는 버스가 정류장에서 학생들을 태우고 내려준 뒤 왼쪽 방향지시등을 켜고 차로로 나가려 해요. 앞유리와 거울을 보고 보이는 사람을 누르세요. 언제 나갈지 스스로 정하세요.",
  "Cho xe ra làn": "차로로 나가기",
  "Bạn học sinh vừa xuống xe": "방금 내린 학생",
  "Xe máy làn bên trái": "왼쪽 차로 오토바이",
  "Xe máy chiều ngược lại": "반대 방향 오토바이",
  "ra làn": "차로 진입",
  "Bạn đứng chờ xe chiều ngược lại ở giữa làn bên trái, cách mũi xe khoảng 4,5 m – đúng dải bị cột kính trái che. Lúc đi ngang trước đầu xe thì thấy rõ, đứng lại là “biến mất”.":
    "학생은 왼쪽 차로 한가운데에서 반대편 차를 기다려요. 차 앞에서 약 4.5 m – 딱 왼쪽 기둥에 가려지는 띠 안이에요. 차 앞을 지날 때는 잘 보였지만 멈춰 서면 ‘사라져요’.",
  "Xe máy chạy ở làn bên trái: thấy trong gương trái rồi qua kính chắn gió.": "오토바이는 왼쪽 차로를 달려요: 왼쪽 거울에 이어 앞유리로 보여요.",
  "Xe máy chiều ngược lại: thấy qua kính chắn gió.": "반대 방향 오토바이: 앞유리로 보여요.",
  "Xuống xe buýt: đợi xe chạy đi hẳn rồi mới qua đường, đi ở chỗ có vạch – không vòng lên trước đầu xe, không đứng chờ giữa làn.":
    "버스에서 내리면: 버스가 완전히 떠난 뒤 횡단보도에서 건너세요 – 버스 앞으로 돌아가지 말고, 차로 한가운데서 기다리지 마세요.",
  "Cột kính chắn gió che được cả một bạn học sinh đứng cách mũi xe vài mét. Trước khi cho xe chạy, nghiêng người nhìn quanh cột kính.":
    "앞유리 기둥은 차 앞 몇 미터 거리에 선 학생을 통째로 가릴 수 있어요. 출발 전 몸을 기울여 기둥 주위를 살펴보세요.",
  "Container rẽ phải – thân rơ-moóc quét vào phía trong": "컨테이너차 우회전 – 트레일러가 안쪽을 쓸고 지나감",
  "Container vào cua": "컨테이너차 회전",
  "Xe container chờ rẽ phải. Đèn xanh, một bạn đi xe đạp điện len lên bên phải – đầu xe qua rồi, thân xe thì sao?":
    "컨테이너차가 우회전을 기다려요. 초록불에 전기자전거 탄 친구가 오른쪽으로 끼어들었어요 – 운전석은 지나갔는데, 트레일러는요?",
  "Xe container của bạn chờ đèn đỏ, bật xi nhan phải. Rơ-moóc dài sẽ cắt vào phía trong cua khi rẽ. Theo dõi kính và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "당신의 컨테이너차가 오른쪽 방향지시등을 켜고 빨간불에 서 있어요. 돌 때 긴 트레일러가 커브 안쪽으로 파고들어요. 유리와 거울을 보고 보이는 사람을 누르세요. 초록불: 언제 돌지 스스로 정하세요.",
  "Bạn đi xe đạp điện": "전기자전거 탄 친구",
  "Xe máy chờ đèn phía trước": "앞에서 신호 기다리는 오토바이",
  "Bạn len lên sát bên phải lúc đèn xanh – thấy được trong gương phải. Nhưng khi đầu kéo đã rẽ, rơ-moóc đi sau cắt vào phía trong cua: khoảng trống bên phải hẹp dần lại.":
    "초록불에 그 친구가 오른쪽에 바짝 끼어들었어요 – 오른쪽 거울로 보여요. 하지만 견인차가 돌고 나면 뒤따르는 트레일러가 커브 안쪽으로 파고들어 오른쪽 공간이 점점 좁아져요.",
  "Xe máy chờ đèn phía trước bên phải: thấy qua kính chắn gió, đèn xanh thì đi thẳng.":
    "오른쪽 앞에서 신호 기다리는 오토바이: 앞유리로 보이고, 초록불에 직진해요.",
  "Đi xe đạp, xe máy: không len lên bên phải xe dài đang bật xi nhan rẽ phải – thân xe phía sau sẽ quét vào phía trong cua. Dừng lại phía sau chờ xe rẽ xong.":
    "자전거, 오토바이를 탈 때: 오른쪽 방향지시등을 켠 긴 차 오른쪽으로 끼어들지 마세요 – 차 뒷부분이 커브 안쪽을 쓸고 지나가요. 뒤에 멈춰 다 돌 때까지 기다리세요.",
  "Xe càng dài, thân xe càng cắt sâu vào phía trong cua. Thấy người trong gương phải thì chờ họ đi qua hẳn rồi mới rẽ.":
    "차가 길수록 차체가 커브 안쪽으로 더 깊이 파고들어요. 오른쪽 거울에 사람이 보이면 완전히 지나간 뒤에 도세요.",
  "Xe bồn chuyển làn – xe máy chạy song song bên trái": "유조차 차선 변경 – 왼쪽에서 나란히 달리는 오토바이",
  "Chuyển làn": "차선 변경",
  "Phía trước đang sửa đường, xe bồn phải chuyển sang làn trái. Xe máy vừa thấy trong gương trái – giờ đang ở đâu?":
    "앞에서 도로 공사 중이라 유조차가 왼쪽 차로로 옮겨야 해요. 방금 왼쪽 거울에 보인 오토바이 – 지금은 어디 있을까요?",
  "Xe bồn của bạn chạy chậm ở làn phải, phía trước đang sửa đường. Bật xi nhan trái, theo dõi gương trái và kính, chạm vào người bạn thấy. Tự quyết định lúc nào chuyển làn – chưa chuyển thì xe tự dừng trước đoạn sửa đường.":
    "당신의 유조차가 오른쪽 차로를 천천히 달리고 있고 앞은 도로 공사 중이에요. 왼쪽 방향지시등을 켜고 왼쪽 거울과 유리를 보며 보이는 사람을 누르세요. 언제 차선을 바꿀지 스스로 정하세요 – 바꾸지 않으면 공사 구간 앞에서 저절로 멈춰요.",
  "Chuyển sang làn trái": "왼쪽 차로로 옮기기",
  "Xe máy chạy song song": "나란히 달리는 오토바이",
  "chuyển làn": "차선 변경",
  "Xe máy chạy song song ngay bên hông trái, ngang giữa bồn: quá xa phía sau để nhìn qua kính, ra ngoài tầm gương trái. Lúc chạy tới thì hiện trong gương – chạy ngang hông là biến mất.":
    "오토바이가 탱크 한가운데쯤 왼쪽 옆에 바짝 붙어 나란히 달려요: 유리로 보기엔 너무 뒤쪽이고 왼쪽 거울 범위 밖이에요. 다가올 때는 거울에 보였지만 옆에 나란히 서자 사라졌어요.",
  "Bạn đi xe đạp vượt lên ở làn trái: thấy trong gương trái rồi qua kính chắn gió.": "자전거 탄 친구가 왼쪽 차로로 앞질러요: 왼쪽 거울에 이어 앞유리로 보여요.",
  "Đi xe máy: không chạy song song sát hông xe lớn – vượt qua dứt khoát hoặc lùi lại phía sau, nơi bạn thấy được gương của tài xế.":
    "오토바이를 탈 때: 대형차 옆에 바짝 붙어 나란히 달리지 마세요 – 확실히 앞지르거나 뒤로 물러나 운전자 거울이 보이는 곳에 있으세요.",
  "Hai bên hông xe dài có chỗ gương không với tới. Trước khi chuyển làn: xi nhan sớm, nhìn gương nhiều lần, cho xe nhích từ từ.":
    "긴 차의 양옆에는 거울이 닿지 않는 곳이 있어요. 차선 변경 전에: 방향지시등을 일찍 켜고, 거울을 여러 번 보고, 차를 천천히 옮기세요.",
  "Cổng trường giờ tan học – em nhỏ chạy ra trước mũi xe": "하교 시간 교문 – 어린이가 차 앞으로 뛰어나옴",
  "Cổng trường": "학교 정문",
  "Giờ tan học, các bạn qua vạch đi bộ trước xe tải. Đèn sắp xanh – còn em nào từ phía cổng trường chạy ra không?":
    "하교 시간, 친구들이 트럭 앞 횡단보도를 건너요. 곧 초록불이에요 – 교문 쪽에서 뛰어나오는 아이가 또 있을까요?",
  "Xe tải của bạn chờ đèn đỏ cạnh cổng trường giờ tan học. Các bạn đang qua vạch đi bộ phía trước. Theo dõi kính, cột kính hai bên và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào đi.":
    "하교 시간에 당신의 트럭이 교문 옆에서 빨간불에 서 있어요. 친구들이 앞 횡단보도를 건너고 있어요. 유리, 양쪽 기둥, 거울을 보고 보이는 사람을 누르세요. 초록불: 언제 갈지 스스로 정하세요.",
  "Cho xe đi thẳng": "직진하기",
  "Bạn qua vạch đi bộ": "횡단보도 건너는 친구",
  "Bạn đi sau": "뒤따라오는 친구",
  "Em nhỏ chạy từ phía cổng trường": "교문 쪽에서 뛰어오는 어린이",
  đi: "출발",
  "Em chạy chéo ra đường đúng theo tia nhìn bị cột kính phải che – suốt quãng chạy, cột kính che kín em. Tới mép đường em băng thẳng qua, ngay trước mũi xe.":
    "어린이가 오른쪽 기둥에 가려지는 시선을 따라 비스듬히 도로로 뛰어나와요 – 달리는 내내 기둥에 완전히 가려져요. 도로 가장자리에 오자 차 바로 앞을 곧장 가로질러요.",
  "Bạn qua vạch đi bộ phía trước: thấy rõ qua kính chắn gió.": "앞 횡단보도 건너는 친구: 앞유리로 잘 보여요.",
  "Bạn đi sau: thấy rõ qua kính chắn gió.": "뒤따라오는 친구: 앞유리로 잘 보여요.",
  "Đi bộ: chỉ qua đường ở vạch kẻ, không chạy băng ra trước mũi xe lớn – nếu bạn không thấy mắt tài xế, tài xế cũng không thấy bạn.":
    "걸을 때: 횡단보도에서만 건너고 대형차 앞으로 뛰어나가지 마세요 – 운전자의 눈이 안 보이면 운전자도 당신을 못 봐요.",
  "Cột kính chắn gió có thể che kín một em nhỏ đang chạy về phía xe. Gần trường học: đèn xanh rồi vẫn nhìn lại hai bên, nghiêng người nhìn quanh cột kính rồi mới đi.":
    "앞유리 기둥은 차 쪽으로 뛰어오는 어린이를 완전히 가릴 수 있어요. 학교 근처에서는 초록불이어도 다시 양옆을 보고, 몸을 기울여 기둥 주위를 살핀 뒤 출발하세요.",
  "Khởi hành sau đèn đỏ – em nhỏ sát mũi xe": "빨간불 후 출발 – 차 앞에 바짝 붙은 어린이",
  "Khởi hành": "출발",
  "Xe trộn bê tông chờ đèn đỏ. Một em băng ngang ngay trước mũi xe rồi không thấy đâu nữa. Đèn xanh – đi được chưa?":
    "레미콘 트럭이 빨간불에 서 있어요. 어린이가 차 바로 앞을 가로지른 뒤 더 이상 보이지 않아요. 초록불 – 가도 될까요?",
  "Xe trộn bê tông của bạn chờ đèn đỏ, phía trước có khoảng trống trước vạch dừng. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào cho xe chạy.":
    "당신의 레미콘 트럭이 빨간불에 서 있고, 정지선 앞에 빈 공간이 있어요. 앞유리와 거울을 보고 보이는 사람을 누르세요. 초록불: 언제 출발할지 스스로 정하세요.",
  "Cho xe chạy": "출발하기",
  "Em nhỏ băng ngang": "가로지르는 어린이",
  "Bạn đi xe đạp điện chờ đèn": "신호 기다리는 전기자전거 친구",
  chạy: "주행",
  "Em cúi nhặt đồ ngay trước cản xe: thấp hơn mép dưới kính chắn gió, nằm gọn trong vùng khuất phía trước (xe trộn bê tông khuất dài nhất, ~3,5 m). Lúc đi từ bên phải vào thì thấy – dừng lại là biến mất.":
    "어린이가 범퍼 바로 앞에서 몸을 숙여 물건을 줍고 있어요: 앞유리 아래 가장자리보다 낮아 앞쪽 사각지대에 쏙 들어가요(레미콘 트럭이 가장 길어 약 3.5 m). 오른쪽에서 걸어올 때는 보였지만 멈추자 사라졌어요.",
  "Bạn đi xe đạp điện dừng sát vạch, cách mũi xe hơn 3,5 m: thấy được qua kính chắn gió.":
    "전기자전거 친구가 선 앞에 멈췄고 차 앞에서 3.5 m 넘게 떨어져 있어요: 앞유리로 보여요.",
  "Đi bộ: không băng ngang sát mũi xe lớn đang chờ đèn, không dừng lại trước đầu xe – tài xế ngồi cao, không thấy chỗ ngay trước cản xe.":
    "걸을 때: 신호 기다리는 대형차 바로 앞을 가로지르지 말고, 차 앞에 멈추지 마세요 – 운전자는 높이 앉아 범퍼 바로 앞을 못 봐요.",
  "Đèn xanh không có nghĩa là phía trước trống. Người vừa đi vào trước mũi xe mà chưa thấy đi ra – họ vẫn còn ở đó.":
    "초록불이라고 앞이 비어 있는 건 아니에요. 차 앞으로 들어간 사람이 나오는 걸 못 봤다면 – 아직 거기 있어요.",
  "Ban đêm – xe đạp không đèn, người đi bộ áo tối": "밤 – 불을 켜지 않은 자전거, 어두운 옷의 보행자",
  "Ban đêm": "밤",
  "Xe tải rẽ phải lúc trời tối. Xe đạp không bật đèn, người đi bộ mặc áo tối – bạn có nhận ra kịp?":
    "어두울 때 트럭이 우회전해요. 불을 켜지 않은 자전거, 어두운 옷의 보행자 – 제때 알아챌 수 있을까요?",
  "Trời tối. Xe tải của bạn chờ đèn đỏ để rẽ phải, đã bật đèn chiếu sáng. Theo dõi kính và các gương thật kỹ – người không có đèn rất khó thấy. Chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.":
    "어두워졌어요. 당신의 트럭이 전조등을 켜고 우회전하려고 빨간불에 서 있어요. 유리와 거울을 아주 꼼꼼히 보세요 – 불이 없는 사람은 정말 보기 어려워요. 보이는 사람을 누르세요. 초록불: 언제 돌지 스스로 정하세요.",
  "Xe đạp không bật đèn": "불 끈 자전거",
  "Người đi bộ áo tối": "어두운 옷의 보행자",
  "Xe đạp không bật đèn chạy lên bên phải: gương phải với tới, nhưng ban đêm gần như không nhìn ra.":
    "불을 켜지 않은 자전거가 오른쪽으로 다가와요: 오른쪽 거울 범위 안이지만 밤에는 거의 알아볼 수 없어요.",
  "Người đi bộ áo tối qua vạch đi bộ ở nhánh đường bạn rẽ vào: thấy được qua kính, nhưng rất khó nhận ra trong đêm.":
    "어두운 옷의 보행자가 당신이 돌아 들어갈 길의 횡단보도를 건너요: 유리로 보이지만 밤에는 알아채기 매우 어려워요.",
  "Đi xe đạp ban đêm: bật đèn trước, đèn sau, mặc áo sáng màu hoặc có phản quang. Đi bộ: qua đường ở vạch, mặc đồ sáng màu.":
    "밤에 자전거를 탈 때: 앞뒤 등을 켜고 밝은 색이나 반사 재질 옷을 입으세요. 걸을 때: 횡단보도에서 건너고 밝은 옷을 입으세요.",
  "Ban đêm, người không có đèn gần như vô hình trong gương. Rẽ chậm hơn, nhìn gương lâu hơn – và luôn nhường người đi bộ.":
    "밤에는 불이 없는 사람이 거울 속에서 거의 보이지 않아요. 더 천천히 돌고, 거울을 더 오래 보고 – 항상 보행자에게 양보하세요.",
  "Góc nhìn đa tình huống": "다양한 상황 시점",
  "Ít xe": "차 적음",
  "Nhiều xe": "차 많음",
  "Kính chắn gió": "앞유리",
  "Gương trái": "왼쪽 거울",
  "Gương phải": "오른쪽 거울",
  "Gương cầu lồi": "볼록거울",
  "Nhìn thẳng": "정면 보기",
  "Đèn đỏ": "빨간불",
  "Đèn vàng": "노란불",
  "Đèn xanh": "초록불",
  "Lại gần": "가까이",
  "Xoay sang trái": "왼쪽으로 회전",
  "Xoay sang phải": "오른쪽으로 회전",
  "Ngẩng lên": "위로 보기",
  "Cúi xuống": "아래로 보기",
  "Gương giữa": "실내 거울",
  "xe máy": "오토바이",
  "xe đạp điện": "전기자전거",
  "xe đạp": "자전거",
  "ô tô": "승용차",
  "xe lớn": "대형차",
  "qua kính chắn gió": "앞유리로",
  "trong gương trái": "왼쪽 거울에서",
  "trong gương phải": "오른쪽 거울에서",
  "trong gương cầu lồi": "볼록거울에서",
  "xe tải": "트럭",
  "xe container": "컨테이너 트럭",
  "xe trộn bê tông": "레미콘 트럭",
  "xe bồn chở xăng dầu": "유조차",
  "xe buýt": "버스",
  "xe khách giường nằm": "침대 버스",
  "Còn {n} tình huống chưa chơi (tính 0 điểm). Kết thúc và lưu điểm {diem}/100?":
    "아직 {n}개 상황을 하지 않았어요(0점 처리). 끝내고 {diem}/100점을 저장할까요?",
  "Thoát? Các tình huống đã chơi trong lượt này sẽ không được lưu điểm.": "나갈까요? 이번 회차에 한 상황의 점수는 저장되지 않아요.",
  "Thoát màn chơi": "단계 나가기",
  "Chọn tình huống để học": "배울 상황 고르기",
  "Không cần theo thứ tự – chọn tình huống bạn chưa biết, chơi lại bao nhiêu lần cũng được. Điểm tính lần cao nhất của mỗi tình huống.":
    "순서는 상관없어요 – 아직 모르는 상황을 골라 몇 번이고 다시 해도 돼요. 상황마다 가장 높은 점수로 계산해요.",
  "Chế độ tình huống": "상황 모드",
  "Trời mưa": "비",
  "Nhiều xe: thêm dòng xe ô tô, xe máy, xe buýt, xe bồn… dừng đèn đỏ, xếp hàng, chờ người qua đường – khó quan sát hơn. Xem lại có thể ngồi vào xe khác để xem gương của họ.":
    "차 많음: 승용차, 오토바이, 버스, 유조차… 등 차량 흐름이 더해져 빨간불에 서고, 줄을 서고, 길 건너는 사람을 기다려요 – 관찰이 더 어려워요. 다시 보기에서 다른 차에 앉아 그 차의 거울을 볼 수 있어요.",
  "Ít xe: chỉ những người, xe thuộc tình huống – dễ tập trung quan sát gương. Xe nào cũng có gương chiếu hậu.":
    "차 적음: 상황 속 사람과 차만 – 거울 관찰에 집중하기 쉬워요. 모든 차에 후사경이 있어요.",
  "Đứng yên · 5 tình huống": "정지 상태 · 5개 상황",
  "Khởi động – Ngồi ghế tài xế": "준비 운동 – 운전석에 앉기",
  "Xe tải đứng yên. Nhìn kính chắn gió và cả 3 gương, chạm vào mọi xe máy bạn thấy – rồi xem từ trên cao xe nào tài xế không thể thấy.":
    "트럭이 서 있어요. 앞유리와 거울 3개를 보고 보이는 오토바이를 모두 누르세요 – 그다음 위에서 운전자가 볼 수 없는 차를 확인하세요.",
  "ban đêm": "밤",
  mưa: "비",
  "Điểm: {n}/100": "점수: {n}/100",
  "Đã chơi {n}/{tong}": "{n}/{tong} 완료",
  "tình huống · chưa chơi tính 0 điểm": "상황 · 안 한 상황은 0점",
  "Kết thúc và lưu điểm": "끝내고 점수 저장",
  "Lưu điểm": "점수 저장",
  "Đã chơi · {n} điểm": "완료 · {n}점",
  "Chưa chơi": "안 함",
  "Chơi lại": "다시 하기",
  Chơi: "하기",
  "Máy hơi chậm – đã giảm độ nét gương cho mượt hơn.": "기기가 조금 느려서 거울 화질을 낮춰 더 부드럽게 했어요.",
  "{ten}: bạn thấy rồi.": "{ten}: 이미 찾았어요.",
  "Thấy {ten} {kenh}! +{n}": "{ten} 발견 ({kenh})! +{n}",
  "Nhìn gần gương trái": "왼쪽 거울 가까이 보기",
  "Nhìn gần gương phải và gương cầu lồi": "오른쪽 거울과 볼록거울 가까이 보기",
  "Chỗ này không có ai.": "여기엔 아무도 없어요.",
  "Bỏ tình huống này và quay về danh sách tình huống?": "이 상황을 그만두고 상황 목록으로 돌아갈까요?",
  "Va chạm": "충돌",
  "Không thể thấy": "볼 수 없음",
  "Chờ đèn xanh": "초록불 기다리는 중",
  "Cảnh 3D: ngồi ghế tài xế {xe} – {ten}": "3D 장면: {xe} 운전석 – {ten}",
  "Bạn xuống xe, đi ra sau đuôi xe nhìn…": "차에서 내려 차 꼬리 뒤로 가서 살펴봐요…",
  "Bạn xuống xe nhìn quanh phía sau…": "차에서 내려 뒤쪽을 둘러봐요…",
  "Nhìn từ trên xuống · đầu xe hướng lên trên · chấm tròn: người đi bộ.": "위에서 본 모습 · 차 앞이 위쪽 · 동그라미: 보행자.",
  "Nhìn về phía": "보는 방향",
  "Vuốt để nhìn quanh · chụm 2 ngón để phóng to · chạm vào người bạn thấy (cả trong gương)":
    "밀어서 둘러보기 · 두 손가락으로 확대 · 보이는 사람 누르기(거울 속도)",
  "Kéo chuột để nhìn quanh · lăn chuột để phóng to · bấm vào người bạn thấy (cả trong gương) · phím ← → ↑ ↓ + −":
    "드래그로 둘러보기 · 휠로 확대 · 보이는 사람 클릭(거울 속도) · 키 ← → ↑ ↓ + −",
  "Vuốt để nhìn quanh · chạm vào người bạn thấy": "밀어서 둘러보기 · 보이는 사람 누르기",
  "Kéo để nhìn quanh · bấm vào người bạn thấy": "드래그로 둘러보기 · 보이는 사람 클릭",
  "Phóng to": "확대",
  "Thu nhỏ": "축소",
  "Đang ngồi trên {xe}": "탑승 중: {xe}",
  "xe khác": "다른 차",
  "– ảnh trong gương là ảnh thật từ vị trí gương của xe này": "– 거울 속 화면은 이 차의 거울 위치에서 본 실제 화면이에요",
  "Ô đỏ: chỗ tài xế không thể thấy lúc xe đứng chờ": "빨간 영역: 차가 서서 기다릴 때 운전자가 볼 수 없는 곳",
  "vuốt để xoay 360°, chụm 2 ngón để lại gần": "밀어서 360° 회전, 두 손가락으로 가까이",
  "kéo chuột để xoay 360°, lăn chuột để lại gần · phím ← → ↑ ↓ + −": "드래그로 360° 회전, 휠로 가까이 · 키 ← → ↑ ↓ + −",
  "Điều khiển góc nhìn": "시점 조작",
  "Quay một vòng 360 độ": "360도 한 바퀴 돌기",
  "Quay một vòng 360°": "360° 돌기",
  "Về danh sách tình huống": "상황 목록으로",
  "{den} còn {n} giây": "{den} {n}초 남음",
  "Chuyển sang bản 2D nhẹ hơn": "더 가벼운 2D 버전으로 전환",
  "Chuyển sang bản 3D": "3D 버전으로 전환",
  "Mở phần giải thích": "설명 펼치기",
  "Xem giải thích": "설명 보기",
  "trời mưa": "비",
  "Thu gọn phần giải thích": "설명 접기",
  "Thu gọn phần giải thích – xem cảnh 3D cả màn hình": "설명 접기 – 3D 장면 전체 화면으로 보기",
  "Bản 2D: sơ đồ từ trên cao (không chạm tìm người được). Tự quyết định lúc nào cho xe đi.":
    "2D 버전: 위에서 본 그림(눌러서 사람 찾기는 안 돼요). 언제 출발할지 스스로 정하세요.",
  "Trời đang mưa: kính và gương khó nhìn hơn – quan sát chậm và kỹ hơn.": "비가 와요: 유리와 거울이 잘 안 보여요 – 더 천천히, 꼼꼼히 살피세요.",
  "{den} · còn {n} giây": "{den} · {n}초 남음",
  "Người đi đường bạn đã thấy": "찾은 도로 이용자",
  "Đã thấy {n} người": "{n}명 발견",
  "Xuống xe kiểm tra lại": "내려서 다시 확인",
  "Xuống xe kiểm tra phía sau": "내려서 뒤쪽 확인",
  "Xe đang {viec}… tiếp tục theo dõi gương.": "차량 {viec} 중… 계속 거울을 보세요.",
  "Ngồi vào xe khác – xem gương của họ": "다른 차에 앉기 – 그 차의 거울 보기",
  "Chọn một xe rồi bấm “Xem lại”: thấy lại cả tình huống từ chỗ ngồi đó, qua gương chiếu hậu của chính xe đó.":
    "차를 골라 ‘다시 보기’를 누르세요: 그 자리에서, 그 차의 후사경으로 상황 전체를 다시 볼 수 있어요.",
  "Cách xem": "보기 방식",
  "Từ trên cao": "위에서",
  "Ghế tài xế": "운전석",
  "Xe khác": "다른 차",
  "Đang xem lại…": "다시 보는 중…",
  "Xem lại": "다시 보기",
  "Va chạm! Xe đã chạm vào {xe} trong dòng xe.": "충돌! 차량 흐름 속 {xe}와 부딪혔어요.",
  "Đông xe: ngoài người trong tình huống, còn phải để ý cả dòng xe xung quanh qua kính và gương.":
    "차가 많아요: 상황 속 사람 말고도 유리와 거울로 주변 차량 흐름도 살펴야 해요.",
  "Va chạm! Xe đã chạm vào {ten}.": "충돌! 부딪힌 대상: {ten}.",
  "người đi đường": "도로 이용자",
  "Người đó đang ở chỗ tài xế không thể thấy.": "그 사람은 운전자가 볼 수 없는 곳에 있었어요.",
  "Suýt va chạm!": "충돌할 뻔!",
  "Thân xe đi sượt qua người đi đường chưa tới 1 m.": "차체가 도로 이용자 옆 1 m도 안 되게 스쳐 지나갔어요.",
  "An toàn – bạn cho xe đi đúng lúc.": "안전 – 알맞은 때에 출발했어요.",
  "Bạn đã chờ người đi đường đi qua hết.": "도로 이용자가 다 지나갈 때까지 기다렸어요.",
  "Bạn chờ quá lâu.": "너무 오래 기다렸어요.",
  "Đèn đã hết xanh mà xe vẫn đứng yên.": "초록불이 끝났는데 차가 그대로 서 있었어요.",
  "Hết thời gian mà xe chưa đi.": "시간이 끝났는데 차가 출발하지 않았어요.",
  "{n}/{max} điểm": "{n}/{max}점",
  "Từng người đi đường": "도로 이용자별",
  "{ten}: bạn đã thấy {kenh}.": "{ten}: 찾았어요 ({kenh}).",
  "{ten}: bỏ sót – lúc bạn theo dõi, người này hiện {kenh}.": "{ten}: 놓쳤어요 – 지켜보는 동안 이 사람이 보였어요 ({kenh}).",
  "{ten}: suốt lúc chờ, tài xế không thể thấy.": "{ten}: 기다리는 내내 운전자는 볼 수 없었어요.",
  "Bạn đã xuống xe kiểm tra phía sau trước khi lùi. +5": "후진 전에 내려서 뒤쪽을 확인했어요. +5",
  "Bạn lùi mà chưa xuống xe kiểm tra phía sau – gương không thấy được ngay sau đuôi xe.":
    "내려서 뒤쪽을 확인하지 않고 후진했어요 – 거울로는 차 꼬리 바로 뒤가 안 보여요.",
  "Căn cứ luật": "법적 근거",
  "Kỹ năng an toàn (lời khuyên, không phải câu chữ của luật):": "안전 기술(조언이며 법 조문이 아님):",
  "Sơ đồ từ trên cao: {ten}": "위에서 본 그림: {ten}",
};
export default dict;
