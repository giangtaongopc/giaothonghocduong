// Từ điển Thoát Điểm Mù – nhóm 26 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra.":
    "트럭이 높은 담장이 있는 공장 정문에서 나옵니다. 앞부분을 내밀어야 큰길을 달리는 오토바이가 분명히 보여, 출구에 충돌 지점이 생깁니다.",
  "Tường rào cao ở cổng nhà máy che đường chính, tài xế xe tải phải nhô đầu xe ra mới thấy xe máy đang chạy. Người đi xe máy trên đường chính cũng không thấy xe tải sau tường. Xe tải cần giảm tốc trước cổng, dừng nhìn hai phía, có người cảnh giới khi cần và nhường xe đường chính.":
    "공장 정문의 높은 담장이 큰길을 가려, 트럭 운전자는 앞부분을 내밀어야 달려오는 오토바이가 보입니다. 큰길의 오토바이 운전자도 담 뒤의 트럭을 보지 못합니다. 트럭은 정문 앞에서 속도를 줄이고, 멈춰 양쪽을 보고, 필요하면 살펴 줄 사람을 두고, 큰길의 차에 양보해야 합니다.",
  "Xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính.": "트럭이 큰길의 차를 확인하지 않고 공장 정문에서 나오기.",
  "Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "정문 앞에서 속도를 줄이고, 담장 너머 양쪽을 살피고, 필요하면 살펴 줄 사람을 두고, 큰길의 차에 양보하세요.",
  "Bạn lái xe tải ra cổng nhà máy, không giảm tốc. Tường rào cao che kín đường chính ở cả hai phía. Đầu xe nhô ra khỏi tường thì bạn mới thấy xe máy đang chạy tới, hai bên phanh không kịp.":
    "나는 속도를 줄이지 않고 트럭을 몰아 공장 정문을 나온다. 높은 담장이 양쪽 큰길을 완전히 가린다. 앞부분이 담에서 튀어나온 뒤에야 달려오는 오토바이가 보이고, 서로 브레이크가 늦다.",
  "Bạn giảm tốc và dừng ở cổng, nhường xe máy đang chạy trên đường chính. Bạn cho đầu xe nhích thật chậm tới sát mép đường, dừng lại nhìn hai phía. Đường trống, bạn mới rẽ phải ra.":
    "나는 속도를 줄여 정문에 멈추고, 큰길을 달리는 오토바이에 양보한다. 앞부분을 도로 끝까지 아주 천천히 내밀고, 멈춰 양쪽을 본다. 길이 비었을 때만 오른쪽으로 돌아 나간다.",
  "Lối ra cổng nhà máy có được coi là đường nhánh để áp dụng quy tắc nhường đường tại nơi giao nhau hay không còn chờ thầy cô, chuyên gia xác nhận.":
    "공장 정문 출구를 교차로 양보 규칙을 적용할 샛길로 볼 수 있는지는 선생님과 전문가의 확인을 기다립니다.",
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "트럭이 높은 담장이 있는 공장 정문에서 나옵니다. 앞부분을 내밀어야 큰길을 달리는 오토바이가 분명히 보여, 출구에 충돌 지점이 생깁니다. 위험의 원인은 산업단지에서의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “트럭이 큰길의 차를 확인하지 않고 공장 정문에서 나오기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe tải từ nhà máy ra cổng, xe máy ngoài đường bị tường che.": "공장 정문에서 나오는 트럭, 담에 가려진 도로의 오토바이.",
  "Cổng khu công nghiệp xây tường kín, tiếp giáp đường có xe hai bánh.": "막힌 담이 있는 공업단지 정문으로, 이륜차가 다니는 도로와 바로 닿아 있습니다.",
  "Xe tải ra cổng; xe máy đường chính; tường rào cổng.": "정문에서 나오는 트럭, 큰길의 오토바이, 정문 담장.",
  "Giả định: Cao vào giờ giao nhận hàng; xe tải cần nhô mũi để quan sát. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 화물 납품 시간에 많으며, 트럭은 살피려고 앞부분을 내밀어야 합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở cổng phụ nếu được bố trí; biển tốc độ nội bộ nhà máy.":
    "어울릴 수 있는 표지: 마련된다면 쪽문에 W.208이나 R.122, 공장 내부 속도 표지.",
  "Xe tải dài cần lùi/tiến nhiều nhịp; không nhô đầu xe vào đường đang chạy trước khi xác định khoảng trống an toàn. Phương án an toàn đề xuất: Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "긴 트럭은 여러 번 앞뒤로 움직여야 합니다. 안전한 빈틈을 확인하기 전에는 차가 달리는 도로로 앞부분을 내밀지 마세요. 제안하는 안전한 방법: 정문 앞에서 속도를 줄이고, 담장 너머 양쪽을 살피고, 필요하면 살펴 줄 사람을 두고, 큰길의 차에 양보하세요.",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp.":
    "높은 짐을 실은 지게차가 앞 시야를 모두 막습니다. 운전자는 교차하는 통로의 보행자를 직접 발견할 수 없습니다.",
  "Kiện hàng cao trên càng xe nâng che hết tầm nhìn phía trước của người điều khiển. Người đi bộ ở lối giao cắt không được nhìn thấy dù đang ở ngay trước xe. Người đi bộ tránh xa lối xe nâng; người điều khiển cần đổi cách di chuyển hoặc nhờ người hướng dẫn khi hàng che tầm nhìn.":
    "지게차 포크 위의 높은 짐이 운전자의 앞 시야를 모두 가립니다. 교차하는 곳의 보행자는 바로 앞에 있어도 보이지 않습니다. 보행자는 지게차 통로에서 떨어지세요. 짐이 시야를 막으면 운전자는 움직이는 방법을 바꾸거나 안내할 사람을 두어야 합니다.",
  "Xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước.": "앞이 보이지 않는데 큰 짐을 실은 지게차로 전진하기.",
  "Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "지게차 통로에 들어가지 마세요. 짐이 시야를 막으면 운전자는 움직이는 방법을 바꾸거나 안내를 부탁하고, 안전한 통로를 확보하세요.",
  "Kiện hàng trên càng cao hơn tầm mắt người lái, che kín phía trước mà xe nâng vẫn chạy tiến. Bạn thấy xe nên tưởng người lái cũng thấy mình, bước vào lối xe nâng. Người lái không hề biết có người ngay trước kiện hàng.":
    "포크 위의 짐이 운전자의 눈보다 높아 앞을 완전히 가리는데도 지게차가 앞으로 간다. 나는 차를 보고 운전자도 나를 볼 것이라고 생각해 지게차 통로로 들어선다. 운전자는 바로 짐 앞에 사람이 있는 줄 전혀 모른다.",
  "Vì hàng che phía trước, người lái cho xe chạy lùi thật chậm, quay đầu nhìn đường và có người hướng dẫn. Bạn đứng chờ ngoài lối xe nâng. Xe qua hẳn, người hướng dẫn vẫy tay, bạn nhìn hai bên rồi mới sang.":
    "짐이 앞을 가리므로 운전자는 아주 천천히 후진하고, 고개를 돌려 길을 보며, 안내하는 사람도 둔다. 나는 지게차 통로 밖에서 기다린다. 차가 다 지나가고 안내하는 사람이 손짓하면, 양쪽을 보고 건넌다.",
  "Quy tắc vận hành xe nâng và an toàn nơi làm việc: ngoài Luật Trật tự, an toàn giao thông đường bộ, cần chuyên gia đối chiếu.":
    "지게차 운전과 작업장 안전 규칙: 도로교통 질서·안전법 밖의 내용으로, 전문가의 대조가 필요합니다.",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp. Cơ chế nguy hiểm là hàng hóa chắn tầm nhìn xe nâng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "높은 짐을 실은 지게차가 앞 시야를 모두 막습니다. 운전자는 교차하는 통로의 보행자를 직접 발견할 수 없습니다. 위험의 원인은 짐이 지게차 운전자의 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “앞이 보이지 않는데 큰 짐을 실은 지게차로 전진하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe nâng chở hàng cao che người ở lối đi bộ trong xưởng.": "높은 짐을 실은 지게차가 작업장 통로의 사람을 가린다.",
  "Đường nội bộ kho xưởng có giao cắt giữa lối xe nâng và người đi bộ.": "창고와 작업장 내부 도로로, 지게차 통로와 보행자가 교차합니다.",
  "Xe nâng forklift; pallet hàng chất cao; công nhân đi bộ.": "지게차, 짐을 높이 쌓은 팔레트, 걷는 작업자.",
  "Giả định: Nhộn nhịp theo ca sản xuất, tốc độ xe nâng thấp nhưng tầm nhìn phía trước bị che kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 생산 교대 시간에 분주하며, 지게차는 느리지만 앞 시야가 완전히 막혀 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển an toàn kho xưởng, vạch lối đi bộ và điểm dừng nội bộ.":
    "어울릴 수 있는 표지: 창고 작업장 안전 표지, 보행 통로 선, 내부 정지 지점.",
  "Khi kiện hàng che tầm nhìn trước, xe nâng phải áp dụng quy trình vận hành an toàn chuyên biệt; người đi bộ chỉ quan sát mô phỏng. Phương án an toàn đề xuất: Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "짐이 앞 시야를 가릴 때 지게차는 전문적인 안전 운전 절차를 따라야 합니다. 보행자는 시뮬레이션으로만 보세요. 제안하는 안전한 방법: 지게차 통로에 들어가지 마세요. 짐이 시야를 막으면 운전자는 움직이는 방법을 바꾸거나 안내를 부탁하고, 안전한 통로를 확보하세요.",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn.":
    "퇴근 뒤 빽빽한 오토바이 흐름, 직원 버스, 서 있는 자동차가 쪽문에서 큰길로 들어가는 차를 가립니다.",
  "Giờ tan ca, dòng xe máy dày, xe buýt công nhân và ô tô đỗ che xe đang ra từ cổng phụ nhà máy. Người bám đám đông nhập ra không nhìn hai phía và cũng không được xe trên đường lớn thấy. Giảm tốc, nhìn qua giữa dòng xe, giữ khoảng cách và theo điều tiết ở cổng.":
    "퇴근 시간에 빽빽한 오토바이 흐름, 직원 버스, 서 있는 자동차가 공장 쪽문에서 나오는 차를 가립니다. 무리를 따라 양쪽을 보지 않고 들어가는 사람은 큰길의 차에도 보이지 않습니다. 속도를 줄이고, 차들 사이로 살피고, 간격을 지키고, 정문의 교통 안내에 따르세요.",
  "Xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía.": "퇴근하는 오토바이가 양쪽을 보지 않고 무리를 따라 쪽문에서 들어가기.",
  "Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "속도를 줄이고, 차들 사이로 살피고, 간격을 지키고, 공장 정문의 차로와 교통 안내에 따르세요.",
  "Giờ tan ca, bạn bám theo hai xe phía trước ra cổng phụ, không nhìn hai phía. Xe buýt công nhân và ô tô đỗ sát lề che xe đang chạy trên đường lớn. Bạn ôm cua rộng ra ngoài, gặp xe máy vừa vượt qua xe buýt.":
    "퇴근 시간에 나는 앞의 두 대를 따라 양쪽을 보지 않고 쪽문으로 나간다. 직원 버스와 길가에 선 자동차가 큰길을 달리는 차를 가린다. 나는 바깥으로 넓게 돌아, 막 버스를 지나온 오토바이를 만난다.",
  "Bạn giảm tốc, giữ khoảng cách với xe trước và dừng theo hiệu của bảo vệ. Xe trên đường lớn qua rồi, bạn nhích ra chỗ nhìn được qua mũi xe buýt, nhìn hai phía rồi mới nhập vào, đi sát lề phải.":
    "나는 속도를 줄이고, 앞차와 간격을 두고, 경비원의 신호에 따라 멈춘다. 큰길의 차가 지나가면 버스 앞부분 너머가 보이는 곳까지 천천히 나와, 양쪽을 본 뒤 들어가 오른쪽에 붙어 간다.",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "퇴근 뒤 빽빽한 오토바이 흐름, 직원 버스, 서 있는 자동차가 쪽문에서 큰길로 들어가는 차를 가립니다. 위험의 원인은 산업단지에서의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “퇴근하는 오토바이가 양쪽을 보지 않고 무리를 따라 쪽문에서 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy và xe buýt công nhân chen dòng tại cổng phụ khi tan ca.": "퇴근 때 쪽문에서 오토바이와 직원 버스가 뒤엉킨다.",
  "Đường trước khu công nghiệp, hàng rào và xe buýt đỗ che cổng phụ.": "공업단지 앞 도로로, 울타리와 서 있는 버스가 쪽문을 가립니다.",
  "Xe máy tan ca; xe buýt công nhân; ô tô đỗ; xe từ cổng phụ.": "퇴근하는 오토바이, 직원 버스, 서 있는 자동차, 쪽문에서 나오는 차.",
  "Giả định: Rất đông trong 15–30 phút sau tan ca, xung đột do các luồng nhập đồng thời. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 퇴근 뒤 15–30분 동안 매우 붐비며, 여러 흐름이 한꺼번에 들어와 충돌이 생깁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh nếu có; P.127 và biển tổ chức cổng nhà máy.":
    "어울릴 수 있는 표지: 샛길에 있다면 W.208/R.122, P.127과 공장 정문 안내 표지.",
  "Xe buýt cùng đám đông tạo vùng che liên tục; không đi theo xe trước không quan sát, giảm tốc trước cổng phụ và nhường xe theo quy tắc. Phương án an toàn đề xuất: Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "버스와 무리가 이어지는 가림막을 만듭니다. 살피지 않고 앞차를 따라가지 말고, 쪽문 앞에서 속도를 줄이고, 규칙대로 양보하세요. 제안하는 안전한 방법: 속도를 줄이고, 차들 사이로 살피고, 간격을 지키고, 공장 정문의 차로와 교통 안내에 따르세요.",
  "Xe tải đang ra cổng nhà máy có tường rào cao, xe máy trên đường chính chạy tới ngay trước cổng.":
    "높은 담장이 있는 공장 정문에서 트럭이 나오는데, 큰길의 오토바이가 바로 정문 앞으로 달려온다.",
  "Tường rào cao che đường chính, đầu xe nhô ra mới thấy xe máy.": "높은 담장이 큰길을 가려, 앞부분을 내밀어야 오토바이가 보인다.",
  "Xe nâng chở kiện hàng cao đang chạy tiến, công nhân đi bộ trên lối sang ngang nằm trong vùng người lái không nhìn thấy.":
    "높은 짐을 실은 지게차가 앞으로 가고, 건너는 통로를 걷는 작업자는 운전자가 볼 수 없는 곳에 있다.",
  "Kiện hàng cao che kín người đi bộ ngay trước xe nâng.": "높은 짐이 지게차 바로 앞의 보행자를 완전히 가린다.",
  "Xe máy ra cổng phụ nhà máy giờ tan ca, xe buýt công nhân đỗ sát lề che xe máy đang chạy tới trên đường lớn.":
    "퇴근 시간에 오토바이가 공장 쪽문으로 나오는데, 길가에 선 직원 버스가 큰길로 달려오는 오토바이를 가린다.",
  "Xe buýt đỗ che xe máy đang chạy trên đường lớn.": "서 있는 버스가 큰길을 달리는 오토바이를 가린다.",
};
export default dict;
