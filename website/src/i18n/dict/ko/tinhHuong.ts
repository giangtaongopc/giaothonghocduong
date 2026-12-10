// Từ điển Tình huống trên đường (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe lao ra từ hẻm khuất": "안 보이는 골목에서 튀어나오는 차",
  "Em đi xe đạp điện qua khu dân cư lúc sáng sớm. Phía trước bên phải là một miệng hẻm, tường nhà che kín không nhìn thấy gì bên trong.":
    "이른 아침, 전기자전거를 타고 주택가를 지나고 있어요. 오른쪽 앞에 골목 입구가 있는데 집 담에 가려 안이 전혀 안 보여요.",
  "Sắp tới miệng hẻm bị tường nhà che khuất. Em làm gì?": "집 담에 가려진 골목 입구에 거의 다 왔어요. 어떻게 할까요?",
  "Xe lao ra từ hẻm": "골목에서 튀어나오는 차",
  "Giảm tốc, rà phanh, đi chậm qua miệng hẻm và sẵn sàng dừng.": "속도를 줄이고 브레이크를 살짝 잡으며 골목 입구를 천천히 지나고, 언제든 멈출 준비를 한다.",
  "Đúng! Không nhìn thấy trong hẻm thì coi như sắp có xe lao ra. Em đi chậm nên dừng kịp khi xe trong hẻm phóng ra.":
    "정답! 골목 안이 안 보이면 곧 차가 튀어나온다고 생각하세요. 천천히 가서 골목에서 차가 튀어나왔을 때 제때 멈췄어요.",
  "Giữ tốc độ – em đang đi trên đường chính mà.": "속도 유지 – 나는 큰길로 가고 있잖아.",
  "Xe trong hẻm phóng ra tạt ngang đầu em – em không thấy trước nên không kịp phanh.":
    "골목의 차가 튀어나와 바로 앞을 가로질렀어요 – 미리 보지 못해 브레이크가 늦었어요.",
  "Nép sát lề phải cho an toàn rồi đi tiếp.": "안전하게 오른쪽 길가에 바짝 붙어서 계속 간다.",
  "Nép sát lề phải là càng sát miệng hẻm – xe lao ra đâm ngay vào em.": "오른쪽에 붙을수록 골목 입구에 더 가까워져요 – 튀어나온 차가 그대로 부딪혀요.",
  "Tới gần miệng hẻm, cổng nhà bị che khuất: giảm tốc, rà phanh, sẵn sàng dừng – không cậy mình đi đường chính.":
    "골목 입구나 가려진 대문에 다가가면: 속도를 줄이고, 브레이크를 살짝 잡고, 멈출 준비를 하세요 – 큰길이라고 믿지 마세요.",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "시야가 제한될 때는 잘 살피고 속도를 줄이거나 멈춰 안전을 확보해야 한다.",
  "Nơi đường bộ giao nhau, đường hẹp phải quan sát, giảm tốc độ hoặc dừng lại.": "도로가 만나는 곳, 좁은 길에서는 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Ở giao lộ khuất tầm nhìn có thể bấm còi hoặc nháy đèn báo trước (khuyến cáo của tài liệu).":
    "시야가 가려진 교차로에서는 경적을 울리거나 전조등을 깜빡여 미리 알릴 수 있다(자료의 권고).",
  "Quả bóng lăn ra đường": "공이 도로로 굴러옴",
  "Bên trái đường có mấy em nhỏ đang chơi bóng trước cửa nhà. Bỗng quả bóng lăn ra giữa đường.":
    "길 왼쪽에서 어린이 몇 명이 집 앞에서 공놀이를 하고 있어요. 갑자기 공이 도로 한가운데로 굴러왔어요.",
  "Quả bóng vừa lăn ra trước mặt em. Em làm gì?": "공이 방금 앞으로 굴러왔어요. 어떻게 할까요?",
  "Em nhỏ chạy theo bóng": "공을 쫓는 어린이",
  "Phanh giảm tốc ngay và dừng lại – có bóng lăn ra là sắp có em nhỏ chạy theo.":
    "바로 브레이크로 속도를 줄이고 멈춘다 – 공이 굴러오면 곧 어린이가 쫓아 나온다.",
  "Đúng! Quả bóng là dấu hiệu báo trước. Em dừng kịp, em nhỏ lao ra nhặt bóng an toàn.":
    "정답! 공은 미리 알려 주는 신호예요. 제때 멈춰서 어린이가 안전하게 공을 주우러 나왔어요.",
  "Lách qua quả bóng rồi đi tiếp.": "공을 피해서 계속 간다.",
  "Em vừa lách qua quả bóng thì em nhỏ lao ra theo – đâm thẳng vào em nhỏ.": "공을 피하자마자 어린이가 쫓아 나와 그대로 부딪혔어요.",
  "Bấm còi, giảm tốc một chút rồi đi tiếp.": "경적을 울리고 속도를 조금 줄인 뒤 계속 간다.",
  "Em nhỏ mải nhìn quả bóng, không nghe còi – em lướt qua trong gang tấc. Thấy bóng lăn ra phải dừng hẳn.":
    "어린이는 공만 보느라 경적을 못 들어요 – 아슬아슬하게 스쳐 지나갔어요. 공이 굴러오면 완전히 멈춰야 해요.",
  "Thấy bóng lăn ra đường, chó mèo chạy ngang, người đứng tụ tập ở lề: giảm tốc ngay, sẵn sàng dừng.":
    "공이 도로로 굴러오거나, 개·고양이가 가로지르거나, 길가에 사람들이 모여 있으면: 바로 속도를 줄이고 멈출 준비를 하세요.",
  "Khu vực đông dân cư phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "사람이 많은 지역에서는 잘 살피고 속도를 줄이거나 멈춰 안전을 확보해야 한다.",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại.": "도로에 장애물이 있으면 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Không tăng tốc đột ngột khi thấy lề đường có người, trẻ em đứng tụ tập; giữ khoảng cách với lề đường bên phải (khuyến cáo của tài liệu).":
    "길가에 사람이나 어린이가 모여 있을 때 갑자기 속도를 올리지 말고, 오른쪽 길가와 거리를 두세요(자료의 권고).",
  "Ô tô đỗ chiếm làn": "차로를 막고 선 승용차",
  "Trước quán ăn sáng, một ô tô đỗ chiếm gần hết làn của em. Chiều ngược lại có xe máy đang tới.":
    "아침 식사 가게 앞에 승용차가 서서 내 차로를 거의 다 막고 있어요. 반대편에서 오토바이가 오고 있어요.",
  "Muốn đi tiếp phải lấn sang làn ngược chiều để vòng qua ô tô. Em làm gì?": "계속 가려면 반대 차로로 넘어가 승용차를 돌아가야 해요. 어떻게 할까요?",
  "Xe chiều ngược lại": "반대편 차",
  "Giảm tốc, dừng sau ô tô, bật xi nhan trái, chờ xe chiều ngược lại qua rồi mới vòng qua.":
    "속도를 줄여 승용차 뒤에 멈추고, 왼쪽 방향지시등을 켜고, 반대편 차가 지나간 뒤에 돌아간다.",
  "Đúng! Phía trước em có vật cản thì em phải nhường xe chiều ngược lại. Chờ vài giây, đường trống mới vòng qua.":
    "정답! 내 앞에 장애물이 있으면 반대편 차에 양보해야 해요. 몇 초 기다렸다가 길이 비면 돌아가세요.",
  "Đánh lái sang làn ngược chiều vượt luôn cho nhanh.": "빨리 가려고 바로 반대 차로로 꺾어 앞지른다.",
  "Em lấn sang làn ngược chiều đúng lúc xe máy chiều kia tới – đâm trực diện.": "반대 차로로 넘어가는 순간 맞은편 오토바이가 와서 정면충돌했어요.",
  "Bấm còi, tăng tốc vòng qua trước khi xe kia tới gần.": "경적을 울리고 상대 차가 가까이 오기 전에 속도를 올려 돌아간다.",
  "Em vòng qua trước đầu xe kia trong gang tấc – xe kia phải phanh gấp. Lấn làn ngược chiều để tranh đường rất nguy hiểm.":
    "상대 차 바로 앞을 아슬아슬하게 돌아갔어요 – 상대는 급브레이크를 밟았어요. 반대 차로로 넘어가 길을 다투는 건 매우 위험해요.",
  "Phía trước có xe đỗ chắn làn: dừng lại, xi nhan, nhường xe chiều ngược lại đi trước rồi mới vòng qua.":
    "앞에 선 차가 차로를 막고 있으면: 멈추고, 방향지시등을 켜고, 반대편 차를 먼저 보낸 뒤 돌아가세요.",
  "Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.":
    "앞에 장애물이 있는 차는 앞에 장애물이 없는 차에 길을 양보해야 한다.",
  "Trước khi vòng qua vật cản: nhìn gương, bật xi nhan trái, không đánh lái gấp sang làn ngược chiều (khuyến cáo của tài liệu).":
    "장애물을 돌아가기 전에: 거울을 보고, 왼쪽 방향지시등을 켜고, 반대 차로로 급하게 핸들을 꺾지 마세요(자료의 권고).",
  "Xe ngược chiều sát lề": "길가에 붙어 역주행하는 차",
  "Em đang đi sát lề phải. Phía trước, một xe máy đi NGƯỢC CHIỀU ngay trong làn của em, bám sát lề để rẽ vào hẻm.":
    "오른쪽 길가 가까이 달리고 있어요. 앞에서 오토바이 한 대가 내 차로에서 역주행하며, 골목으로 들어가려고 길가에 바짝 붙어 와요.",
  "Xe đi ngược chiều đang lao về phía em, ngay sát lề. Em làm gì?": "역주행하는 차가 길가에 바짝 붙어 나를 향해 달려와요. 어떻게 할까요?",
  "Xe đi ngược chiều": "역주행 차",
  "Giảm tốc, nhích vào giữa làn, giữ khoảng cách để xe kia đi qua.": "속도를 줄이고 차로 가운데로 옮겨 거리를 두고 상대가 지나가게 한다.",
  "Đúng! Gặp xe đi sai, em giảm tốc và tránh xa mép đường – hai xe qua nhau an toàn. Đúng hay sai, va chạm vẫn đau như nhau.":
    "정답! 잘못 달리는 차를 만나면 속도를 줄이고 길가에서 떨어지세요 – 두 차가 안전하게 지나갔어요. 누가 옳든 그르든 부딪히면 똑같이 아파요.",
  "Giữ nguyên, cứ ôm sát lề phải – em đi đúng chiều mà.": "그대로 오른쪽 길가에 붙어 간다 – 나는 바른 방향으로 가고 있잖아.",
  "Em đi đúng chiều nhưng xe kia vẫn lao tới ngay mép đường – đâm trực diện.": "나는 바른 방향이지만 상대는 여전히 길가를 따라 달려와요 – 정면충돌.",
  "Bấm còi bắt xe kia tránh, chỉ nhích sang trái một chút.": "경적을 울려 상대가 피하게 하고 나는 왼쪽으로 조금만 옮긴다.",
  "Hai xe lướt qua nhau sát rạt – chỉ cần một bên loạng choạng là va chạm.": "두 차가 아슬아슬하게 스쳐 지나갔어요 – 한쪽만 휘청해도 부딪혀요.",
  "Luôn để mắt mép đường bên phải; không ôm sát lề ở gần miệng hẻm. Gặp xe đi sai: giảm tốc, tránh xa, đừng tranh đường.":
    "오른쪽 길가를 늘 살피고, 골목 입구 근처에서는 길가에 바짝 붙지 마세요. 잘못 달리는 차를 만나면: 속도를 줄이고, 멀리 피하고, 길을 다투지 마세요.",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình – xe đi ngược chiều là vi phạm.":
    "도로 이용자는 자기 진행 방향의 오른쪽으로 다녀야 한다 – 역주행은 위반이다.",
  "Tránh xe đi ngược chiều phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "역주행 차를 피할 때는 잘 살피고 속도를 줄이거나 멈춰 안전을 확보해야 한다.",
  "Quan sát kỹ mép đường bên phải, không ôm cua sát dải lề, vỉa hè (khuyến cáo của tài liệu).":
    "오른쪽 길가를 잘 살피고, 커브에서 갓길이나 인도에 바짝 붙지 마세요(자료의 권고).",
  "Xe thồ ống nước dài": "긴 수도관을 실은 오토바이",
  "Em đang đi sau một xe máy thồ bó ống nước dài gần 6 m. Đường hẹp, phía trước bên trái có hẻm.":
    "길이 6 m 가까운 수도관 다발을 실은 오토바이 뒤를 따라가고 있어요. 길이 좁고 왼쪽 앞에 골목이 있어요.",
  "Xe chở ống nước bật xi nhan trái, chậm lại. Em làm gì?": "수도관을 실은 오토바이가 왼쪽 방향지시등을 켜고 속도를 줄여요. 어떻게 할까요?",
  "Xe chở hàng dài rẽ trái": "긴 짐을 실은 차 좌회전",
  "Giảm tốc, giữ khoảng cách phía sau, chờ xe rẽ hẳn vào hẻm rồi mới đi.": "속도를 줄이고 뒤에서 거리를 두며, 골목으로 완전히 들어간 뒤에 간다.",
  "Đúng! Hàng dài quét cả mặt đường khi xe vào cua. Em chờ phía sau, xe rẽ xong em mới đi.":
    "정답! 차가 돌 때 긴 짐이 도로 전체를 쓸고 지나가요. 뒤에서 기다리다가 다 돈 뒤에 갔어요.",
  "Tăng tốc vượt lên bên trái cho nhanh.": "빨리 가려고 속도를 올려 왼쪽으로 앞지른다.",
  "Xe đang rẽ trái – em vượt bên trái là lao vào đúng bó ống nước đang quét ngang.":
    "그 차는 좌회전 중이에요 – 왼쪽으로 앞지르면 옆으로 쓸고 오는 수도관 다발에 그대로 부딪혀요.",
  "Cứ bám sát phía sau, xe kia rẽ là mình đi tiếp ngay.": "바짝 뒤따르다가 그 차가 돌면 바로 계속 간다.",
  "Xe chậm hẳn lại để rẽ – em suýt húc vào đuôi bó ống nước chìa ra phía sau.":
    "그 차가 돌려고 확 속도를 줄였어요 – 뒤로 튀어나온 수도관 끝에 부딪힐 뻔했어요.",
  "Gặp xe chở hàng cồng kềnh, hàng dài: giữ khoảng cách phía sau, không lách hông, không vượt khi xe đang rẽ.":
    "부피가 크거나 긴 짐을 실은 차를 만나면: 뒤에서 거리를 두고, 옆으로 끼어들지 말고, 돌고 있을 때 앞지르지 마세요.",
  "Xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái thì không vượt bên trái.": "앞차가 좌회전 신호를 하거나 좌회전 중이면 왼쪽으로 앞지르지 않는다.",
  "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại.":
    "같은 방향 앞차가 진로 변경 신호를 하면 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Không chạy gần hoặc lách qua bên hông xe chở hàng dài trên đường hẹp; giữ khoảng cách an toàn từ phía sau (khuyến cáo của tài liệu).":
    "좁은 길에서 긴 짐을 실은 차에 가까이 가거나 옆으로 끼어들지 말고, 뒤에서 안전거리를 두세요(자료의 권고).",
  "Xe ép rác dừng thu gom": "쓰레기 수거차가 멈춰 수거 중",
  "Một xe ép rác dừng chắn gần hết làn của em, mặt đường phía sau xe ướt nhẹp nước rỉ. Công nhân vệ sinh đang làm việc quanh xe.":
    "쓰레기 수거차가 서서 내 차로 대부분을 막고 있고, 차 뒤 노면은 새어 나온 물로 흥건해요. 환경미화원들이 차 주위에서 일하고 있어요.",
  "Em sắp vòng qua đuôi xe ép rác. Em làm gì?": "쓰레기 수거차 꼬리를 돌아가려고 해요. 어떻게 할까요?",
  "Công nhân bước ra": "걸어 나오는 작업자",
  "Giảm tốc từ xa, giữ tay lái vững, dừng lại quan sát người quanh xe rác rồi mới vượt.":
    "멀리서부터 속도를 줄이고 핸들을 꽉 잡고, 멈춰서 수거차 주위 사람을 살핀 뒤 지나간다.",
  "Đúng! Đuôi xe rác là chỗ khuất, đường lại trơn. Em chậm lại, dừng xa nên thấy công nhân bước ra kịp thời.":
    "정답! 쓰레기 수거차 꼬리는 가려진 곳이고 길도 미끄러워요. 속도를 줄이고 멀리 멈춰서 작업자가 나오는 걸 제때 봤어요.",
  "Vượt nhanh qua sát đuôi xe rác cho đỡ mùi.": "냄새를 피하려고 수거차 꼬리에 바짝 붙어 빨리 지나간다.",
  "Công nhân bước ra đúng lúc em lướt qua đuôi xe – em không kịp tránh, lại phanh trên đường trơn.":
    "수거차 꼬리를 스치듯 지나가는 순간 작업자가 나왔어요 – 피하지 못했고, 게다가 미끄러운 길에서 브레이크를 밟았어요.",
  "Vượt qua nhưng đi chậm hơn một chút, bấm còi báo.": "지나가되 조금 더 천천히, 경적으로 알린다.",
  "Công nhân giật mình lùi lại, em lướt qua sát người – suýt va chạm. Phải dừng hẳn, quan sát rồi mới vượt.":
    "작업자가 깜짝 놀라 물러섰고 바로 옆을 스쳐 지나갔어요 – 충돌할 뻔했어요. 완전히 멈춰 살핀 뒤에 지나가야 해요.",
  "Gặp xe ép rác, xe công ích đang dừng: giảm tốc, giữ tay lái vững trên đường trơn, quan sát người quanh xe trước khi vượt.":
    "서 있는 쓰레기 수거차나 공공 작업 차를 만나면: 속도를 줄이고, 미끄러운 길에서 핸들을 꽉 잡고, 지나가기 전에 차 주위 사람을 살피세요.",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "도로에 장애물이 있으면 잘 살피고 속도를 줄이거나 멈춰 안전을 확보해야 한다.",
  "Phải giữ tốc độ phù hợp điều kiện của đường (mặt đường trơn ướt) để bảo đảm an toàn.":
    "도로 상태(젖고 미끄러운 노면)에 맞는 속도를 유지해 안전을 확보해야 한다.",
  "Không phanh gấp, đánh lái gấp trên vệt nước rỉ trơn trượt (khuyến cáo của tài liệu).":
    "새어 나온 물로 미끄러운 곳에서 급브레이크를 밟거나 핸들을 급하게 꺾지 마세요(자료의 권고).",
  "Xe vừa trả con bỗng quay đầu": "아이를 내려준 차가 갑자기 유턴",
  "Em đi xe đạp điện ngang qua trường tiểu học giờ cao điểm. Phía trước, một phụ huynh vừa dừng sát lề trước cổng trường trả con.":
    "등교 시간에 전기자전거를 타고 초등학교 앞을 지나요. 앞에서 학부모가 교문 앞 길가에 멈춰 아이를 내려줬어요.",
  "Xe phụ huynh đang đứng sát lề ngay trước mặt em. Em làm gì?": "학부모의 차가 바로 앞 길가에 서 있어요. 어떻게 할까요?",
  "Quay đầu đột ngột": "갑작스러운 유턴",
  "Giảm tốc, giữ khoảng cách với xe đang dừng phía trước, sẵn sàng dừng lại.": "속도를 줄이고 앞에 선 차와 거리를 두며 멈출 준비를 한다.",
  "Đúng! Gần cổng trường giờ đưa đón, xe phía trước có thể quay đầu, mở cửa, dừng bất ngờ. Em đi chậm, cách xa nên kịp dừng.":
    "정답! 등하교 시간 교문 근처에서는 앞차가 유턴하거나 문을 열거나 갑자기 멈출 수 있어요. 천천히, 멀리 떨어져 가서 제때 멈췄어요.",
  "Cứ đi tiếp – xe đó đang đứng yên mà.": "그냥 계속 간다 – 저 차는 서 있잖아.",
  "Xe phụ huynh bất ngờ vòng trái quay đầu, cắt ngang đúng làn em đang đi – em không kịp phanh.":
    "학부모의 차가 갑자기 왼쪽으로 유턴하며 내 차로를 가로질렀어요 – 브레이크가 늦었어요.",
  "Bấm còi rồi lách sang trái vượt lên cho nhanh.": "경적을 울리고 빨리 가려고 왼쪽으로 비켜 앞지른다.",
  "Lách sang trái là lao vào đúng đường xe đang quay đầu – hai xe sượt qua nhau trong gang tấc. Còi không làm xe kia dừng kịp.":
    "왼쪽으로 비키면 유턴하는 차의 길로 바로 들어가요 – 두 차가 아슬아슬하게 스쳤어요. 경적으로는 상대 차를 제때 멈추게 할 수 없어요.",
  "Qua cổng trường giờ đưa đón: đi chậm, giữ khoảng cách với xe đang dừng phía trước – xe đó có thể quay đầu bất ngờ.":
    "등하교 시간 교문 앞을 지날 때: 천천히 가고, 앞에 선 차와 거리를 두세요 – 갑자기 유턴할 수 있어요.",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "학교 구역에서는 잘 살피고 속도를 줄이거나 멈춰 안전을 확보해야 한다.",
  "Giữ khoảng cách khoảng 3 – 5 m với xe phía trước ở chỗ đông xe (khuyến cáo của tài liệu, không phải con số trong luật).":
    "차가 많은 곳에서는 앞차와 약 3–5 m 거리를 두세요(자료의 권고이며 법에 있는 숫자가 아님).",
  "Cửa ô tô bật mở": "차 문이 벌컥 열림",
  "Một ô tô vừa đỗ sát lề trước cổng trường để phụ huynh cho con xuống. Em đang đi sát bên hông ô tô.":
    "학부모가 아이를 내려주려고 승용차가 교문 앞 길가에 막 섰어요. 나는 차 옆에 바짝 붙어 가고 있어요.",
  "Em sắp chạy ngang qua thân ô tô đang đỗ. Em làm gì?": "서 있는 승용차 옆을 지나가려고 해요. 어떻게 할까요?",
  "Cửa xe bật mở": "열리는 차 문",
  "Giảm tốc và đi cách thân ô tô ra xa hơn một cánh cửa (khoảng 1 – 1,2 m trở lên).": "속도를 줄이고 차체에서 문 한 짝 넘게(약 1–1.2 m 이상) 떨어져 간다.",
  "Đúng! Ô tô vừa đỗ là lúc người trong xe hay mở cửa. Em đi cách xa hơn một cánh cửa nên cửa có bật ra cũng không chạm em.":
    "정답! 차가 막 섰을 때 안에 있는 사람이 문을 자주 열어요. 문 한 짝 넘게 떨어져 있어서 문이 열려도 부딪히지 않아요.",
  "Cứ đi sát sườn ô tô cho nhanh – xe đỗ yên rồi mà.": "빨리 가려고 차 옆에 바짝 붙어 간다 – 이미 서 있잖아.",
  "Cửa xe bật mở ngay trước mặt – em đâm thẳng vào cánh cửa. Đây là kiểu tai nạn rất hay gặp trước cổng trường.":
    "바로 앞에서 문이 벌컥 열려 그대로 부딪혔어요. 교문 앞에서 아주 자주 일어나는 사고예요.",
  "Chỉ nhích sang trái một chút (nửa mét) rồi đi tiếp.": "왼쪽으로 조금만(반 미터) 옮겨서 계속 간다.",
  "Nửa mét chưa đủ: cánh cửa chìa ra gần 1 m, em lướt sát mép cửa trong gang tấc.":
    "반 미터로는 부족해요: 문이 1 m 가까이 튀어나와 문 가장자리를 아슬아슬하게 스쳤어요.",
  "Đi ngang ô tô đang dừng, đỗ: giảm tốc, giữ cách thân xe hơn một cánh cửa – cửa có thể bật mở bất cứ lúc nào.":
    "서 있거나 주차된 차 옆을 지날 때: 속도를 줄이고 문 한 짝 넘게 떨어지세요 – 문은 언제든 열릴 수 있어요.",
  "Người mở cửa xe phải quan sát phía trước, phía sau và bên phía mở cửa, thấy an toàn mới mở – người trong ô tô vi phạm khi mở ẩu.":
    "차 문을 여는 사람은 앞, 뒤, 문을 여는 쪽을 살피고 안전할 때만 열어야 한다 – 함부로 열면 차 안 사람의 위반이다.",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại.": "학교 구역에서는 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Giữ khoảng cách ngang ít nhất khoảng 1 – 1,2 m với ô tô đang dừng, đỗ (khuyến cáo của tài liệu). Nhìn qua kính sau xem trong xe có người sắp xuống không.":
    "서 있거나 주차된 차와 옆으로 최소 약 1–1.2 m 거리를 두세요(자료의 권고). 뒷유리로 차 안에 내리려는 사람이 있는지 보세요.",
  "Em bé lao ra từ khe hai ô tô": "두 차 사이에서 뛰어나오는 어린이",
  "Bên kia đường có hai ô tô đỗ sát nhau, phụ huynh vừa thả con xuống. Cổng trường ở phía bên phải em.":
    "길 건너편에 승용차 두 대가 붙어 서 있고 학부모가 방금 아이를 내려줬어요. 교문은 내 오른쪽에 있어요.",
  "Một em bé vừa chạy ra từ khe giữa hai ô tô, băng qua đường về phía cổng trường. Em làm gì?":
    "어린이가 두 차 사이에서 뛰어나와 교문 쪽으로 길을 건너고 있어요. 어떻게 할까요?",
  "Em bé chạy qua đường": "길을 건너는 어린이",
  "Phanh giảm tốc ngay, dừng lại nhường em bé qua hết rồi mới đi.": "바로 브레이크로 속도를 줄이고 멈춰서 어린이가 다 건넌 뒤에 간다.",
  "Đúng! Thấy trẻ em gần trường là phải sẵn sàng dừng. Em dừng kịp, em bé qua đường an toàn.":
    "정답! 학교 근처에서 어린이를 보면 멈출 준비를 해야 해요. 제때 멈춰서 어린이가 안전하게 건넜어요.",
  "Bấm còi thật to và giữ tốc độ – em bé nghe thấy sẽ tự dừng lại.": "경적을 크게 울리고 속도를 유지한다 – 어린이가 듣고 알아서 멈출 거야.",
  "Trẻ nhỏ đang chạy thường không dừng lại, có khi còn hoảng mà chạy tiếp – em không kịp phanh.":
    "뛰고 있는 어린이는 보통 멈추지 않고, 놀라서 계속 달리기도 해요 – 브레이크가 늦었어요.",
  "Tăng tốc vượt qua trước khi em bé chạy tới làn mình.": "어린이가 내 차로에 오기 전에 속도를 올려 지나간다.",
  "Em vượt qua trước trong gang tấc – chỉ cần em bé chạy nhanh hơn một chút là va chạm. Tranh đường với trẻ em là cực kỳ nguy hiểm.":
    "아슬아슬하게 먼저 지나갔어요 – 어린이가 조금만 더 빨리 뛰었으면 부딪혔을 거예요. 어린이와 길을 다투는 건 정말 위험해요.",
  "Thấy biển “Trẻ em”, xe đỗ dọc đường gần cổng trường: chạy chậm, để ý khe giữa các xe – trẻ có thể lao ra bất cứ lúc nào.":
    "‘어린이’ 표지판이나 교문 근처 길가에 늘어선 차를 보면: 천천히 가고 차 사이 틈을 살피세요 – 어린이가 언제든 뛰어나올 수 있어요.",
  "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt – phụ huynh không nên thả con tự chạy qua đường.":
    "7세 미만 어린이는 길을 건널 때 어른이 데리고 가야 한다 – 부모는 아이 혼자 길을 건너게 하면 안 된다.",
  "Chú ý khoảng trống giữa các xe đang đỗ; còi không thay được phanh.": "주차된 차 사이 틈을 살피세요. 경적은 브레이크를 대신할 수 없어요.",
  "Đám đông che vạch qua đường": "사람들에 가려진 횡단보도",
  "Ở góc cổng trường có xe bán đồ ăn sáng, rất nhiều xe máy dừng mua che kín vỉa hè và mép đường – em không nhìn thấy đầu vạch qua đường bên phải.":
    "교문 모퉁이에 아침 식사 수레가 있고, 사려고 멈춘 오토바이들이 인도와 길가를 가득 막고 있어요 – 오른쪽 횡단보도 시작 부분이 안 보여요.",
  "Sắp tới vạch qua đường mà bên phải bị che khuất hoàn toàn. Em làm gì?": "횡단보도에 다가가는데 오른쪽이 완전히 가려져 있어요. 어떻게 할까요?",
  "Bạn nhỏ qua đường": "길 건너는 친구",
  "Giảm hẳn tốc độ, đặt tay sẵn trên phanh, sẵn sàng dừng trước vạch qua đường.": "속도를 확 줄이고 브레이크에 손을 올린 채 횡단보도 앞에서 멈출 준비를 한다.",
  "Đúng! Không nhìn thấy thì phải coi như có người sắp bước ra. Em chạy chậm nên dừng kịp trước vạch.":
    "정답! 안 보이면 누군가 곧 나온다고 생각하세요. 천천히 가서 횡단보도 앞에서 제때 멈췄어요.",
  "Giữ tốc độ – vạch qua đường phía trước đang trống mà.": "속도 유지 – 앞 횡단보도는 비어 있잖아.",
  "Bạn nhỏ bước ra từ sau đám xe đúng lúc em tới vạch – em không thấy trước nên không kịp phanh.":
    "횡단보도에 도착하는 순간 친구가 오토바이들 뒤에서 걸어 나왔어요 – 미리 보지 못해 브레이크가 늦었어요.",
  "Bấm còi thật dài rồi tăng ga vượt qua vạch thật nhanh.": "경적을 길게 울리고 속도를 올려 횡단보도를 빨리 지나간다.",
  "Em lướt qua sát mặt bạn nhỏ vừa bước ra – suýt va chạm. Còi không giúp em nhìn thấy người sau đám xe.":
    "방금 나온 친구 바로 앞을 스쳐 지나갔어요 – 충돌할 뻔했어요. 경적은 오토바이들 뒤에 있는 사람을 보게 해 주지 않아요.",
  "Tầm nhìn quanh vạch qua đường bị che khuất: giảm hẳn tốc độ, tay đặt sẵn trên phanh, sẵn sàng dừng.":
    "횡단보도 주변 시야가 가려지면: 속도를 확 줄이고, 브레이크에 손을 올리고, 멈출 준비를 하세요.",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại.": "횡단보도가 있는 곳에서는 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại.": "시야가 제한될 때는 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Tài liệu khuyến cáo giảm xuống dưới khoảng 20 km/h khi hai bên vạch qua đường bị che khuất (khuyến cáo, không phải con số trong luật).":
    "자료는 횡단보도 양쪽이 가려져 있으면 약 20 km/h 아래로 줄이라고 권해요(권고이며 법에 있는 숫자가 아님).",
  "Bé làm rơi mũ bảo hiểm": "아이가 헬멧을 떨어뜨림",
  "Em đang chạy ngay sau một xe máy chở bé đi học. Bé ngồi sau cứ cầm mũ bảo hiểm trên tay, ngó nghiêng.":
    "아이를 학교에 데려다주는 오토바이 바로 뒤를 달리고 있어요. 뒤에 탄 아이가 헬멧을 손에 든 채 두리번거려요.",
  "Em đang bám khá sát sau xe chở bé. Em làm gì?": "아이를 태운 오토바이를 꽤 바짝 따라가고 있어요. 어떻게 할까요?",
  "Mũ bảo hiểm rơi": "떨어진 헬멧",
  "Bé nhảy xuống nhặt mũ": "헬멧을 주우려고 뛰어내린 아이",
  "Giảm tốc, giãn khoảng cách xa hơn với xe chở bé phía trước.": "속도를 줄이고 아이를 태운 앞 오토바이와 거리를 더 벌린다.",
  "Đúng! Đi sau xe chở trẻ nhỏ phải để khoảng cách rộng. Xe phía trước phanh gấp, bé nhảy xuống – em vẫn dừng kịp.":
    "정답! 어린아이를 태운 차 뒤에서는 거리를 넓게 둬야 해요. 앞차가 급정거하고 아이가 뛰어내렸지만 제때 멈췄어요.",
  "Giữ nguyên tốc độ, bám sát phía sau cho nhanh.": "빨리 가려고 속도를 유지하며 바짝 따라간다.",
  "Xe phía trước phanh gấp vì bé làm rơi mũ, bé nhảy xuống ngay sau xe – em ở quá sát, không dừng kịp.":
    "아이가 헬멧을 떨어뜨려 앞차가 급정거했고, 아이가 바로 뒤에 뛰어내렸어요 – 너무 가까워 제때 멈추지 못했어요.",
  "Lách sang trái vượt lên trước xe chở bé.": "왼쪽으로 비켜 아이를 태운 오토바이를 앞지른다.",
  "Đang vượt thì bé nhảy xuống đúng bên trái xe để nhặt mũ – ngay đường em đang lách.":
    "앞지르는 중에 아이가 헬멧을 주우려고 왼쪽으로 뛰어내렸어요 – 바로 내가 지나가는 길이에요.",
  "Đi sau xe chở trẻ nhỏ: không bám đuôi, giữ khoảng cách rộng – trẻ có thể làm rơi đồ rồi nhảy xuống nhặt bất ngờ.":
    "어린아이를 태운 차 뒤에서는: 바짝 붙지 말고 거리를 넓게 두세요 – 아이가 물건을 떨어뜨리고 갑자기 뛰어내려 주울 수 있어요.",
  "Không bám đuôi xe phía trước, nhất là xe chở trẻ nhỏ; để đủ khoảng cách để phanh kịp khi xe trước dừng gấp.":
    "앞차, 특히 어린아이를 태운 차에 바짝 붙지 마세요. 앞차가 갑자기 서도 제때 멈출 수 있는 거리를 두세요.",
  "Bảo vệ giơ biển dừng": "보안관이 정지 표지를 듦",
  "Trước cổng trường, bác bảo vệ đứng giữa vạch qua đường giơ biển dừng, dẫn một tốp học sinh tiểu học sang đường.":
    "교문 앞에서 보안관 아저씨가 횡단보도 한가운데 서서 정지 표지를 들고 초등학생 무리를 데리고 길을 건너고 있어요.",
  "Đoàn học sinh mới qua được nửa đường, làn của em còn trống. Em làm gì?": "학생들은 아직 길의 절반밖에 못 건넜고 내 차로는 비어 있어요. 어떻게 할까요?",
  "Đoàn học sinh qua đường": "길 건너는 학생들",
  "Giảm tốc, dừng lại trước vạch theo hiệu lệnh của bác bảo vệ, chờ đoàn qua hết.":
    "속도를 줄이고 보안관의 신호대로 선 앞에 멈춰 무리가 다 건널 때까지 기다린다.",
  "Đúng! Có người điều tiết thì làm theo hiệu lệnh. Em dừng trước vạch, cả đoàn qua đường an toàn.":
    "정답! 교통을 정리하는 사람이 있으면 그 신호를 따르세요. 선 앞에 멈춰서 무리 전체가 안전하게 건넜어요.",
  "Tăng tốc chạy qua vạch trước khi đoàn học sinh tới làn mình.": "학생들이 내 차로에 오기 전에 속도를 올려 선을 지나간다.",
  "Em lao qua sát mặt bạn đi đầu – suýt va chạm. Trẻ nhỏ có thể chạy nhanh lên bất ngờ, không đoán trước được.":
    "맨 앞 친구 바로 앞을 달려 지나갔어요 – 충돌할 뻔했어요. 어린아이는 갑자기 빨리 뛸 수 있어 예측할 수 없어요.",
  "Cứ đi tiếp bình thường – bác bảo vệ đang ra hiệu cho xe khác.": "평소처럼 계속 간다 – 보안관은 다른 차에 신호하는 거야.",
  "Đoàn học sinh vừa sang tới làn của em – em đâm vào bạn đi đầu.": "학생들이 막 내 차로에 들어왔어요 – 맨 앞 친구와 부딪혔어요.",
  "Thấy người điều tiết giơ biển dừng trước cổng trường: dừng trước vạch, chờ đoàn học sinh qua hết.":
    "교문 앞에서 교통 정리하는 사람이 정지 표지를 들면: 선 앞에 멈춰 학생 무리가 다 건널 때까지 기다리세요.",
  "Gặp đoàn người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "보행자 무리를 만나면 잘 살피고 속도를 줄이거나 멈춰 안전을 확보해야 한다.",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ, người đi bộ đang qua đường phải giảm tốc độ hoặc dừng lại.":
    "횡단보도에서 보행자가 건너고 있으면 속도를 줄이거나 멈춰야 한다.",
  "Quan sát từ xa và làm theo hướng dẫn của bảo vệ, dân phòng, đội cờ đỏ đang dẫn học sinh qua đường.":
    "멀리서 살피고, 학생들을 건너게 하는 보안관, 자율방범대, 학생 안전 지도 대원의 안내를 따르세요.",
  "Nhập vòng xoay – ai đi trước?": "회전교차로 진입 – 누가 먼저 갈까?",
  "Em đi xe đạp điện từ phía Nam tới vòng xoay, định đi thẳng sang phía Bắc. Một ô tô đang chạy trong vòng xoay, tới từ bên trái em.":
    "전기자전거를 타고 남쪽에서 회전교차로로 와서 북쪽으로 직진하려고 해요. 승용차 한 대가 회전교차로 안을 달려 내 왼쪽에서 오고 있어요.",
  "Sắp tới chỗ nhập vào vòng xoay, em làm gì?": "회전교차로 입구에 거의 다 왔어요. 어떻게 할까요?",
  "Xe trong vòng xoay": "회전교차로 안의 차",
  "Giảm tốc, nhường ô tô đang chạy trong vòng xoay (tới từ bên trái) rồi mới nhập vào.":
    "속도를 줄이고 회전교차로 안을 달리는 승용차(왼쪽에서 옴)에 양보한 뒤 들어간다.",
  "Đúng! Ở vòng xoay, xe đang chạy trong vòng (tới từ bên trái em) được đi trước. Chờ ô tô qua rồi nhập vào.":
    "정답! 회전교차로에서는 안을 달리는 차(내 왼쪽에서 옴)가 먼저예요. 승용차가 지나간 뒤 들어가세요.",
  "Cứ vào luôn – xe mình nhỏ, ô tô sẽ tự tránh.": "그냥 들어간다 – 내 차는 작으니 승용차가 알아서 피할 거야.",
  "Ô tô đang chạy vòng không kịp thấy và tránh em ở góc nhập – em lao thẳng vào hông xe.":
    "회전교차로 안의 승용차는 입구에서 나를 제때 보고 피하지 못해요 – 차 옆구리에 그대로 부딪혔어요.",
  "Tăng tốc thật nhanh để vào trước ô tô.": "승용차보다 먼저 들어가려고 속도를 확 올린다.",
  "Tranh đường không kịp: ô tô đã tới chỗ nhập, em lao vào đầu xe. Ở vòng xoay, xe tới từ bên trái đi trước.":
    "길을 다퉈도 늦었어요: 승용차가 이미 입구에 와 있어 차 앞부분에 부딪혔어요. 회전교차로에서는 왼쪽에서 오는 차가 먼저예요.",
  "Vào vòng xoay: quan sát bên trái, giảm tốc, nhường xe đang chạy trong vòng xoay rồi mới nhập vào.":
    "회전교차로에 들어갈 때: 왼쪽을 보고, 속도를 줄이고, 안을 달리는 차에 양보한 뒤 들어가세요.",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "회전 통행 표지가 있는 교차로에서는 왼쪽에서 오는 차에 길을 양보해야 한다.",
  "Khi đến gần đường giao nhau phải quan sát, giảm tốc độ (Điều 22). Bật xi nhan khi đổi hướng.":
    "교차로에 다가가면 잘 살피고 속도를 줄여야 한다(제22조). 방향을 바꿀 때는 방향지시등을 켠다.",
  "Xe tải ôm cua – em ở đâu?": "트럭이 커브를 돈다 – 나는 어디에?",
  "Em đang chạy vòng ngoài của vòng xoay để rẽ sang phía Tây. Bên trái em là một xe tải, xe tải sắp ra lối phía Bắc.":
    "회전교차로 바깥쪽을 달려 서쪽으로 나가려고 해요. 내 왼쪽에 트럭이 있는데 곧 북쪽 출구로 나가려 해요.",
  "Xe tải bật xi nhan phải để ra lối phía Bắc. Em làm gì?": "트럭이 북쪽 출구로 나가려고 오른쪽 방향지시등을 켰어요. 어떻게 할까요?",
  "Xe tải sắp ra": "곧 나가는 트럭",
  "Giảm tốc, lùi lại phía sau đuôi xe tải, chờ xe tải ra khỏi vòng xoay.": "속도를 줄이고 트럭 꼬리 뒤로 물러나 트럭이 회전교차로를 나갈 때까지 기다린다.",
  "Đúng! Đi sau đuôi xe tải, em ở nơi tài xế thấy qua gương và không bị thân xe quét khi xe ôm cua ra.":
    "정답! 트럭 꼬리 뒤에 있으면 운전자가 거울로 볼 수 있고, 커브를 돌아 나갈 때 차체에 쓸리지 않아요.",
  "Cứ chạy song song bên hông xe tải.": "그냥 트럭 옆에서 나란히 달린다.",
  "Em ở ngay vùng mù bên phải xe tải. Xe tải ôm cua sang phải để ra lối – thân xe quét vào em.":
    "나는 트럭 오른쪽 사각지대에 있어요. 트럭이 오른쪽으로 돌아 나가며 차체가 나를 쓸고 지나가요.",
  "Tăng tốc vượt lên trước đầu xe tải.": "속도를 올려 트럭 앞으로 나간다.",
  "Em lọt vào ngay trước mũi xe tải đúng lúc xe rẽ ra – tài xế không thấy em sát dưới đầu xe.":
    "트럭이 돌아 나가는 순간 트럭 코앞으로 끼어들었어요 – 운전자는 운전석 바로 아래에 있는 나를 못 봐요.",
  "Trong vòng xoay, không chạy song song hay vượt xe lớn: lùi lại sau đuôi, chờ xe lớn ra khỏi vòng xoay trước.":
    "회전교차로 안에서는 대형차와 나란히 달리거나 앞지르지 마세요: 뒤로 물러나 대형차가 먼저 나가게 하세요.",
  "Kỹ năng phòng tránh điểm mù xe lớn (khuyến cáo của CSGT): không chạy song song lâu bên hông xe tải, không chen lên trước đầu xe khi xe chuyển hướng.":
    "대형차 사각지대를 피하는 기술(교통경찰 권고): 트럭 옆에서 오래 나란히 달리지 말고, 방향을 바꿀 때 차 앞으로 끼어들지 마세요.",
  "Xe làn trong bất ngờ cắt ra": "안쪽 차로의 차가 갑자기 끼어듦",
  "Em chạy vòng ngoài, đi tiếp sang phía Tây. Một ô tô ở làn trong, phía trước bên trái em, muốn ra lối phía Bắc.":
    "회전교차로 바깥쪽을 달려 계속 서쪽으로 가요. 안쪽 차로, 내 왼쪽 앞에 있는 승용차가 북쪽 출구로 나가려 해요.",
  "Ô tô bên trái bật xi nhan phải muộn và bắt đầu cắt sang làn của em. Em làm gì?":
    "왼쪽 승용차가 늦게 오른쪽 방향지시등을 켜고 내 차로로 끼어들기 시작해요. 어떻게 할까요?",
  "Ô tô làn trong": "안쪽 차로 승용차",
  "Giảm tốc, nhường cho ô tô cắt ra trước – dù mình đang đi đúng làn.": "속도를 줄이고 승용차가 먼저 나가게 한다 – 내가 바른 차로에 있더라도.",
  "Đúng! Ô tô sai khi cắt ngang muộn, nhưng nhường để tránh va chạm mới là an toàn. Quan sát xi nhan và hướng đầu xe bên trái.":
    "정답! 늦게 가로지르는 차가 잘못했지만, 양보해서 충돌을 피하는 게 안전이에요. 왼쪽 차의 방향지시등과 차 앞 방향을 살피세요.",
  "Giữ nguyên tốc độ – mình đúng làn, ô tô phải chờ.": "속도 유지 – 나는 바른 차로야, 승용차가 기다려야 해.",
  "Đúng làn nhưng vẫn va chạm: ô tô đã cắt ngang trước mặt em. Đúng luật chưa đủ – phải nhường để tránh tai nạn.":
    "바른 차로였지만 그래도 부딪혔어요: 승용차가 내 앞을 가로질렀어요. 법을 지키는 것만으로는 부족해요 – 양보해야 사고를 피해요.",
  "Bóp còi cảnh báo, chỉ nhả ga một chút rồi đi tiếp.": "경적으로 경고하고 가속을 조금만 늦춘 뒤 계속 간다.",
  "Nhả ga chút không đủ – ô tô vẫn cắt ngang trước mặt em. Còi không làm xe đang đổi hướng dừng lại kịp.":
    "가속을 조금 늦추는 것으로는 부족해요 – 승용차가 여전히 내 앞을 가로질러요. 경적으로는 방향을 바꾸는 차를 제때 멈추게 할 수 없어요.",
  "Trong vòng xoay luôn để ý xe bên trái: xe bật xi nhan phải, đầu xe hướng ra ngoài là sắp cắt ra – nhường trước.":
    "회전교차로에서는 늘 왼쪽 차를 살피세요: 오른쪽 방향지시등을 켜고 차 앞이 바깥을 향한 차는 곧 끼어들어요 – 먼저 양보하세요.",
  "Chuyển làn chỉ sang một làn liền kề, phải có tín hiệu báo trước và quan sát bảo đảm khoảng cách an toàn – ô tô cắt ngang muộn là sai.":
    "차로 변경은 바로 옆 차로로만, 미리 신호하고 살펴 안전거리를 확보해야 한다 – 늦게 가로지르는 승용차가 잘못이다.",
  "Kỹ năng: muốn ra khỏi vòng xoay, bật xi nhan phải và chuyển dần ra làn ngoài cùng từ trước lối ra (khuyến cáo, không phải câu chữ của luật).":
    "기술: 회전교차로를 나가려면 출구 전에 오른쪽 방향지시등을 켜고 맨 바깥 차로로 차츰 옮기세요(권고이며 법 조문이 아님).",
  "Xe máy đi tắt ngược chiều": "지름길로 역주행하는 오토바이",
  "Em đi từ phía Nam vào vòng xoay. Em đã nhìn bên trái – không có xe. Nhưng có một xe máy đi tắt ngược chiều sát mép vòng xoay.":
    "남쪽에서 회전교차로로 들어가요. 왼쪽을 봤는데 차가 없어요. 그런데 오토바이 한 대가 회전교차로 가장자리에 붙어 지름길로 역주행하고 있어요.",
  "Xe máy đi ngược chiều đang lao về phía em. Em làm gì?": "역주행하는 오토바이가 나를 향해 달려와요. 어떻게 할까요?",
  "Đi ngược chiều": "역주행",
  "Giảm tốc ngay, nép sát bên phải, nhường xe máy kia đi qua rồi mới nhập vào.": "바로 속도를 줄이고 오른쪽에 붙어 그 오토바이를 보낸 뒤 들어간다.",
  "Đúng! Người kia sai, nhưng giảm tốc và nhường giúp em tránh va chạm. Vào vòng xoay phải nhìn cả hai phía.":
    "정답! 상대가 잘못했지만 속도를 줄이고 양보해서 충돌을 피했어요. 회전교차로에 들어갈 때는 양쪽을 보세요.",
  "Cứ vào vòng xoay – em đã nhìn bên trái rồi.": "그냥 회전교차로에 들어간다 – 왼쪽은 이미 봤어.",
  "Em chỉ nhìn một phía. Xe máy đi ngược chiều tới từ phía em không ngờ – va chạm trực diện.":
    "한쪽만 봤어요. 역주행 오토바이가 예상 못 한 쪽에서 와서 정면충돌했어요.",
  "Bóp còi thật to rồi cứ đi tiếp.": "경적을 크게 울리고 계속 간다.",
  "Còi không đủ – người đi ngược chiều chạy nhanh và không kịp tránh. Em vẫn phải giảm tốc và nhường.":
    "경적으로는 부족해요 – 역주행하는 사람은 빨리 달려서 제때 피하지 못해요. 그래도 속도를 줄이고 양보해야 해요.",
  "Vào vòng xoay nhìn bên trái là chưa đủ: quan sát cả bên phải và sát mép đảo – có người đi tắt ngược chiều.":
    "회전교차로에 들어갈 때 왼쪽만 보는 건 부족해요: 오른쪽과 가운데 섬 가장자리도 보세요 – 지름길로 역주행하는 사람이 있을 수 있어요.",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình, đi đúng làn đường – đi ngược chiều vòng xoay là sai.":
    "도로 이용자는 자기 진행 방향의 오른쪽, 바른 차로로 다녀야 한다 – 회전교차로를 역주행하는 것은 잘못이다.",
  "Kỹ năng lái xe phòng thủ: không chỉ trông vào việc người khác đi đúng luật.": "방어 운전 기술: 다른 사람이 법을 지킬 거라고만 믿지 마세요.",
  "Xe buýt tấp vào trạm ngay lối ra": "출구 바로 옆 정류장으로 들어오는 버스",
  "Em vừa ra khỏi vòng xoay ở lối phía Bắc. Phía trước bên trái là xe buýt, ngay đầu đường có trạm dừng xe buýt.":
    "북쪽 출구로 회전교차로를 막 나왔어요. 왼쪽 앞에 버스가 있고, 길 초입에 버스 정류장이 있어요.",
  "Xe buýt bật xi nhan phải, bắt đầu ép vào lề phải để vào trạm. Em làm gì?":
    "버스가 오른쪽 방향지시등을 켜고 정류장에 들어가려고 오른쪽 길가로 붙기 시작해요. 어떻게 할까요?",
  "Xe buýt vào trạm": "정류장으로 들어오는 버스",
  "Giảm tốc, dừng lại phía sau, để xe buýt vào trạm trước.": "속도를 줄이고 뒤에 멈춰 버스가 먼저 정류장에 들어가게 한다.",
  "Đúng! Thấy xe buýt bật xi nhan phải từ xa là chuẩn bị nhường. Xe buýt dừng đón khách xong, em quan sát phía sau rồi mới vượt lên bên trái.":
    "정답! 멀리서 버스가 오른쪽 방향지시등을 켜면 양보할 준비를 하세요. 버스가 서서 손님을 태우면 뒤를 살핀 뒤 왼쪽으로 앞지르세요.",
  "Tăng tốc lách lên bên phải, giữa xe buýt và lề đường.": "속도를 올려 오른쪽, 버스와 길가 사이로 빠져나간다.",
  "Xe buýt đang ép vào lề – khe hở bên phải khép lại, em bị kẹp giữa xe buýt và vỉa hè.":
    "버스가 길가로 붙고 있어요 – 오른쪽 틈이 닫혀 버스와 인도 사이에 끼었어요.",
  "Giữ nguyên tốc độ, xe buýt sẽ chờ em qua.": "속도 유지, 버스가 내가 지나갈 때까지 기다릴 거야.",
  "Xe buýt lớn chuyển hướng chậm và có điểm mù bên phải – tài xế không thấy em sát bên hông.":
    "큰 버스는 천천히 방향을 바꾸고 오른쪽에 사각지대가 있어요 – 운전자는 바로 옆에 있는 나를 못 봐요.",
  "Thấy xe buýt bật xi nhan phải ở gần trạm: giảm tốc, nhường xe buýt vào trạm – đừng lách bên phải.":
    "정류장 근처에서 버스가 오른쪽 방향지시등을 켜면: 속도를 줄이고 버스가 들어가게 하세요 – 오른쪽으로 빠져나가지 마세요.",
  "Ở điểm dừng xe có khách đang lên, xuống, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại.":
    "손님이 타고 내리는 정류장에서는 운전자가 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Kỹ năng phòng tránh điểm mù bên phải của xe lớn.": "대형차 오른쪽 사각지대를 피하는 기술.",
  "Xe phía trước phanh gấp giữa vòng xoay": "회전교차로 한가운데서 앞차가 급정거",
  "Em đang chạy trong vòng xoay, ngay phía trước là một xe máy. Người lái có vẻ không quen đường, cứ nhìn biển chỉ dẫn.":
    "회전교차로 안을 달리고 있는데 바로 앞에 오토바이가 있어요. 운전자가 길을 잘 모르는지 자꾸 안내 표지판을 봐요.",
  "Xe máy phía trước bất ngờ phanh gấp để nhìn biển. Em làm gì?": "앞 오토바이가 표지판을 보려고 갑자기 급정거했어요. 어떻게 할까요?",
  "Phanh gấp": "급정거",
  "Phanh đều cả hai phanh, giữ thẳng hàng phía sau xe trước.": "두 브레이크를 고르게 잡고 앞차 뒤에서 일직선을 유지한다.",
  "Đúng! Nhờ giữ khoảng cách từ trước, em phanh kịp. Trong vòng xoay đừng bám sát đuôi xe trước.":
    "정답! 미리 거리를 둬서 제때 멈췄어요. 회전교차로에서는 앞차에 바짝 붙지 마세요.",
  "Cứ đi, đợi gần sát mới phanh.": "계속 가다가 아주 가까워지면 브레이크를 잡는다.",
  "Phanh muộn thì quãng phanh không đủ – em đâm vào đuôi xe trước.": "브레이크를 늦게 잡으면 제동 거리가 부족해요 – 앞차 꼬리에 부딪혔어요.",
  "Không phanh, lách sang trái vượt lên.": "브레이크를 잡지 않고 왼쪽으로 비켜 앞지른다.",
  "Em sượt qua sát xe trước trong gang tấc – nếu bên trái có xe khác là va chạm. Lách vượt trong vòng xoay rất nguy hiểm.":
    "앞차를 아슬아슬하게 스쳐 지나갔어요 – 왼쪽에 다른 차가 있었다면 부딪혔을 거예요. 회전교차로에서 비켜 앞지르는 건 매우 위험해요.",
  "Trong vòng xoay giữ khoảng cách với xe trước, sẵn sàng phanh – người không quen đường hay phanh bất ngờ.":
    "회전교차로에서는 앞차와 거리를 두고 브레이크 잡을 준비를 하세요 – 길을 모르는 사람은 자주 급정거해요.",
  "Nơi đường bộ giao nhau, đường vòng… người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "도로가 만나는 곳, 굽은 길 등에서 운전자는 잘 살피고 속도를 줄이거나 멈춰 안전을 확보해야 한다.",
  "Kỹ năng: giữ khoảng cách đủ để phanh kịp, phanh đều cả hai phanh.": "기술: 제때 멈출 수 있는 거리를 두고, 두 브레이크를 고르게 잡으세요.",
  "Đèn chuyển vàng": "신호가 노란불로 바뀜",
  "Em đi thẳng tới ngã tư có đèn tín hiệu. Đèn đang xanh, rồi bất ngờ chuyển sang VÀNG khi em còn cách vạch dừng khoảng 20 m.":
    "신호등이 있는 교차로로 직진하고 있어요. 초록불이었는데, 정지선까지 약 20 m 남았을 때 갑자기 노란불로 바뀌었어요.",
  "Đèn vừa chuyển vàng, em còn cách vạch dừng một đoạn. Em làm gì?": "방금 노란불로 바뀌었고 정지선까지 아직 거리가 있어요. 어떻게 할까요?",
  "Xe đề-pa sớm": "먼저 출발하는 차",
  "Giảm tốc, dừng lại trước vạch dừng.": "속도를 줄이고 정지선 앞에 멈춘다.",
  "Đúng! Đèn vàng là phải dừng trước vạch (trừ khi đã đi tới vạch). Em dừng an toàn, ô tô hướng ngang đề-pa sớm cũng không chạm em.":
    "정답! 노란불에는 선 앞에 멈춰야 해요(이미 선에 닿았으면 예외). 안전하게 멈춰서 옆 방향에서 먼저 출발한 승용차와도 부딪히지 않았어요.",
  "Giữ nguyên tốc độ đi tiếp – đèn vàng vẫn còn đi được.": "속도를 유지하며 계속 간다 – 노란불이면 아직 갈 수 있어.",
  "Em vào giữa ngã tư khi đèn đã đỏ – ô tô hướng ngang đề-pa sớm lao ra, đâm vào hông em.":
    "교차로 한가운데 들어갔을 때 이미 빨간불이었어요 – 옆 방향에서 먼저 출발한 승용차가 튀어나와 내 옆에 부딪혔어요.",
  "Tăng ga đi nhanh hơn để qua kịp trước khi đèn đỏ.": "빨간불 전에 지나가려고 속도를 올린다.",
  "Em lao qua ngã tư sát đầu ô tô vừa đề-pa – suýt va chạm. Hai người cùng vội là tai nạn.":
    "막 출발한 승용차 바로 앞으로 교차로를 달려 지나갔어요 – 충돌할 뻔했어요. 둘 다 서두르면 사고가 나요.",
  "Tới gần ngã tư: giảm tốc độ; đèn vàng thì chuẩn bị dừng trước vạch. Xe chờ đèn: không đề-pa sớm khi chưa xanh hẳn.":
    "교차로에 다가가면: 속도를 줄이고, 노란불이면 선 앞에 멈출 준비를 하세요. 신호를 기다리는 차는 완전히 초록불이 되기 전에 출발하지 마세요.",
  "Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng (đang đi trên vạch hoặc đã qua vạch thì được đi tiếp).":
    "노란불 신호에는 정지선 앞에 멈춰야 한다(선 위에 있거나 이미 넘었으면 계속 가도 된다).",
  "Tín hiệu đèn màu đỏ là cấm đi – xe hướng ngang đề-pa khi đèn còn đỏ là vi phạm.":
    "빨간불 신호는 진행 금지다 – 옆 방향 차가 아직 빨간불인데 출발하면 위반이다.",
  "Luôn giảm tốc khi tới gần giao lộ để kịp dừng khi đèn vàng bật.": "교차로에 다가갈 때는 항상 속도를 줄여 노란불이 켜지면 제때 멈출 수 있게 하세요.",
  "Đèn đỏ – rẽ phải luôn?": "빨간불 – 그냥 우회전?",
  "Em cần rẽ phải ở ngã tư. Đèn hướng em đang ĐỎ, ở đây không có biển phụ hay đèn phụ cho phép rẽ phải. Hướng ngang đang đèn xanh, xe đi thẳng rất nhanh.":
    "교차로에서 우회전해야 해요. 내 방향은 빨간불이고, 여기에는 우회전을 허용하는 보조 표지나 보조 신호가 없어요. 옆 방향은 초록불이라 직진 차들이 아주 빨리 달려요.",
  "Đèn đỏ, em muốn rẽ phải. Em làm gì?": "빨간불인데 우회전하고 싶어요. 어떻게 할까요?",
  "Xe đi thẳng đèn xanh": "초록불에 직진하는 차",
  "Dừng trước vạch, chờ đèn xanh rồi mới rẽ.": "선 앞에 멈추고 초록불을 기다렸다가 돈다.",
  "Đúng! Không có biển phụ, đèn phụ cho phép thì đèn đỏ là cấm đi – kể cả rẽ phải. Em chờ, xe hướng ngang đi qua an toàn.":
    "정답! 우회전을 허용하는 보조 표지나 보조 신호가 없으면 빨간불은 진행 금지예요 – 우회전도 마찬가지예요. 기다려서 옆 방향 차가 안전하게 지나갔어요.",
  "Rẽ phải luôn – rẽ phải thì không cần chờ đèn.": "그냥 우회전 – 우회전은 신호를 기다릴 필요 없어.",
  "Em rẽ ra đúng lúc xe đi thẳng (đèn xanh) lao tới – đâm vào hông em ngay chỗ nhập làn.":
    "돌아 나가는 순간 (초록불에) 직진하는 차가 달려와 차로에 합류하는 곳에서 내 옆에 부딪혔어요.",
  "Rẽ chậm chậm, vừa đi vừa quan sát.": "천천히 돌면서 살핀다.",
  "Xe đi thẳng phải lạng tránh, sượt ngay sát em. Đèn đỏ thì dừng, không phải đi chậm.":
    "직진하던 차가 피해야 했고 내 바로 옆을 스쳐 지나갔어요. 빨간불에는 멈춰야지 천천히 가는 게 아니에요.",
  "Đèn đỏ là cấm đi, kể cả rẽ phải – trừ khi có biển phụ / đèn phụ cho phép, và khi đó vẫn phải nhường xe đi thẳng.":
    "빨간불은 진행 금지이며 우회전도 마찬가지예요 – 보조 표지·보조 신호가 허용하는 경우만 예외이고, 그때도 직진 차에 양보해야 해요.",
  "Tín hiệu đèn màu đỏ là cấm đi.": "빨간불 신호는 진행 금지다.",
  "Chỉ rẽ phải khi đèn đỏ nếu có biển phụ / đèn phụ cho phép, đồng thời giảm tốc và nhường dòng xe đi thẳng (khuyến cáo của tài liệu).":
    "보조 표지·보조 신호가 허용할 때만 빨간불에 우회전하고, 그때도 속도를 줄이고 직진 차량에 양보하세요(자료의 권고).",
  "Nắp hố ga trồi lên": "튀어나온 맨홀 뚜껑",
  "Sau cơn mưa đêm qua, đường trục còn đọng nước. Giữa làn xe máy phía trước có một nắp hố ga trồi cao, xung quanh là vũng nước.":
    "어젯밤 비로 큰길에 아직 물이 고여 있어요. 앞쪽 오토바이 차로 한가운데에 높이 튀어나온 맨홀 뚜껑이 있고 주위는 물웅덩이예요.",
  "Phía trước có nắp hố ga trồi lên ngay trên đường em đi. Em làm gì?": "앞쪽 내가 가는 길에 맨홀 뚜껑이 튀어나와 있어요. 어떻게 할까요?",
  "Nắp hố ga trồi": "튀어나온 맨홀",
  "Giảm ga từ từ từ xa, nhìn gương, xi nhan rồi nhích hẳn sang trái tránh xa hố ga.":
    "멀리서부터 천천히 가속을 줄이고, 거울을 보고, 방향지시등을 켜고, 왼쪽으로 확실히 옮겨 맨홀에서 멀어진다.",
  "Đúng! Thấy từ xa thì giảm ga từ từ, quan sát rồi tránh sớm – không phải phanh gấp hay đánh lái gấp trên mặt đường ướt.":
    "정답! 멀리서 보이면 천천히 가속을 줄이고, 살펴서 일찍 피하세요 – 젖은 길에서 급브레이크나 급한 핸들 조작은 하지 마세요.",
  "Giữ tốc độ đi thẳng qua – nắp hố ga thấp thôi mà.": "속도를 유지하며 그냥 지나간다 – 맨홀 뚜껑은 낮잖아.",
  "Bánh trước cán lên mép nắp hố ga trồi giữa vũng nước – xe xóc mạnh, trượt bánh, mất lái.":
    "앞바퀴가 물웅덩이 속 튀어나온 뚜껑 가장자리를 밟아 차가 크게 덜컹이고, 바퀴가 미끄러져 조종을 잃었어요.",
  "Đi tới sát mới phanh gấp và đánh lái tránh.": "아주 가까이 가서 급브레이크를 잡고 핸들을 꺾어 피한다.",
  "Phanh gấp, đánh lái gấp trên vũng nước, nắp kim loại trơn – xe loạng choạng, sượt sát hố ga trong gang tấc.":
    "물웅덩이와 미끄러운 금속 뚜껑 위에서 급브레이크와 급한 핸들 조작 – 차가 휘청이며 맨홀을 아슬아슬하게 스쳤어요.",
  "Thấy nắp hố ga, rãnh nước, vệt cát dầu: giảm ga từ từ từ xa, giữ chặt tay lái, tránh sớm – không phanh gấp, nghiêng xe đột ngột trên đó.":
    "맨홀 뚜껑, 배수로, 모래·기름 자국을 보면: 멀리서 천천히 가속을 줄이고, 핸들을 꽉 잡고, 일찍 피하세요 – 그 위에서 급브레이크를 잡거나 차를 갑자기 기울이지 마세요.",
  "Phải giữ tốc độ phù hợp điều kiện của đường, thời tiết để bảo đảm an toàn.": "도로와 날씨 상태에 맞는 속도를 유지해 안전을 확보해야 한다.",
  "Tránh phanh gấp hoặc nghiêng xe đột ngột trên vạch sơn kẻ đường và nắp hố ga kim loại (khuyến cáo của tài liệu).":
    "노면 표시 페인트와 금속 맨홀 뚜껑 위에서 급브레이크나 갑자기 차를 기울이는 것을 피하세요(자료의 권고).",
  "Nhóm bạn dàn hàng ngang": "나란히 달리는 친구 무리",
  "Phía trước có ba bạn đi xe đạp điện dàn hàng ba, vừa đi vừa nói chuyện, chiếm hết làn xe máy và lấn sang làn ô tô.":
    "앞에서 친구 세 명이 전기자전거를 타고 세 줄로 나란히 이야기하며 가는데, 오토바이 차로를 다 차지하고 승용차 차로까지 넘었어요.",
  "Nhóm bạn đi chậm, che hết làn. Em làm gì?": "친구들이 천천히 가며 차로 전체를 막고 있어요. 어떻게 할까요?",
  "Bạn lạng trái không xi nhan": "방향지시등 없이 왼쪽으로 휘청하는 친구",
  "Giảm tốc, giữ khoảng cách phía sau; chỉ vượt bên trái khi thật đủ khoảng trống.":
    "속도를 줄이고 뒤에서 거리를 두며, 공간이 정말 충분할 때만 왼쪽으로 앞지른다.",
  "Đúng! Nhóm đi dàn hàng thường đổi hướng bất ngờ. Em giữ khoảng cách nên bạn lạng trái cũng không chạm em.":
    "정답! 나란히 달리는 무리는 자주 갑자기 방향을 바꿔요. 거리를 둬서 친구가 왼쪽으로 휘청해도 부딪히지 않았어요.",
  "Tăng ga vượt ngay bên trái nhóm bạn.": "속도를 올려 바로 무리 왼쪽으로 앞지른다.",
  "Đúng lúc em vượt, bạn ngoài cùng lạng sang trái không xi nhan – hai xe móc vào nhau.":
    "앞지르는 순간 맨 바깥 친구가 방향지시등 없이 왼쪽으로 휘청해 두 차가 엉켰어요.",
  "Bấm còi liên tục rồi lách sát qua bên trái nhóm.": "경적을 계속 울리고 무리 왼쪽에 바짝 붙어 빠져나간다.",
  "Bạn giật mình lạng trái, em lướt qua sát rạt – suýt va chạm. Còi chỉ nên bấm nhẹ từ xa.":
    "친구가 깜짝 놀라 왼쪽으로 휘청했고 바로 옆을 스쳐 지나갔어요 – 충돌할 뻔했어요. 경적은 멀리서 가볍게만 울리세요.",
  "Đi xe đạp điện: đi hàng một, không dàn hàng ngang. Gặp nhóm dàn hàng: giữ khoảng cách, bấm còi nhẹ từ xa, chỉ vượt khi đủ trống.":
    "전기자전거를 탈 때: 한 줄로 가고 나란히 달리지 마세요. 나란히 달리는 무리를 만나면: 거리를 두고, 멀리서 경적을 가볍게 울리고, 공간이 충분할 때만 앞지르세요.",
  "Người điều khiển xe thô sơ (gồm xe đạp điện) chỉ được cho xe đi hàng một.": "비동력 차량(전기자전거 포함) 운전자는 한 줄로만 다녀야 한다.",
  "Không được đi xe dàn hàng ngang (áp dụng cho xe đạp, xe đạp điện theo Điều 31 khoản 2).":
    "나란히 달리면 안 된다(제31조 제2항에 따라 자전거, 전기자전거에 적용).",
  "Bấm còi cảnh báo nhẹ từ xa và chỉ vượt về bên trái khi đủ khoảng trống (khuyến cáo của tài liệu).":
    "멀리서 경적을 가볍게 울려 알리고, 공간이 충분할 때만 왼쪽으로 앞지르세요(자료의 권고).",
  "Xe tải lớn vượt sát bên": "대형 트럭이 바짝 붙어 추월",
  "Trên đường trục rộng, phía trước em có một xe máy đi chậm. Phía sau, ở làn ô tô bên trái, một xe tải lớn đang chạy rất nhanh tới.":
    "넓은 큰길에서 내 앞에 느린 오토바이가 있어요. 뒤쪽 왼쪽 승용차 차로에서 대형 트럭이 아주 빠르게 다가오고 있어요.",
  "Xe phía trước đi chậm, em muốn vượt. Em làm gì?": "앞차가 느려서 앞지르고 싶어요. 어떻게 할까요?",
  "Xe tải chạy nhanh": "빠르게 달리는 트럭",
  "Giảm tốc đi sau xe chậm, giữ đúng làn sát bên phải, cầm chắc tay lái.": "속도를 줄여 느린 차 뒤를 따르고, 오른쪽 차로를 지키며, 핸들을 꽉 잡는다.",
  "Đúng! Em giữ làn bên phải, cách xa xe tải hơn 1,5 m – luồng gió của xe tải không làm em loạng choạng.":
    "정답! 오른쪽 차로를 지키며 트럭과 1.5 m 넘게 떨어져 있어서 트럭 바람에 휘청이지 않았어요.",
  "Lấn sang làn ô tô để vượt xe chậm cho nhanh.": "빨리 앞지르려고 승용차 차로로 넘어간다.",
  "Em vừa lấn sang làn ô tô thì xe tải ập tới từ phía sau – tài xế không kịp tránh.":
    "승용차 차로로 넘어가자마자 트럭이 뒤에서 덮쳐 왔어요 – 운전자가 제때 피하지 못했어요.",
  "Đi sát vạch chia làn để lách qua xe chậm.": "차로 구분선에 바짝 붙어 느린 차 옆으로 빠져나간다.",
  "Xe tải lướt qua chỉ cách em vài gang tay – luồng gió đẩy rồi hút làm tay lái em chao đảo.":
    "트럭이 겨우 몇 뼘 떨어진 곳을 휙 지나갔어요 – 바람이 밀었다 당겨서 핸들이 흔들렸어요.",
  "Đi đúng làn bên phải; khi xe lớn chạy nhanh bên cạnh: giữ khoảng cách ngang rộng, cầm chắc tay lái, không lấn làn.":
    "오른쪽 차로로 가세요. 대형차가 옆을 빠르게 지나갈 때는: 옆 간격을 넓게 두고, 핸들을 꽉 잡고, 차로를 벗어나지 마세요.",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ (gồm xe đạp điện) phải đi trên làn đường bên phải trong cùng.":
    "차로 구분선이 있는 한 방향 도로에서 비동력 차량(전기자전거 포함)은 맨 오른쪽 차로로 다녀야 한다.",
  "Giữ khoảng cách ngang tối thiểu khoảng 1,5 m với xe lớn và cầm chắc tay lái (khuyến cáo của tài liệu).":
    "대형차와 옆 간격을 최소 약 1.5 m 두고 핸들을 꽉 잡으세요(자료의 권고).",
  "Ngược nắng sáng sớm": "이른 아침 역광",
  "6 giờ 40 sáng, em đi về phía mặt trời đang lên – nắng chiếu thẳng vào mắt, rất khó nhìn màu đèn và đèn phanh xe phía trước.":
    "아침 6시 40분, 떠오르는 해를 향해 달리고 있어요 – 햇빛이 눈에 바로 들어와 신호등 색과 앞차 브레이크등이 정말 안 보여요.",
  "Sắp tới ngã tư, nắng chói không nhìn rõ đèn. Em làm gì?": "교차로에 다가가는데 눈이 부셔 신호등이 잘 안 보여요. 어떻게 할까요?",
  "Xe phía trước phanh": "브레이크 잡는 앞차",
  "Giảm tốc từ xa, giãn khoảng cách với xe trước, quan sát nhịp xe xung quanh.": "멀리서부터 속도를 줄이고, 앞차와 거리를 넓히고, 주변 차들의 흐름을 살핀다.",
  "Đúng! Không nhìn rõ thì đi chậm, để khoảng cách rộng. Xe trước phanh vì đèn vàng, em vẫn dừng kịp.":
    "정답! 잘 안 보이면 천천히 가고 거리를 넓게 두세요. 앞차가 노란불에 브레이크를 잡았지만 제때 멈췄어요.",
  "Giữ tốc độ, nheo mắt cố nhìn màu đèn.": "속도를 유지하며 눈을 가늘게 뜨고 신호등 색을 보려고 한다.",
  "Em không thấy đèn phanh của xe trước trong nắng chói – húc thẳng vào đuôi xe đang dừng.":
    "눈부신 햇빛 때문에 앞차 브레이크등을 못 봐서 서 있던 차 꼬리에 그대로 부딪혔어요.",
  "Bám theo xe phía trước – xe trước đi thì mình đi, dừng thì mình dừng.": "앞차를 따라간다 – 앞차가 가면 가고, 서면 선다.",
  "Xe trước phanh gấp, em phanh theo muộn – dừng lại chỉ cách đuôi xe một gang tay.":
    "앞차가 급정거했고 나는 늦게 브레이크를 잡아 앞차 꼬리에서 한 뼘 거리에서 멈췄어요.",
  "Ngược nắng, sương mù: giảm tốc từ xa, giãn khoảng cách, quan sát nhịp xe xung quanh giao lộ – không đoán màu đèn.":
    "역광이나 안개 속에서는: 멀리서부터 속도를 줄이고, 거리를 넓히고, 교차로 주변 차량 흐름을 살피세요 – 신호등 색을 짐작하지 마세요.",
  "Phải giữ tốc độ phù hợp điều kiện thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.":
    "날씨와 기타 영향 요인에 맞는 속도를 유지해 안전을 확보해야 한다.",
  "Dùng kính, tấm che chống chói; chủ động giảm tốc từ xa (khuyến cáo của tài liệu).":
    "눈부심 방지 안경이나 차양을 쓰고, 멀리서부터 스스로 속도를 줄이세요(자료의 권고).",
  "Từ đường nhánh ra đường chính": "샛길에서 큰길로",
  "Em đi trên đường nhánh, sắp ra đường chính để RẼ TRÁI. Hai góc ngã ba có nhà che khuất, đầu đường nhánh có biển báo. Trên đường chính có xe chạy cả hai chiều.":
    "샛길을 달리다 곧 큰길로 나가 좌회전하려고 해요. 삼거리 양쪽 모퉁이에 집이 있어 시야를 가리고, 샛길 끝에 표지판이 있어요. 큰길에는 양방향으로 차가 다녀요.",
  "Sắp tới đầu đường nhánh, em làm gì để rẽ trái an toàn?": "샛길 끝에 거의 다 왔어요. 안전하게 좌회전하려면 어떻게 할까요?",
  "Giảm tốc, dừng hẳn trước vạch dừng, nhìn trái, nhìn phải – chờ cả hai xe trên đường chính qua hết rồi mới rẽ.":
    "속도를 줄이고 정지선 앞에 완전히 멈춘 뒤 왼쪽, 오른쪽을 보고 – 큰길의 두 차가 다 지나간 뒤에 돈다.",
  "Đúng! Em ở đường nhánh nên phải nhường xe trên đường chính từ BẤT KỲ hướng nào tới. Dừng ở vạch, nhìn cả hai phía (nhà ở góc che khuất), chờ xe máy bên trái và ô tô bên phải qua hết rồi mới rẽ.":
    "정답! 샛길에 있으니 큰길에서 어느 방향에서 오는 차든 양보해야 해요. 선에서 멈추고 양쪽을 보고(모퉁이 집이 시야를 가림), 왼쪽 오토바이와 오른쪽 승용차가 다 지나간 뒤 도세요.",
  "Dừng lại nhìn bên trái, xe máy vừa qua là rẽ luôn.": "멈춰서 왼쪽을 보고, 오토바이가 지나가자마자 돈다.",
  "Em mới nhìn một phía! Rẽ trái là phải cắt qua cả hai chiều đường chính – ô tô bên phải đang tới, đâm vào em. Ra đường chính phải nhìn trái, nhìn phải, nhìn lại bên trái lần nữa.":
    "한쪽만 봤어요! 좌회전은 큰길 양방향을 모두 가로질러야 해요 – 오른쪽에서 오던 승용차와 부딪혔어요. 큰길로 나갈 때는 왼쪽, 오른쪽, 다시 왼쪽을 보세요.",
  "Không cần dừng, chỉ đi chậm lại rồi rẽ – xe trên đường chính thấy em sẽ nhường.": "멈출 필요 없이 천천히 가다가 돈다 – 큰길의 차가 나를 보고 양보할 거야.",
  "Xe trên đường chính KHÔNG phải nhường em – em đi từ đường nhánh ra mới là người phải nhường. Nhà ở góc che khuất, em không thấy xe máy bên trái đang tới nhanh: hai xe đâm nhau giữa đường.":
    "큰길의 차는 나에게 양보할 필요가 없어요 – 샛길에서 나오는 내가 양보해야 해요. 모퉁이 집에 가려 왼쪽에서 빠르게 오는 오토바이를 못 봐서 길 한가운데서 부딪혔어요.",
  "Từ đường nhánh ra đường chính: dừng ở vạch, nhìn hai phía, nhường xe trên đường chính từ bất kỳ hướng nào tới rồi mới đi.":
    "샛길에서 큰길로 나갈 때: 선에서 멈추고, 양쪽을 보고, 큰길에서 어느 방향에서 오는 차든 양보한 뒤 가세요.",
  "Xe đi từ đường nhánh phải nhường xe đi trên đường chính từ bất kỳ hướng nào tới.":
    "샛길에서 나오는 차는 큰길에서 어느 방향에서 오는 차든 길을 양보해야 한다.",
  'Biển ở đầu đường nhánh – R.122 "Dừng lại" hoặc W.208 "Giao nhau với đường ưu tiên" (QCVN 41:2024) – đều báo em đang ở đường không ưu tiên. Góc khuất: nhích chậm tới vạch, nhìn trái – phải – trái.':
    "샛길 끝 표지판 – R.122 ‘정지’ 또는 W.208 ‘우선도로와의 교차’(QCVN 41:2024) – 모두 내가 우선이 아닌 도로에 있다는 뜻이에요. 가려진 모퉁이: 선까지 천천히 다가가 왼쪽 – 오른쪽 – 왼쪽을 보세요.",
  "Xe cứu thương hú còi phía sau": "뒤에서 사이렌을 울리는 구급차",
  "Em đi ở làn xe máy trên đường chính. Phía trước là một xe máy chở hàng cồng kềnh đi rất chậm. Phía sau, tiếng còi hú: XE CỨU THƯƠNG đang lao tới ở làn bên trái, đèn đỏ nhấp nháy. Sau lưng em còn một xe máy khác.":
    "큰길 오토바이 차로를 달리고 있어요. 앞에는 부피 큰 짐을 실은 오토바이가 아주 천천히 가요. 뒤에서 사이렌 소리: 구급차가 빨간 불을 번쩍이며 왼쪽 차로로 달려와요. 내 뒤에도 오토바이가 한 대 더 있어요.",
  "Xe cứu thương đang tới gần phía sau. Em làm gì?": "구급차가 뒤에서 가까워지고 있어요. 어떻게 할까요?",
  "Tiếng còi hú phía sau": "뒤에서 들리는 사이렌",
  "Xe cứu thương làm nhiệm vụ": "출동 중인 구급차",
  "Bật xi nhan phải, giảm tốc dần, đi sát lề phải phía sau xe chở hàng – để xe cứu thương vượt qua.":
    "오른쪽 방향지시등을 켜고 천천히 속도를 줄이며 짐 실은 오토바이 뒤에서 오른쪽 길가에 붙는다 – 구급차가 지나가게 한다.",
  "Đúng! Có tín hiệu xe ưu tiên thì phải giảm tốc độ, đi sát lề đường bên phải (hoặc dừng lại) để nhường đường. Giảm tốc DẦN DẦN để xe máy phía sau kịp giảm theo.":
    "정답! 우선 차량의 신호가 있으면 속도를 줄이고 오른쪽 길가에 붙어(또는 멈춰) 길을 양보해야 해요. 뒤 오토바이도 따라 줄일 수 있게 천천히 줄이세요.",
  "Tăng ga lách sang làn bên trái, vượt xe chở hàng cho nhanh trước khi xe cứu thương tới.":
    "구급차가 오기 전에 속도를 올려 왼쪽 차로로 비켜 짐 실은 오토바이를 빨리 앞지른다.",
  "Không được vượt xe khi gặp xe ưu tiên! Em lách sang đúng làn xe cứu thương đang lao tới với tốc độ rất cao – xe cứu thương không kịp tránh, đâm vào em.":
    "우선 차량을 만나면 앞지르면 안 돼요! 구급차가 아주 빠르게 달려오는 차로로 비켜 들어가 구급차가 피하지 못하고 부딪혔어요.",
  "Phanh gấp, dừng khựng lại ngay giữa làn để nhường.": "급브레이크를 잡아 차로 한가운데서 딱 멈춰 양보한다.",
  "Dừng lại nhường xe ưu tiên là đúng, nhưng phanh khựng đột ngột mà không nhìn gương: xe máy sau lưng em không kịp phanh, suýt tông vào đuôi xe em. Giảm tốc dần, bật xi nhan phải, nép vào lề.":
    "우선 차량에 양보하려고 멈추는 건 맞지만, 거울을 안 보고 갑자기 딱 멈추면: 뒤 오토바이가 제때 멈추지 못해 내 꼬리를 받을 뻔했어요. 천천히 속도를 줄이고, 오른쪽 방향지시등을 켜고, 길가로 붙으세요.",
  "Nghe còi, thấy đèn xe ưu tiên: giảm tốc dần, đi sát lề phải hoặc dừng lại nhường đường; không vượt, không lách sang làn của xe ưu tiên.":
    "사이렌을 듣거나 우선 차량의 불빛을 보면: 천천히 속도를 줄이고, 오른쪽 길가에 붙거나 멈춰 길을 양보하세요. 앞지르지 말고, 우선 차량의 차로로 비켜 들어가지 마세요.",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở.":
    "우선 차량의 신호가 있으면: 속도를 줄이고, 오른쪽 길가에 붙거나 멈춰 길을 양보하며, 방해해서는 안 된다.",
  "Không được vượt xe khi gặp xe ưu tiên.": "우선 차량을 만나면 앞지르면 안 된다.",
  "Trước khi giảm tốc mạnh, liếc gương xem phía sau; giảm tốc từ từ để xe sau kịp xử lý.":
    "속도를 크게 줄이기 전에 거울로 뒤를 힐끗 보세요. 뒤차가 대응할 수 있게 천천히 줄이세요.",
  "Đèn xanh – xe chữa cháy lao tới": "초록불 – 소방차가 달려옴",
  "Em đi thẳng qua ngã tư, đèn hướng em đang XANH. Bên trái, một xe chữa cháy hú còi, đèn đỏ nhấp nháy, đang lao tới ngã tư dù đèn bên đó đỏ. Ô tô cùng chiều bên cạnh em đã giảm tốc.":
    "교차로를 직진하고 있고 내 방향은 초록불이에요. 왼쪽에서 소방차가 사이렌을 울리고 빨간 불을 번쩍이며, 그쪽은 빨간불인데도 교차로로 달려와요. 옆에서 같은 방향으로 가던 승용차는 속도를 줄였어요.",
  "Đèn đang xanh, xe chữa cháy đang lao tới từ bên trái. Em làm gì?": "초록불인데 소방차가 왼쪽에서 달려오고 있어요. 어떻게 할까요?",
  "Tiếng còi hú từ bên trái": "왼쪽에서 들리는 사이렌",
  "Xe chữa cháy làm nhiệm vụ": "출동 중인 소방차",
  "Giảm tốc, dừng trước vạch dừng, nhường xe chữa cháy đi qua rồi mới đi tiếp – dù đèn đang xanh.":
    "속도를 줄이고 정지선 앞에 멈춰 소방차를 보낸 뒤 계속 간다 – 초록불이라도.",
  "Đúng! Xe chữa cháy đang làm nhiệm vụ được đi không phụ thuộc vào tín hiệu đèn. Có tín hiệu xe ưu tiên thì mọi người phải giảm tốc độ hoặc dừng lại nhường đường – đèn xanh cũng vậy.":
    "정답! 출동 중인 소방차는 신호와 관계없이 갈 수 있어요. 우선 차량의 신호가 있으면 모두 속도를 줄이거나 멈춰 길을 양보해야 해요 – 초록불이어도.",
  "Đèn xanh là quyền của em – cứ giữ tốc độ đi tiếp.": "초록불은 내 권리야 – 속도를 유지하며 계속 간다.",
  "Đèn xanh không có nghĩa là xe ưu tiên phải nhường em. Xe chữa cháy rất nặng, không kịp dừng – đâm vào em giữa ngã tư.":
    "초록불이라고 우선 차량이 나에게 양보하는 건 아니에요. 소방차는 아주 무거워 제때 멈추지 못하고 교차로 한가운데서 부딪혔어요.",
  "Bấm còi, tăng ga để qua ngã tư trước xe chữa cháy.": "경적을 울리고 속도를 올려 소방차보다 먼저 교차로를 지나간다.",
  "Xe chữa cháy chạy rất nhanh và rất nặng, không thể dừng kịp – em tăng ga cũng không qua kịp, bị đâm ngay giữa ngã tư. Tranh đường với xe ưu tiên là cực kỳ nguy hiểm và cản trở xe đi làm nhiệm vụ.":
    "소방차는 아주 빠르고 무거워 제때 멈추지 못해요 – 속도를 올려도 못 지나가고 교차로 한가운데서 부딪혔어요. 우선 차량과 길을 다투는 건 정말 위험하고 출동을 방해해요.",
  "Xe ưu tiên (chữa cháy, cứu thương, công an…) đang làm nhiệm vụ được đi không phụ thuộc đèn: thấy còi, đèn ưu tiên là giảm tốc, dừng lại nhường – kể cả khi đèn xanh.":
    "출동 중인 우선 차량(소방차, 구급차, 경찰차…)은 신호와 관계없이 갈 수 있어요: 사이렌이나 우선 차량 불빛을 보면 속도를 줄이고 멈춰 양보하세요 – 초록불이어도.",
  "Xe ưu tiên được phép đi không phụ thuộc vào tín hiệu đèn giao thông.": "우선 차량은 신호등과 관계없이 갈 수 있다.",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề phải hoặc dừng lại để nhường đường.":
    "우선 차량의 신호가 있으면: 속도를 줄이고 오른쪽 길가에 붙거나 멈춰 길을 양보한다.",
  "Tới ngã tư, kể cả đèn xanh: nghe còi, nhìn hai bên trước khi vào giữa ngã tư.":
    "교차로에 오면 초록불이어도: 한가운데로 들어가기 전에 사이렌에 귀 기울이고 양쪽을 보세요.",
  "Vượt xe ở khúc cua khuất": "안 보이는 커브에서 앞지르기",
  "Em sắp vào một khúc cua gấp sang trái, phía trong cua có tường rào che khuất. Phía trước là xe máy chở hàng cồng kềnh đi chậm. Vạch tim đường màu vàng liền nét.":
    "왼쪽 급커브에 들어가려고 해요. 커브 안쪽에 담장이 있어 시야를 가려요. 앞에는 부피 큰 짐을 실은 느린 오토바이가 있어요. 중앙선은 노란 실선이에요.",
  "Xe chở hàng phía trước đi chậm quá. Em làm gì?": "앞의 짐 실은 오토바이가 너무 느려요. 어떻게 할까요?",
  "Xe chở hàng cồng kềnh": "부피 큰 짐을 실은 오토바이",
  "Không vượt. Giảm tốc, đi sau xe chở hàng, giữ khoảng cách đủ xa cho tới khi qua hết khúc cua.":
    "앞지르지 않는다. 속도를 줄이고 짐 실은 오토바이 뒤에서 충분한 거리를 두며 커브를 다 지날 때까지 간다.",
  "Đúng! Đường cong tầm nhìn bị hạn chế thì không được vượt; vạch vàng liền cũng cấm lấn làn. Em giữ khoảng cách nên khi xe chở hàng giảm tốc vào cua, em vẫn kịp giảm theo.":
    "정답! 시야가 제한된 커브에서는 앞지르면 안 되고, 노란 실선도 넘어가면 안 돼요. 거리를 둬서 짐 실은 오토바이가 커브에서 속도를 줄일 때 따라 줄일 수 있었어요.",
  "Tăng ga, lấn sang làn bên trái vượt xe chở hàng trước khi vào cua.": "속도를 올려 왼쪽 차로로 넘어가 커브 전에 짐 실은 오토바이를 앞지른다.",
  "Phía trong cua bị tường che, em không thể thấy xe ngược chiều. Đang ở làn trái thì ô tô vòng qua cua – đối đầu, không còn chỗ tránh.":
    "커브 안쪽이 벽에 가려 반대편 차를 볼 수 없어요. 왼쪽 차로에 있을 때 승용차가 커브를 돌아 나왔어요 – 정면으로 마주쳐 피할 곳이 없어요.",
  "Bám sát đuôi xe chở hàng, chờ có chỗ là vượt ngay.": "짐 실은 오토바이 바로 뒤에 붙어 있다가 틈이 생기면 바로 앞지른다.",
  "Xe chở hàng giảm tốc vào cua, hàng cồng kềnh chìa ra sau – em bám sát quá nên suýt đâm vào đống hàng. Đi sau xe chở hàng phải để khoảng cách xa hơn bình thường.":
    "짐 실은 오토바이가 커브에서 속도를 줄였고 부피 큰 짐이 뒤로 튀어나와 있어요 – 너무 바짝 따라가서 짐 더미에 부딪힐 뻔했어요. 짐 실은 차 뒤에서는 평소보다 거리를 더 두세요.",
  "Khúc cua khuất, vạch vàng liền: không vượt, giảm tốc, giữ khoảng cách với xe trước – nhất là xe chở hàng cồng kềnh.":
    "안 보이는 커브, 노란 실선: 앞지르지 말고, 속도를 줄이고, 앞차와 거리를 두세요 – 특히 부피 큰 짐을 실은 차와는.",
  "Không được vượt xe ở đường cong có tầm nhìn bị hạn chế.": "시야가 제한된 커브에서는 앞지르면 안 된다.",
  'Biển W.201a "Chỗ ngoặt nguy hiểm" (vòng bên trái) báo trước khúc cua: giảm tốc trước khi vào cua, đi đúng làn.':
    "W.201a ‘위험한 굽은 길’(왼쪽) 표지판이 앞의 커브를 미리 알려 줘요: 커브에 들어가기 전에 속도를 줄이고 자기 차로로 가세요.",
  "Xe tải ôm cua rộng": "커브를 크게 도는 트럭",
  "Em sắp vào khúc cua gấp sang trái. Qua bờ tường phía trong cua, em thấy nóc một xe tải lớn đang chạy khá nhanh từ phía bên kia tới. Sau lưng em có một xe máy.":
    "왼쪽 급커브에 들어가려고 해요. 커브 안쪽 담 너머로 대형 트럭 지붕이 반대편에서 꽤 빠르게 오는 게 보여요. 내 뒤에는 오토바이가 있어요.",
  "Sắp vào khúc cua, xe tải lớn ngược chiều đang tới. Em làm gì?": "커브에 들어가려는데 대형 트럭이 반대편에서 와요. 어떻게 할까요?",
  "Giảm tốc, đi sát mép đường bên phải, nhường xe tải qua khỏi khúc cua.": "속도를 줄이고 오른쪽 길가에 붙어 트럭이 커브를 지나가게 한다.",
  "Đúng! Hai xe ngược chiều tránh nhau thì giảm tốc độ và đi về bên phải. Em chậm lại, sát mép phải – xe tải qua khúc cua mà không chạm em.":
    "정답! 반대 방향 두 차가 비켜 지날 때는 속도를 줄이고 오른쪽으로 가요. 속도를 줄이고 오른쪽 길가에 붙어서 트럭이 나와 닿지 않고 커브를 지나갔어요.",
  "Đúng làn của em thì cứ đi giữa làn, giữ tốc độ – xe tải phải tránh em.": "내 차로니까 가운데로 속도를 유지하며 간다 – 트럭이 나를 피해야 해.",
  "Em đúng làn nhưng xe tải dài không thể ôm cua gọn – thân xe quét sang làn em. Giữ tốc độ giữa làn là đâm thẳng vào thân xe tải.":
    "내 차로에 있어도 긴 트럭은 커브를 작게 돌 수 없어 차체가 내 차로로 넘어와요. 차로 가운데서 속도를 유지하면 트럭 차체에 그대로 부딪혀요.",
  "Đi sát mép phải nhưng vẫn giữ tốc độ cho nhanh qua cua.": "오른쪽 길가에 붙되 커브를 빨리 지나려고 속도는 유지한다.",
  "Sát phải là đúng, nhưng không giảm tốc thì em gặp xe tải đúng chỗ thân xe lấn ra nhiều nhất – suýt quẹt vào thùng xe.":
    "오른쪽에 붙는 건 맞지만 속도를 줄이지 않으면 트럭 차체가 가장 많이 튀어나오는 곳에서 만나 짐칸을 긁을 뻔해요.",
  "Vào cua gặp xe lớn ngược chiều: giảm tốc, đi sát bên phải – xe dài luôn ôm cua rộng, chiếm cả làn của mình.":
    "커브에서 반대편 대형차를 만나면: 속도를 줄이고 오른쪽으로 붙으세요 – 긴 차는 항상 커브를 크게 돌아 내 차로까지 차지해요.",
  "Hai xe đi ngược chiều tránh nhau: giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.":
    "반대 방향 두 차가 비켜 지날 때: 속도를 줄이고 자기 진행 방향의 오른쪽으로 간다.",
  "Xe tải, xe khách dài khi vào cua thân xe quét rộng hơn nhiều so với bánh trước – đừng đi sát vạch tim đường ở khúc cua.":
    "긴 트럭과 버스가 커브를 돌 때 차체는 앞바퀴보다 훨씬 넓게 쓸고 지나가요 – 커브에서 중앙선 가까이 달리지 마세요.",
  "Đèn đỏ nháy ở đường ray": "철길 건널목 빨간불 깜빡임",
  "Em sắp qua đường ngang đường sắt (đường ray cắt chéo mặt đường). Đèn đỏ bắt đầu nháy, chuông kêu, thanh chắn sắp hạ xuống.":
    "철길 건널목(철로가 도로를 비스듬히 가로지름)을 건너려고 해요. 빨간불이 깜빡이기 시작하고, 종이 울리고, 차단기가 곧 내려와요.",
  "Đèn đỏ ở đường ngang đang nháy, chuông kêu. Em làm gì?": "건널목 빨간불이 깜빡이고 종이 울려요. 어떻게 할까요?",
  "Tàu hoả": "기차",
  "Giảm tốc, dừng lại bên phải đường, trước vạch dừng – chờ tàu qua hết, chắn mở mới đi.":
    "속도를 줄이고 정지선 앞 도로 오른쪽에 멈춘다 – 기차가 다 지나가고 차단기가 열린 뒤에 간다.",
  "Đúng! Đèn đỏ nháy, chuông kêu là phải dừng trước vạch. Tàu hoả rất nặng, không thể phanh kịp – em dừng nên an toàn tuyệt đối.":
    "정답! 빨간불이 깜빡이고 종이 울리면 선 앞에 멈춰야 해요. 기차는 아주 무거워 제때 멈출 수 없어요 – 멈춰서 완전히 안전했어요.",
  "Thanh chắn chưa hạ hết – cứ đi tiếp qua cho kịp.": "차단기가 아직 다 안 내려왔어 – 서둘러 계속 건넌다.",
  "Tàu tới nhanh hơn em tưởng – em đang ở giữa đường ray thì tàu ập tới.": "기차가 생각보다 빨리 왔어요 – 철로 한가운데 있을 때 기차가 덮쳐 왔어요.",
  "Tăng tốc thật nhanh vượt qua đường ray trước khi tàu tới.": "기차가 오기 전에 속도를 확 올려 철로를 건넌다.",
  "Em vượt qua đường ray chỉ trước đầu tàu một chút – chỉ cần chậm một nhịp hay bánh xe kẹt vào ray là không còn đường lùi.":
    "기차 바로 앞에서 겨우 철로를 건넜어요 – 한 박자만 늦거나 바퀴가 레일에 끼면 빠져나갈 길이 없어요.",
  "Đường ngang đường sắt: đèn đỏ nháy, chuông kêu, chắn đang hạ là DỪNG trước vạch. Qua ray cắt chéo: giảm tốc, mở góc lái gần vuông góc với thanh ray.":
    "철길 건널목: 빨간불이 깜빡이고, 종이 울리고, 차단기가 내려오면 선 앞에 멈추세요. 비스듬한 철로를 건널 때는: 속도를 줄이고 레일과 거의 직각이 되게 핸들을 돌리세요.",
  "Khi đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "빨간불이 깜빡이고 종이 울리며 도로 차단기가 움직이거나 닫혀 있으면 자기 도로 오른쪽, 정지선 앞에 멈춰야 한다.",
  "Nơi đường bộ giao nhau cùng mức với đường sắt phải quan sát, giảm tốc độ hoặc dừng lại.":
    "도로와 철도가 같은 높이로 만나는 곳에서는 잘 살피고 속도를 줄이거나 멈춰야 한다.",
  "Khi qua đường ray cắt chéo: giảm tốc, mở góc lái để bánh xe đi gần như vuông góc với thanh ray – tránh kẹt, trượt bánh (khuyến cáo của tài liệu).":
    "비스듬한 철로를 건널 때: 속도를 줄이고 바퀴가 레일과 거의 직각이 되게 하세요 – 끼거나 미끄러지지 않도록(자료의 권고).",
  "Cầu vượt cấm xe đạp điện": "전기자전거 금지 고가도로",
  "Phía trước là cầu vượt chỉ dành cho ô tô (có biển cấm xe đạp, xe đạp điện). Xe máy, xe đạp điện phải đi vào đường gom bên phải.":
    "앞은 승용차 전용 고가도로예요(자전거, 전기자전거 금지 표지판 있음). 오토바이와 전기자전거는 오른쪽 측도로 가야 해요.",
  "Sắp tới chân cầu vượt, đi cầu thì gần hơn. Em làm gì?": "고가도로 입구에 거의 다 왔어요. 다리로 가면 더 가까워요. 어떻게 할까요?",
  "Ô tô lên cầu": "고가도로에 오르는 승용차",
  "Chấp hành biển cấm, đi tiếp vào đường gom bên phải.": "금지 표지판을 지키고 오른쪽 측도로 계속 간다.",
  "Đúng! Biển cấm thì không đi vào. Đường gom an toàn, không phải tranh làn với ô tô chạy nhanh lên cầu.":
    "정답! 금지 표지판이 있으면 들어가지 않아요. 측도는 안전하고, 빠르게 고가도로를 오르는 승용차와 차로를 다투지 않아도 돼요.",
  "Chuyển sang làn trái để lên cầu cho gần.": "가까우니 왼쪽 차로로 옮겨 고가도로에 오른다.",
  "Làn lên cầu là làn ô tô tốc độ cao – ô tô phía sau ập tới, không kịp tránh em.":
    "고가도로로 오르는 차로는 승용차가 빠르게 달리는 차로예요 – 뒤에서 승용차가 덮쳐 와 나를 피하지 못해요.",
  "Lên cầu nhưng đi sát mép phải cầu cho an toàn.": "고가도로에 오르되 안전하게 다리 오른쪽 가장자리에 붙어 간다.",
  "Ô tô lao qua sát rạt bên trái em, phía phải là lan can – không còn chỗ tránh. Đi sát mép cũng không hết nguy hiểm.":
    "승용차가 내 왼쪽 바로 옆을 달려 지나가고 오른쪽은 난간이에요 – 피할 곳이 없어요. 가장자리에 붙어도 위험은 사라지지 않아요.",
  "Quan sát biển cấm, biển phân làn từ xa trước chân cầu vượt, hầm chui; xe đạp điện, xe máy đi vào đường gom theo chỉ dẫn.":
    "고가도로, 지하차도 앞에서 금지 표지판과 차로 표지판을 멀리서부터 살피세요. 전기자전거와 오토바이는 안내에 따라 측도로 가세요.",
  "Biển báo cấm để biểu thị các điều cấm.": "금지 표지는 금지 사항을 나타낸다.",
  "Người tham gia giao thông phải đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ.":
    "도로 이용자는 정해진 차로와 도로 부분으로 다니고 도로 표지와 신호를 지켜야 한다.",
  "Quan sát biển phân làn, biển cấm trước chân công trình khoảng 50 m để kịp chuyển vào đường gom (khuyến cáo của tài liệu). Mã hiệu biển trong cảnh là minh hoạ.":
    "구조물 약 50 m 앞에서 차로 표지판과 금지 표지판을 살펴 제때 측도로 들어가세요(자료의 권고). 장면 속 표지 번호는 예시예요.",
  "Sắp trễ giờ – có nên len lỏi?": "지각할 것 같아요 – 차 사이로 끼어들까?",
  "6 giờ 55, trước cổng trường xe đang nhích từng chút. Em sợ trễ giờ vào lớp. Phía trước có một khe hẹp giữa hai xe máy.":
    "6시 55분, 교문 앞 차들이 조금씩 움직여요. 수업에 늦을까 봐 걱정돼요. 앞에 오토바이 두 대 사이에 좁은 틈이 있어요.",
  "Dòng xe phía trước đang chậm lại, có một khe hẹp giữa hai xe. Em làm gì?": "앞 차량 흐름이 느려지고 두 차 사이에 좁은 틈이 있어요. 어떻게 할까요?",
  "Xe bên cạnh nhích sang": "옆 차가 비켜 옴",
  "Bình tĩnh, giảm tốc, đi theo hàng sau xe phía trước.": "침착하게 속도를 줄이고 앞차 뒤에 줄지어 간다.",
  "Đúng! Trễ vài giây không sao, va quẹt ngã xe mới là trễ thật. Em đi theo hàng, giữ khoảng cách nên không chạm ai.":
    "정답! 몇 초 늦는 건 괜찮아요 – 긁히고 넘어지는 게 진짜 지각이에요. 줄지어 거리를 두고 가서 아무와도 닿지 않았어요.",
  "Tăng ga lách vào khe giữa hai xe để lên trước.": "속도를 올려 두 차 사이 틈으로 끼어들어 앞으로 나간다.",
  "Xe bên trái nhích sang đúng lúc em lách vào – móc tay lái, hai xe ngã.": "끼어드는 순간 왼쪽 차가 비켜 와서 핸들이 엉켜 두 차 모두 넘어졌어요.",
  "Đi chậm hơn nhưng vẫn len vào khe giữa hai xe.": "더 천천히 가되 그래도 두 차 사이 틈으로 끼어든다.",
  "Khe hẹp khép lại trước mặt – em phải phanh gấp, tay lái sượt sát xe bạn.": "좁은 틈이 눈앞에서 닫혀 급브레이크를 잡았고 핸들이 친구 차를 스쳤어요.",
  "Sát giờ vào lớp vẫn đi theo hàng, giữ khoảng cách – lạng lách giữa dòng xe đông dễ va quẹt, ngã cả loạt.":
    "수업 시간이 다 돼도 줄지어 거리를 두세요 – 붐비는 차 사이로 요리조리 끼어들면 쉽게 긁히고 줄줄이 넘어져요.",
  "Luật nghiêm cấm điều khiển phương tiện lạng lách, đánh võng.": "법은 차량을 지그재그로 끼어들며 모는 것을 엄격히 금지한다.",
  "Đi sớm hơn vài phút để không phải vội; giữ bình tĩnh, di chuyển tuần tự theo hàng.":
    "몇 분 일찍 출발하면 서두르지 않아도 돼요. 침착하게 순서대로 줄지어 가세요.",
  "Rẽ trái vào cổng trường": "좌회전해서 교문으로",
  "Em đi từ phía Bắc tới, cổng trường ở bên kia đường (bên trái em). Chiều ngược lại có xe máy đang đi thẳng tới.":
    "북쪽에서 오고 있고 교문은 길 건너편(내 왼쪽)에 있어요. 반대편에서 오토바이가 직진해 오고 있어요.",
  "Em sắp rẽ trái vào cổng trường, cắt ngang chiều xe ngược lại. Em làm gì?":
    "좌회전해서 교문으로 들어가려는데 반대편 차량 흐름을 가로질러야 해요. 어떻게 할까요?",
  "Xe đi thẳng": "직진하는 차",
  "Giữ xi nhan trái, giảm tốc, dừng nhường xe đi thẳng qua hết rồi mới rẽ.": "왼쪽 방향지시등을 켠 채 속도를 줄이고 멈춰 직진 차를 다 보낸 뒤 돈다.",
  "Đúng! Rẽ trái cắt ngang chiều ngược lại thì nhường xe đi thẳng. Chờ vài giây, đường trống mới rẽ vào cổng.":
    "정답! 반대편 흐름을 가로질러 좌회전할 때는 직진 차에 양보해요. 몇 초 기다렸다가 길이 비면 교문으로 들어가세요.",
  "Rẽ luôn – xe kia thấy em bật xi nhan sẽ tự dừng.": "바로 돈다 – 상대가 방향지시등을 보고 알아서 멈출 거야.",
  "Xi nhan chỉ là báo hiệu, không phải quyền đi trước. Xe đi thẳng tới đúng lúc em cắt ngang – va chạm.":
    "방향지시등은 알리는 것일 뿐 먼저 갈 권리가 아니에요. 가로지르는 순간 직진 차가 와서 부딪혔어요.",
  "Tăng tốc rẽ thật nhanh cho kịp trước khi xe kia tới.": "상대 차가 오기 전에 속도를 올려 빨리 돈다.",
  "Em vừa kịp lướt qua đầu xe đi thẳng trong gang tấc – một chút chậm thôi là va chạm.":
    "직진 차 앞을 아슬아슬하게 스쳐 지나갔어요 – 조금만 늦었어도 부딪혔을 거예요.",
  "Rẽ trái vào cổng trường: bật xi nhan từ xa, giảm tốc, nhường xe đi thẳng chiều ngược lại, đường trống mới rẽ.":
    "좌회전해서 교문으로 들어갈 때: 일찍 방향지시등을 켜고, 속도를 줄이고, 반대편 직진 차에 양보하고, 길이 빌 때 도세요.",
  "Trước khi chuyển hướng phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; chỉ chuyển hướng khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác.":
    "방향을 바꾸기 전에 살피고, 속도를 줄이고, 방향 신호를 해야 한다. 안전하고 다른 사람과 차를 방해하지 않을 때만 방향을 바꾼다.",
  "Tài liệu khuyến cáo bật xi nhan từ cách cổng khoảng 30 m và đi theo phân luồng của bảo vệ, đội cờ đỏ (khuyến cáo).":
    "자료는 교문 약 30 m 앞부터 방향지시등을 켜고 보안관, 학생 안전 지도 대원의 안내에 따르라고 권해요(권고).",
  "Leo vỉa hè cho nhanh?": "빨리 가려고 인도로 올라갈까?",
  "Đường trước cổng trường kẹt cứng. Vài bạn cho xe leo lên vỉa hè chạy thẳng tới cổng. Trên vỉa hè có bạn học sinh đang đi bộ ngược lại.":
    "교문 앞 길이 꽉 막혔어요. 친구 몇 명이 차를 인도로 올려 교문까지 바로 달려가요. 인도에는 반대쪽으로 걸어오는 친구가 있어요.",
  "Dòng xe đứng yên, vỉa hè bên phải đang trống. Em làm gì?": "차들은 멈춰 있고 오른쪽 인도는 비어 있어요. 어떻게 할까요?",
  "Bạn đi bộ trên vỉa hè": "인도를 걷는 친구",
  "Dừng xếp hàng sau xe phía trước; tới cổng thì xuống xe, dắt bộ vào nhà xe.":
    "멈춰서 앞차 뒤에 줄을 서고, 교문에 오면 내려서 자전거를 끌고 주차장으로 들어간다.",
  "Đúng! Vỉa hè là của người đi bộ. Em xếp hàng, tới cổng xuống xe dắt bộ – không ai bị đâm.":
    "정답! 인도는 보행자의 것이에요. 줄을 서고 교문에서 내려 끌고 들어가서 아무도 다치지 않았어요.",
  "Leo lên vỉa hè chạy thẳng tới cổng cho nhanh.": "빨리 가려고 인도로 올라가 교문까지 바로 달린다.",
  "Trên vỉa hè người đi bộ không ngờ có xe lao tới – em đâm vào bạn đang đi bộ.": "인도를 걷는 사람은 차가 달려올 줄 몰라요 – 걷고 있던 친구와 부딪혔어요.",
  "Leo lên vỉa hè nhưng đi chậm, bấm còi xin đường.": "인도로 올라가되 천천히 가며 경적으로 길을 비켜 달라고 한다.",
  "Bạn đi bộ phải đứng khựng lại né xe em, hai người chỉ cách nhau một gang tay. Đi xe trên vỉa hè là sai, dù đi chậm.":
    "걷던 친구가 내 차를 피하려고 딱 멈춰야 했고 둘 사이는 한 뼘밖에 안 됐어요. 인도에서 차를 모는 건 천천히 가도 잘못이에요.",
  "Đường kẹt vẫn không đi xe lên vỉa hè. Tới cổng trường: xuống xe, dắt bộ vào nhà xe.":
    "길이 막혀도 인도로 차를 올리지 마세요. 교문에 오면: 내려서 자전거를 끌고 주차장으로 들어가세요.",
  "Người điều khiển xe đạp, xe đạp máy (gồm xe đạp điện) không được thực hiện các hành vi tại khoản 3 Điều 33.":
    "자전거, 동력 보조 자전거(전기자전거 포함) 운전자는 제33조 제3항에 나열된 행위를 해서는 안 된다.",
  "…trong đó có: đi xe vào phần đường dành cho người đi bộ và phương tiện khác.": "…그중에는: 보행자와 다른 차량을 위한 도로 부분으로 들어가는 것이 포함된다.",
  "Tới vạch giới hạn cổng trường: xuống xe, tắt máy, dắt bộ vào nhà xe theo quy định của trường.":
    "교문 제한선에 오면: 내려서 모터를 끄고 학교 규칙대로 끌고 주차장으로 들어가세요.",
  "Khu dân cư, hẻm nhỏ": "주택가, 좁은 골목",
  "Ngõ, hẻm, hàng quán ven đường": "골목, 샛길, 길가 가게",
  "Qua trường tiểu học": "초등학교 앞 지나기",
  "Cổng trường, vạch qua đường giờ cao điểm": "교문, 등하교 시간 횡단보도",
  "Vòng xoay": "회전교차로",
  "Bùng binh nhiều làn, xe tải, xe buýt": "다차로 회전교차로, 트럭, 버스",
  "Ngã tư có đèn": "신호등 있는 사거리",
  "Đại lộ, đèn tín hiệu, mặt đường xấu": "대로, 신호등, 나쁜 노면",
  "Ngã ba, khúc cua, xe ưu tiên": "삼거리, 커브, 우선 차량",
  "Biển báo, đường nhánh ra đường chính, khúc cua khuất, nhiều xe cùng lúc": "표지판, 샛길에서 큰길로, 안 보이는 커브, 한꺼번에 여러 차",
  "Cầu vượt, đường ray": "고가도로, 철길",
  "Dốc cầu, đường gom, đường sắt cắt ngang": "다리 경사로, 측도, 철길 건널목",
  "Cổng trường": "교문",
  "Giờ vào lớp, rẽ vào cổng, nhà xe": "등교 시간, 교문으로 돌기, 자전거 주차장",
  "Phụ lục B": "부록 B",
  "Phụ lục C": "부록 C",
  "Phụ lục D": "부록 D",
  "Phụ lục E": "부록 E",
  Em: "나",
  "An toàn": "안전",
  "Suýt va chạm": "충돌할 뻔",
  "Va chạm": "충돌",
  "Đã lưu vào tài khoản của em": "내 계정에 저장했어요",
  "<l>Đăng nhập</l> để lưu kết quả các tình huống em đã làm.": "<l>로그인</l>하면 내가 한 상황의 결과를 저장할 수 있어요.",
  "Tài khoản chưa được lưu kết quả – <l>xem cần làm gì</l>.": "계정에 아직 결과를 저장할 수 없어요 – <l>필요한 일 보기</l>.",
  "Đang tải tình huống…": "상황 불러오는 중…",
  "Tình huống {n}": "상황 {n}",
  "Xem tình huống": "상황 보기",
  "Quan sát kỹ…": "잘 살펴보세요…",
  "thân xe chỉ cách {m} m": "차체 사이가 겨우 {m} m",
  "Em chọn: {lua_chon}": "내 선택: {lua_chon}",
  "Đọc lời giải thích": "설명 읽어 주기",
  "Ghi nhớ: {bai_hoc}": "기억하세요: {bai_hoc}",
  "Xem lại": "다시 보기",
  "Chọn cách khác": "다른 방법 고르기",
  "Tình huống tiếp": "다음 상황",
  "Xem chuyện gì xảy ra…": "어떻게 되는지 보세요…",
  "Cảnh 3D tình huống: {ten}": "3D 상황 장면: {ten}",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bảng bên cạnh.": "기기에서 3D를 표시할 수 없어요 – 옆 패널에서 읽고 고를 수는 있어요.",
  "Thân xe chỉ cách {m} m": "차체 사이가 겨우 {m} m",
  "Đọc giải thích để biết vì sao": "설명을 읽고 이유를 알아보세요",
  "Về danh sách tình huống": "상황 목록으로",
  "Tình huống": "상황",
  "Nhìn từ trên cao": "위에서 보기",
  "Nhìn sau lưng xe em": "내 차 뒤에서 보기",
  "Trên cao": "위에서",
  "Sau lưng": "뒤에서",
  "Biến thể số {n}": "변형 {n}번",
  "Tình huống gốc": "원래 상황",
  "Cảnh khác: máy dựng lại tình huống này với xe, tốc độ, vị trí khác": "다른 장면: 컴퓨터가 이 상황을 다른 차, 속도, 위치로 다시 만들어요",
  "Cảnh khác": "다른 장면",
  "In mã QR tình huống này": "이 상황의 QR 코드 인쇄",
  "Biển báo trong cảnh": "장면 속 표지판",
  "Biển số {so}": "표지 {so}",
  "{nguon}, {phu_luc} (trang {trang}). Hình vẽ đơn giản hoá theo quy cách Điều 11, Bảng 1.":
    "{nguon}, {phu_luc}({trang}쪽). 그림은 제11조 표 1의 규격에 따라 단순화했어요.",
  "Căn cứ": "근거",
  "{dieu}, {khoan} Luật 36/2024/QH15: {y}": "법률 36/2024/QH15 {dieu} {khoan}: {y}",
  "Cảnh mô phỏng minh hoạ, tốc độ / khoảng cách là thông số trò chơi.": "장면은 설명용 시뮬레이션이며 속도·거리는 게임 설정값이에요.",
  "Tính minh bạch": "투명성",
  "Chọn tình huống": "상황 고르기",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bên cạnh.": "기기에서 3D를 표시할 수 없어요 – 옆에서 읽고 고를 수는 있어요.",
  "Mở toàn màn hình": "전체 화면으로 열기",
  "Học đường – Học từ đường": "학교 길 – 길에서 배우기",
  "Tình huống trên đường đến trường": "등굣길 상황",
  "Mỗi tình huống 3D dài khoảng một phút: xem – dừng đúng lúc nguy hiểm – chọn cách xử lý – thấy ngay hậu quả. Thầy cô in mã QR các tình huống hợp với khu vực quanh trường mình (có vòng xoay, ngã tư, cổng trường…) để học sinh quét ở lớp hoặc ở nhà.":
    "3D 상황은 각각 약 1분이에요: 보기 – 위험한 순간에 멈추기 – 대처 방법 고르기 – 결과 바로 보기. 선생님은 학교 주변(회전교차로, 사거리, 교문…)에 맞는 상황의 QR 코드를 인쇄해 학생들이 교실이나 집에서 스캔하게 할 수 있어요.",
  "Không dùng điện thoại khi đang đi trên đường": "길을 가는 중에는 휴대폰을 쓰지 마세요",
  "Quét mã và xem tình huống ở lớp, ở nhà hoặc khi đã dừng xe an toàn. Cầm điện thoại khi lái xe rất dễ gây tai nạn.":
    "코드 스캔과 상황 보기는 교실, 집, 또는 안전하게 멈춘 뒤에 하세요. 운전 중 휴대폰을 들면 사고 나기 쉬워요.",
  "Tình huống ngẫu nhiên": "무작위 상황",
  "Máy dựng lại một tình huống với xe, tốc độ, vị trí, màu sắc khác – hàng nghìn cảnh không trùng, cùng bài học. Mỗi cảnh đều được mô phỏng kiểm chứng: chọn đúng thì an toàn, chọn sai thì nguy hiểm.":
    "컴퓨터가 다른 차, 속도, 위치, 색으로 상황을 다시 만들어요 – 같은 교훈, 겹치지 않는 수천 가지 장면. 모든 장면은 시뮬레이션으로 확인했어요: 바르게 고르면 안전, 잘못 고르면 위험해요.",
  "Chơi cảnh ngẫu nhiên": "무작위 장면 하기",
  "Xe nào đi trước?": "누가 먼저 갈까?",
  "Ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên – máy sinh nút giao mới và giải theo Luật 36/2024 + QCVN 41:2024, có lời giải từng bước kèm căn cứ.":
    "표지판, 신호등, 우선 차량이 있는 삼거리, 사거리, 회전교차로 – 컴퓨터가 새 교차로를 만들고 법률 36/2024 + QCVN 41:2024에 따라 풀어, 근거와 함께 단계별 풀이를 보여 줘요.",
  "Luyện nhường đường": "양보 연습하기",
  "Em đã xử lý đúng {n}/{tong} tình huống. Làm lại những tình huống chưa có dấu ✓ nhé!":
    "{n}/{tong}개 상황을 바르게 처리했어요. ✓ 표시가 없는 상황을 다시 해 보세요!",
  "In mã QR cả chặng ({n})": "구간 전체 QR 코드 인쇄({n})",
  "Đã xử lý đúng": "바르게 처리함",
  "Chưa chọn đúng": "아직 정답 못 고름",
  "Vào tình huống": "상황 들어가기",
  "Mã QR": "QR 코드",
  "Sắp có": "곧 나와요",
  "Các chặng sắp có": "곧 나올 구간",
  "Mã QR: {ten}": "QR 코드: {ten}",
  "Quét ở lớp hoặc ở nhà – KHÔNG dùng điện thoại khi đang lái xe.": "교실이나 집에서 스캔하세요 – 운전 중에는 휴대폰을 쓰지 마세요.",
  "Chặng {ten}": "구간: {ten}",
  "Tất cả tình huống": "모든 상황",
  "In mã QR – {ten}": "QR 코드 인쇄 – {ten}",
  "In ({n} thẻ)": "인쇄({n}장)",
  "Dán ở lớp, bảng tin, nhà xe (chỗ học sinh đã dừng xe) – không dán ở nơi học sinh phải dừng giữa đường để quét.":
    "교실, 게시판, 자전거 주차장(학생이 이미 멈춘 곳)에 붙이세요 – 학생이 길 한가운데 멈춰야 스캔할 수 있는 곳에는 붙이지 마세요.",
  "XE MÁY, XE ĐẠP ĐIỆN → ĐƯỜNG GOM": "오토바이·전기자전거 → 측도",
  "TRƯỜNG TIỂU HỌC": "초등학교",
  "TRƯỜNG THPT": "고등학교",
};
export default dict;
