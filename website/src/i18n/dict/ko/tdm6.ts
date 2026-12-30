// Từ điển Thoát Điểm Mù – nhóm 6 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới.":
    "학생이 통학버스에서 내려 차 뒤쪽에서 길을 건넙니다. 통학버스가 다가오는 차의 시야를 가립니다.",
  "Xe đưa đón đang đỗ che người đi vòng sau đuôi xe khỏi xe đang tới, và che luôn xe đó khỏi người đi bộ. Bước thẳng xuống đường từ sau đuôi xe thì hai bên chỉ thấy nhau khi đã quá gần. Chờ xe đưa đón đi hoặc ra chỗ thông thoáng rồi quan sát thì cả hai thấy nhau từ xa.":
    "서 있는 통학버스가 차 뒤로 돌아가는 사람을 다가오는 차에게서 가리고, 그 사람에게서도 차를 가립니다. 차 뒤에서 곧장 도로로 나가면 서로 보았을 때 이미 너무 가깝습니다. 통학버스가 떠나기를 기다리거나 트인 곳으로 가서 살피면 멀리서부터 서로를 볼 수 있습니다.",
  "Đi vòng sau xe đưa đón rồi bước thẳng xuống đường.": "통학버스 뒤로 돌아가 곧장 도로로 나가기.",
  "Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "안전하게 기다리는 곳에 머무르세요. 버스 바로 뒤로 건너지 말고, 시야가 좋은 건너는 곳에서 잘 살핀 뒤 건너세요.",
  "Buổi sáng, xe buýt đưa đón dừng ở trạm bên này đường, cổng trường ở bên kia. Sắp tới giờ vào lớp, bạn xuống xe không ra vạch người đi bộ mà đi dọc hông xe ra sau đuôi rồi chạy vội sang cổng – thân xe buýt che: bạn không thấy ô tô ngược chiều đang tới, ô tô cũng không thấy bạn; hai bên chỉ thấy nhau khi bạn đã ló ra giữa đường.":
    "아침, 통학버스가 길 이쪽 정류장에 서고 학교 정문은 건너편에 있다. 수업이 곧 시작되는데, 나는 내려서 횡단보도로 가지 않고 버스 옆을 따라 뒤로 가서 정문 쪽으로 급히 뛴다. 버스가 가려 나는 맞은편에서 오는 자동차를 보지 못하고, 자동차도 나를 보지 못한다. 내가 도로 가운데로 나온 뒤에야 서로를 본다.",
  "Xuống xe buýt, bạn đi dọc vỉa hè tới vạch người đi bộ đối diện cổng trường và đứng chờ – xe buýt còn đỗ ở trạm thì che tầm nhìn về phía sau. Xe đi khỏi, bạn nhìn hai phía, chờ ô tô ngược chiều qua hẳn rồi giơ tay qua đường trên vạch, vào cổng trường.":
    "버스에서 내린 나는 인도를 따라 정문 맞은편 횡단보도까지 가서 기다린다. 버스가 정류장에 서 있는 동안에는 뒤쪽 시야가 가려진다. 버스가 떠나면 양쪽을 보고, 맞은편 자동차가 다 지나가기를 기다린 뒤, 손을 들고 횡단보도로 건너 정문으로 들어간다.",
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi vòng sau xe đưa đón rồi bước thẳng xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "학생이 통학버스에서 내려 차 뒤쪽에서 길을 건넙니다. 통학버스가 다가오는 차의 시야를 가립니다. 위험의 원인은 버스나 통학버스가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “통학버스 뒤로 돌아가 곧장 도로로 나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Học sinh đi bộ sau xe đưa đón; xe máy/ô tô đi qua đoạn đường.": "통학버스 뒤를 걷는 학생, 도로를 지나는 오토바이나 자동차.",
  "Đường sát trường có xe đưa đón dừng ven lề hoặc điểm đón cố định.": "학교 옆 도로에서 통학버스가 길가나 정해진 승하차 지점에 서 있습니다.",
  "Xe đưa đón học sinh; trẻ vừa xuống; xe lưu thông từ hướng sau đuôi xe.": "통학버스, 막 내린 아이, 버스 뒤쪽에서 오는 차량.",
  "Giả định: Cao ở khung giờ tan trường, có phụ huynh đứng cạnh xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하교 시간에 많고, 버스 옆에 학부모가 서 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.225, W.224, I.423 nếu có vị trí sang đường; biển điểm dừng đón trả theo thực tế.":
    "어울릴 수 있는 표지: W.225, W.224, 건너는 곳이 있으면 I.423. 승하차 지점 표지는 실제에 따릅니다.",
  "Trẻ bước vòng ra phía đuôi xe, khác BM012 đi trước mũi xe buýt; không sang đường sát sau xe vì xe khác không nhìn thấy. Phương án an toàn đề xuất: Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "아이가 차 뒤로 돌아갑니다. 버스 앞으로 지나가는 BM012와 다릅니다. 다른 차가 볼 수 없으니 버스 바로 뒤로 건너지 마세요. 제안하는 안전한 방법: 안전하게 기다리는 곳에 머무르세요. 버스 바로 뒤로 건너지 말고, 시야가 좋은 건너는 곳에서 잘 살핀 뒤 건너세요.",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt.":
    "오토바이가 승객을 태우고 내리는 버스를 앞지릅니다. 보행자가 버스의 앞이나 뒤 끝에서 갑자기 나타납니다.",
  "Xe buýt đang đón trả khách che những người có thể bước ra từ đầu hoặc đuôi xe. Người vượt nhanh không thấy họ, và họ cũng không thấy xe máy sau thân xe buýt. Giảm tốc và cách xa thân xe buýt giúp có đủ quãng để dừng khi có người xuất hiện.":
    "승객을 태우고 내리는 버스는 앞이나 뒤에서 나올 수 있는 사람들을 가립니다. 빠르게 앞지르는 사람은 그들을 볼 수 없고, 그들도 버스 뒤의 오토바이를 볼 수 없습니다. 속도를 줄이고 버스 차체에서 떨어지면 사람이 나타났을 때 멈출 거리가 충분합니다.",
  "Xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường.": "승객이 건널 것을 대비하지 않고 서 있는 버스를 빠르게 앞지르기.",
  "Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "속도를 줄이고 버스와 거리를 두며, 버스 양 끝의 승객을 살피고, 길이 안전할 때만 계속 가세요.",
  "Xe buýt xi nhan phải vào bến, dừng trả khách. Bạn xi nhan sang làn ô tô vượt lên nhưng giữ ≈ 40 km/h và đi sát hông xe buýt – hành khách vừa xuống đi vòng ra trước đầu xe để sang đường, hai bên chỉ thấy nhau khi còn vài mét.":
    "버스가 오른쪽 방향지시등을 켜고 정류장에 들어가 승객을 내려 준다. 나는 신호를 켜고 자동차 차로로 옮겨 앞지르지만 ≈ 40 km/h를 유지하며 버스 옆에 바짝 붙는다. 막 내린 승객이 버스 앞으로 돌아 건너고, 몇 미터만 남았을 때 서로를 본다.",
  "Thấy xe buýt dừng có khách lên xuống, bạn giảm còn ≈ 16 km/h, vượt cách hông xe buýt ≈ 1 m và nhìn cả hai đầu xe; hành khách bước ra trước đầu xe, bạn còn đủ xa để phanh chậm lại, nhường khách qua hết nửa đường rồi mới đi tiếp.":
    "버스가 서서 승객이 타고 내리는 것을 보고, 나는 ≈ 16 km/h로 줄여 버스와 ≈ 1 m 떨어져 지나가며 양 끝을 살핀다. 승객이 버스 앞으로 나와도 아직 브레이크를 잡을 거리가 있어, 도로 절반을 다 건널 때까지 양보한 뒤 계속 간다.",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 승객을 태우고 내리는 버스를 앞지릅니다. 보행자가 버스의 앞이나 뒤 끝에서 갑자기 나타납니다. 위험의 원인은 버스나 통학버스가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “승객이 건널 것을 대비하지 않고 서 있는 버스를 빠르게 앞지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/ô tô vượt xe buýt dừng trạm; hành khách đi bộ.": "정류장에 선 버스를 앞지르는 오토바이나 자동차, 걷는 승객.",
  "Đường phố có trạm xe buýt bên phải và ít nhất một làn còn lưu thông.": "오른쪽에 버스 정류장이 있고 적어도 한 차로는 통행할 수 있는 거리.",
  "Xe buýt đang mở cửa; người đi bộ từ đầu hoặc đuôi xe; xe máy muốn vượt.": "문이 열린 버스, 앞이나 뒤에서 나오는 보행자, 앞지르려는 오토바이.",
  "Giả định: Giờ hành khách lên xuống đông; lưu lượng xe chạy qua trạm trung bình. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 타고 내리는 승객이 많은 시간. 정류장을 지나는 교통량은 보통. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch khu vực trạm nếu có; W.224 tại lối qua đường.":
    "어울릴 수 있는 표지: 버스 정류장 표지, 있다면 정류장 구역 표시. 건너는 곳에는 W.224.",
  "Dù xe buýt không di chuyển, hành khách có thể xuất hiện bất chợt trước xe; giảm tốc và chỉ vượt khi nhìn rõ khoảng trống. Phương án an toàn đề xuất: Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "버스가 움직이지 않아도 승객이 갑자기 앞에 나타날 수 있습니다. 속도를 줄이고 공간이 분명히 보일 때만 앞지르세요. 제안하는 안전한 방법: 속도를 줄이고 버스와 거리를 두며, 버스 양 끝의 승객을 살피고, 길이 안전할 때만 계속 가세요.",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện.":
    "버스가 차로로 들어가려 할 때 오토바이가 버스 왼쪽 바로 옆으로 들어갑니다. 큰 차의 운전자는 알아차리기 어렵습니다.",
  "Khi xe buýt chuẩn bị rời trạm, hông trái xe là chỗ tài xế khó thấy, và xe máy chạy sát ở đó không hiện rõ trong gương. Nhập làn ngay là đưa xe buýt vào đúng chỗ xe máy. Tài xế nhìn gương, bật xi nhan và nhường xe trong làn; người đi xe máy thì không chạy sát hông xe buýt.":
    "버스가 정류장을 떠나려 할 때 왼쪽 옆은 운전자가 보기 어려운 곳이고, 바짝 붙어 달리는 오토바이는 거울에 잘 나타나지 않습니다. 바로 차로로 들어가면 버스는 오토바이가 있는 자리로 갑니다. 운전자는 거울을 보고 방향지시등을 켜고 차로의 차에 양보하며, 오토바이 운전자는 버스 옆에 바짝 붙어 달리지 않습니다.",
  "Xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông.": "버스가 옆에 바짝 붙은 오토바이를 확인하지 않고 정류장을 떠나기.",
  "Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "버스 운전자는 거울과 사각지대를 살피고, 차로에 들어가기 전에 신호를 켜고, 차로를 달리는 차에 양보하세요. 오토바이는 버스 옆에 바짝 붙어 달리지 마세요.",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Xong, tài xế bật xi nhan trái rồi một giây sau đã lăn bánh nhập làn, không nhìn gương và vùng hông trái – xe máy đang vượt sát hông bị đầu xe buýt xoay ra kẹp vào.":
    "버스가 오른쪽 방향지시등을 켜고 정류장에 붙어 승객을 내려 준다. 그다음 운전자는 왼쪽 방향지시등을 켜고 1초 뒤 이미 차로로 움직인다. 거울도 왼쪽 사각지대도 보지 않았다. 바짝 붙어 앞지르던 오토바이가 바깥으로 돌아 나오는 버스 앞부분에 끼인다.",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Rời bến: tài xế xi nhan trái sớm, nhìn gương trái thấy xe máy đang tới nên chờ; xe máy thấy xi nhan thì giảm tốc, đi cách hông xe buýt ≈ 1 m. Xe máy qua hẳn đầu xe, xe buýt mới rời bến, giữ xi nhan trái tới khi nhập hẳn làn ô tô.":
    "버스가 오른쪽 방향지시등을 켜고 정류장에 붙어 승객을 내려 준다. 떠날 때 운전자는 왼쪽 방향지시등을 일찍 켜고, 왼쪽 거울로 오토바이가 오는 것을 보고 기다린다. 오토바이는 신호를 보고 속도를 줄여 버스와 ≈ 1 m 떨어져 간다. 오토바이가 버스 앞을 완전히 지나간 뒤에야 버스가 출발하고, 자동차 차로에 다 들어갈 때까지 왼쪽 신호를 켜 둔다.",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "버스가 차로로 들어가려 할 때 오토바이가 버스 왼쪽 바로 옆으로 들어갑니다. 큰 차의 운전자는 알아차리기 어렵습니다. 위험의 원인은 버스나 통학버스가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “버스가 옆에 바짝 붙은 오토바이를 확인하지 않고 정류장을 떠나기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy đi kề bên trái xe buýt đang rời trạm.": "정류장을 떠나는 버스 왼쪽에 나란히 달리는 오토바이.",
  "Làn phố có trạm buýt, xe buýt chuyển từ sát lề nhập làn chính.": "버스 정류장이 있는 거리의 차로에서 버스가 길가에서 본 차로로 들어갑니다.",
  "Xe buýt chuẩn bị ra trạm; xe máy trong vùng hông trái; các xe trên đường.": "정류장을 떠나려는 버스, 왼쪽 사각지대의 오토바이, 도로의 다른 차들.",
  "Giả định: Trung bình đến cao ngay khung giờ xe buýt rời bến. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 버스가 정류장을 떠나는 시간에 보통에서 많은 편. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt và vạch phân làn nếu có; không cần cảnh báo riêng.":
    "어울릴 수 있는 표지: 버스 정류장 표지, 있다면 차로 표시. 별도의 주의는 필요 없습니다.",
  "Vùng mù hông trái khi xe buýt nhập làn; nhận biết xi nhan xe buýt và không cố vượt ở đúng thời điểm xe lớn đang chuyển làn. Phương án an toàn đề xuất: Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "버스가 차로로 들어갈 때의 왼쪽 사각지대. 버스의 방향지시등을 알아차리고, 큰 차가 차로를 옮기는 순간에 무리하게 앞지르지 마세요. 제안하는 안전한 방법: 버스 운전자는 거울과 사각지대를 살피고, 차로에 들어가기 전에 신호를 켜고, 차로를 달리는 차에 양보하세요. 오토바이는 버스 옆에 바짝 붙어 달리지 마세요.",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống.":
    "버스가 길가에 서 있습니다. 오토바이가 오른쪽 좁은 틈으로 지나가려는 바로 그때 승객이 내립니다.",
  "Xe buýt dừng sát lề che hành khách đang bước xuống ở cửa bên phải. Người chen vào khe giữa xe buýt và vỉa hè không thấy cửa đang mở, còn khách xuống xe cũng không thấy xe máy tới. Dừng phía sau và nhường khách lên xuống xong thì không ai gặp nhau ở khe hẹp đó.":
    "길가에 선 버스가 오른쪽 문으로 내리는 승객을 가립니다. 버스와 인도 사이 틈으로 끼어드는 사람은 문이 열리는 것을 볼 수 없고, 내리는 승객도 오토바이가 오는 것을 볼 수 없습니다. 뒤에 멈춰 다 타고 내릴 때까지 양보하면 그 좁은 틈에서 만날 일이 없습니다.",
  "Chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống.": "문이 열리고 승객이 내릴 때 오토바이로 버스 오른쪽에 끼어들기.",
  "Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.":
    "멈춰서 승객이 타고 내리게 양보하세요. 버스와 인도 사이 길가 틈으로 들어가지 마세요.",
  "Xe buýt xi nhan phải vào bến nhưng cách lề hơn 1 m; bên trái dòng ô tô đang lách qua. Bạn không chờ mà chen vào khe hẹp bên phải xe buýt – đúng lúc hành khách bước xuống từ cửa giữa, thân xe buýt che tới khi khách ló ra.":
    "버스가 오른쪽 방향지시등을 켜고 정류장에 들어가지만 길가에서 1 m 넘게 떨어져 있다. 왼쪽에서는 자동차 줄이 비켜 지나가고 있다. 나는 기다리지 않고 버스 오른쪽 좁은 틈으로 들어간다. 바로 그때 승객이 가운데 문으로 내리는데, 나올 때까지 버스 차체에 가려져 있다.",
  "Xe buýt xi nhan phải vào bến, dừng cách lề hơn 1 m. Bạn dừng sau đuôi xe buýt, chờ khách xuống hết lên vỉa hè và dòng ô tô qua, rồi xi nhan trái vượt xe buýt bên trái, cách hông xe ≈ 1 m, qua đầu xe mới xi nhan phải về làn.":
    "버스가 오른쪽 방향지시등을 켜고 정류장에 들어가 길가에서 1 m 넘게 떨어져 선다. 나는 버스 뒤에 멈춰 승객이 모두 인도로 올라가고 자동차 줄이 지나가기를 기다린 뒤, 왼쪽 방향지시등을 켜고 ≈ 1 m 떨어져 왼쪽으로 앞지르고, 버스 앞을 지난 뒤 오른쪽 방향지시등을 켜고 차로로 돌아온다.",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "버스가 길가에 서 있습니다. 오토바이가 오른쪽 좁은 틈으로 지나가려는 바로 그때 승객이 내립니다. 위험의 원인은 버스나 통학버스가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “문이 열리고 승객이 내릴 때 오토바이로 버스 오른쪽에 끼어들기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy đi bên phải xe buýt; hành khách vừa bước xuống.": "버스 오른쪽을 달리는 오토바이, 막 내린 승객.",
  "Khu vực trạm buýt sát vỉa hè, khoảng hở mép đường rất hẹp.": "인도 바로 옆의 버스 정류장으로, 길가 틈이 매우 좁습니다.",
  "Xe buýt đã dừng, cửa xuống mở; người đi bộ bước xuống; xe máy chen phải.": "멈춰서 내리는 문이 열린 버스, 내리는 보행자, 오른쪽으로 끼어드는 오토바이.",
  "Giả định: Đông người vào giờ tan học, tan ca; xe đi chậm nhưng xung đột bất ngờ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하교와 퇴근 시간에 사람이 많습니다. 차는 느리지만 충돌 위험은 갑자기 생깁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt; vạch phạm vi trạm theo tổ chức giao thông thực tế.":
    "어울릴 수 있는 표지: 버스 정류장 표지. 정류장 구역 표시는 실제 교통 체계에 따릅니다.",
  "Nguy cơ va chạm trực tiếp với khách vừa xuống xe, không chỉ xung đột đổi làn BM029; cấm tạo đường đi xe máy qua luồng lên xuống. Phương án an toàn đề xuất: Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.":
    "BM029의 차로 변경 충돌만이 아니라 막 내린 승객과 직접 부딪칠 위험입니다. 타고 내리는 사람들 사이로 오토바이 길을 만들면 안 됩니다. 제안하는 안전한 방법: 멈춰서 승객이 타고 내리게 양보하세요. 버스와 인도 사이 길가 틈으로 들어가지 마세요.",
  "Học sinh đã bước từ phía sau xe đưa đón vàng ra đường, phía dưới khung có ô tô xanh đi tới.":
    "학생이 노란 통학버스 뒤에서 이미 도로로 나왔고, 화면 아래쪽에서 파란 차가 다가온다.",
  "Thân xe đưa đón che học sinh khi em vòng từ đuôi xe để sang đường.": "학생이 차 뒤로 돌아 길을 건너려 할 때 통학버스 차체가 학생을 가린다.",
  "Xe máy màu đỏ đang vượt cạnh xe buýt vàng, ngay trước đầu xe có một người áo xanh.":
    "빨간 오토바이가 노란 버스 옆을 앞지르고 있고, 버스 바로 앞에 파란 옷을 입은 사람이 있다.",
  "Xe buýt đang dừng che hành khách vừa xuống và đi vòng ra trước mũi xe.": "서 있는 버스가 막 내려 버스 앞으로 돌아가는 승객을 가린다.",
  "Xe máy đỏ vượt sát sườn trái xe buýt vàng đang ở cạnh nhà chờ có mái xanh.":
    "초록 지붕 정류소 옆에 있는 노란 버스의 왼쪽을 빨간 오토바이가 바짝 붙어 앞지른다.",
  "Tài xế xe buýt khó thấy xe máy ở sát hông trái khi chuẩn bị rời bến.": "정류장을 떠나려 할 때 버스 운전자는 왼쪽에 바짝 붙은 오토바이를 보기 어렵다.",
  "Từ tay lái xe máy nhìn thấy một hành khách trong khe giữa xe buýt vàng và nhà chờ bên vỉa hè.":
    "오토바이 핸들 너머로 노란 버스와 인도 옆 정류소 사이 틈에 있는 승객이 보인다.",
  "Cửa bên xe buýt che hành khách cho tới khi họ bước xuống đúng chỗ xe máy đang luồn qua.":
    "버스 옆문이, 오토바이가 빠져나가는 바로 그 자리에 승객이 내려설 때까지 승객을 가린다.",
};
export default dict;
