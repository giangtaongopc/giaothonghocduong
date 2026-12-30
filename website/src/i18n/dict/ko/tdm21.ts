// Từ điển Thoát Điểm Mù – nhóm 21 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô từ đường dẫn tăng tốc nhập làn cao tốc, xe tải chạy song song chắn góc nhìn phương tiện ở làn bên trái; tài xế nhập làn thiếu kiểm tra góc mù.":
    "자동차가 진입로에서 속도를 올려 고속도로로 합류합니다. 나란히 달리는 트럭이 왼쪽 차로의 차를 보는 시야를 막고, 합류하는 운전자는 사각지대를 제대로 확인하지 않습니다.",
  "Xe tải chạy song song che phương tiện đang chạy ở làn bên trái trên chính tuyến cao tốc. Tài xế nhập làn chỉ thấy xe tải nên tưởng còn chỗ. Đi hết làn tăng tốc, bật xi nhan sớm, nhìn gương, ngoảnh kiểm tra và nhường xe trên cao tốc rồi mới nhập.":
    "나란히 달리는 트럭이 고속도로 본선 왼쪽 차로를 달리는 차를 가립니다. 합류하는 운전자는 트럭만 보고 아직 자리가 있다고 생각합니다. 가속차로를 끝까지 쓰고, 일찍 방향지시등을 켜고, 거울을 보고, 고개를 돌려 확인하고, 고속도로의 차에 양보한 뒤 합류하세요.",
  "Nhập làn cao tốc không báo hiệu và không nhường xe trên chính tuyến.": "신호도 주지 않고 본선의 차에 양보하지도 않은 채 고속도로에 합류하기.",
  "Đi trên làn tăng tốc nếu có, báo hiệu trước, quan sát phía sau và nhập làn khi đủ khoảng cách; nhường xe đang chạy trên cao tốc.":
    "가속차로가 있으면 가속차로로 가고, 미리 신호하고, 뒤를 살핀 뒤 거리가 충분할 때 합류하세요. 고속도로를 달리는 차에 양보하세요.",
  "Bạn chạy trên làn tăng tốc, ngang với một xe tải. Nhìn gương chỉ thấy xe tải nên bạn tưởng khoảng trống trước đầu xe tải là của mình, không xi nhan mà lái vào luôn. Thân xe tải che một ô tô ở làn trái vừa vượt lên và đang về lại đúng khoảng trống đó. Lúc bạn thấy thì đã quá gần, phanh không kịp.":
    "나는 가속차로를 트럭과 나란히 달린다. 거울에는 트럭만 보여, 트럭 앞의 빈틈이 내 것이라고 생각하고 방향지시등 없이 바로 들어간다. 트럭 차체가 왼쪽 차로에서 막 앞지르고 바로 그 빈틈으로 돌아오는 자동차를 가린다. 내가 보았을 때는 너무 가까워 브레이크가 늦다.",
  "Vừa vào làn tăng tốc, bạn bật xi nhan trái, nhìn gương rồi ngoảnh nhìn sang trái. Xe tải còn che làn bên kia nên bạn chưa vào, chạy chậm lại trên làn tăng tốc để xe tải và ô tô đang vượt đi trước. Khi hai xe đã đi xa, bạn nhìn lại lần nữa rồi mới nhập vào phía sau xe tải, giữ khoảng cách.":
    "가속차로에 들어서자마자 나는 왼쪽 방향지시등을 켜고, 거울을 보고, 고개를 돌려 왼쪽을 본다. 트럭이 아직 건너편 차로를 가리므로 들어가지 않고, 가속차로에서 속도를 줄여 트럭과 앞지르는 자동차를 먼저 보낸다. 두 차가 멀어지면 다시 한 번 본 뒤, 간격을 두고 트럭 뒤로 합류한다.",
  "Ô tô từ đường dẫn tăng tốc nhập làn cao tốc, xe tải chạy song song chắn góc nhìn phương tiện ở làn bên trái; tài xế nhập làn thiếu kiểm tra góc mù. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: nhập làn cao tốc không báo hiệu và không nhường xe trên chính tuyến. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 진입로에서 속도를 올려 고속도로로 합류합니다. 나란히 달리는 트럭이 왼쪽 차로의 차를 보는 시야를 막고, 합류하는 운전자는 사각지대를 제대로 확인하지 않습니다. 위험의 원인은 고속도로에서의 사각지대와 시야 가림입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “신호도 주지 않고 본선의 차에 양보하지도 않은 채 고속도로에 합류하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô nhập cao tốc, xe tải che ô tô khác đang đi chính tuyến.": "고속도로에 합류하는 자동차, 본선의 다른 자동차를 가리는 트럭.",
  "Đường dẫn tăng tốc nhập làn cao tốc với vạch phân làn rõ.": "고속도로 차로와 합류하는 가속차로로, 차로 선이 뚜렷합니다.",
  "Ô tô chuẩn bị nhập làn; xe tải bên trái; ô tô ở làn chính bị che.": "합류하려는 자동차, 왼쪽의 트럭, 본선에 가려진 자동차.",
  "Giả định: Dòng xe nhanh, mật độ trung bình/cao; chênh lệch vận tốc lớn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차 흐름이 빠르고 보통이거나 많으며, 속도 차이가 큽니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn nhập cao tốc, chỉ hướng làn và vạch dẫn hướng theo tổ chức.":
    "어울릴 수 있는 표지: 고속도로 진입 안내, 차로 방향 표시, 배치에 따른 유도선.",
  "Người chơi là tài xế ô tô đủ điều kiện, không dùng xe máy phổ thông trên cao tốc; quan sát gương, vùng mù, điều chỉnh tốc độ nhập làn an toàn. Phương án an toàn đề xuất: Đi trên làn tăng tốc nếu có, báo hiệu trước, quan sát phía sau và nhập làn khi đủ khoảng cách; nhường xe đang chạy trên cao tốc.":
    "플레이어는 자격을 갖춘 자동차 운전자이며, 일반 오토바이로 고속도로를 다니지 않습니다. 거울과 사각지대를 살피고, 합류 속도를 조절해 안전하게 들어가세요. 제안하는 안전한 방법: 가속차로가 있으면 가속차로로 가고, 미리 신호하고, 뒤를 살핀 뒤 거리가 충분할 때 합류하세요. 고속도로를 달리는 차에 양보하세요.",
  "Một xe gặp sự cố và người đứng sát dải dừng khẩn cấp bị xe tải đang chạy ở làn sát bên che khuất đối với các phương tiện theo sau.":
    "차가 고장 나 비상차로 바로 옆에 서 있는 사람이, 옆 차로를 달리는 트럭에 가려 뒤따르는 차들에 보이지 않습니다.",
  "Xe tải chạy ở làn sát bên che chiếc xe hỏng và người đứng ở dải dừng khẩn cấp khỏi các xe theo sau. Khi xe tải đi qua, họ hiện ra quá gần để xe sau kịp tránh. Xe gặp sự cố cần bật đèn khẩn cấp, đặt cảnh báo, báo đơn vị quản lý, và mọi người rời ra chỗ an toàn xa làn xe chạy.":
    "옆 차로의 트럭이 비상차로의 고장 난 차와 서 있는 사람을 뒤따르는 차들에게서 가립니다. 트럭이 지나가면, 뒤차가 피하기에 너무 가까운 곳에서 드러납니다. 고장 난 차는 비상등을 켜고, 경고를 놓고, 관리 기관에 알리고, 모두 달리는 차로에서 먼 안전한 곳으로 나와야 합니다.",
  "Đỗ xe trong làn khẩn cấp thiếu cảnh báo hoặc đi bộ sát làn xe chạy.": "충분한 경고 없이 비상차로에 차를 세우거나, 달리는 차로 바로 옆을 걷기.",
  "Bật đèn khẩn cấp, thực hiện cảnh báo và liên hệ cơ quan quản lý theo quy định; người trên xe di chuyển đến vị trí an toàn.":
    "비상등을 켜고, 규정대로 경고를 하고, 관리 기관에 연락하세요. 차에 탄 사람은 안전한 자리로 이동하세요.",
  "Xe hỏng, bạn dừng vội nên thân xe còn lấn vạch, cũng không bật đèn khẩn cấp. Bạn xuống bên trái rồi đi dọc hông xe ra cốp, sát làn xe đang chạy. Một xe tải tới gần mới lách sang trái. Thân xe tải che kín bạn, nên ô tô bám phía sau chỉ thấy bạn khi xe tải đã lách ra, phanh không kịp.":
    "차가 고장 나 급히 멈춘 나는 차체를 아직 선에 걸치고, 비상등도 켜지 않는다. 왼쪽으로 내려 달리는 차로 바로 옆을 따라 트렁크로 걸어간다. 트럭은 가까이 와서야 왼쪽으로 비킨다. 트럭이 나를 완전히 가려, 바짝 따라오던 뒤차는 트럭이 비킨 뒤에야 나를 보고 브레이크가 늦다.",
  "Bạn cho xe nép hẳn vào làn dừng khẩn cấp và bật đèn khẩn cấp. Bạn xuống xe ở bên phải, đi phía ngoài, đặt cọc có dây rào ngay sau xe và biển cảnh báo xa hơn phía sau. Xe tải và ô tô thấy đèn từ xa nên xi nhan sang làn trái từ sớm. Xong, bạn ra đứng ngoài hộ lan, xa làn xe chạy, rồi gọi báo Cảnh sát giao thông hoặc đơn vị quản lý đường cao tốc.":
    "나는 차를 비상차로에 완전히 넣고 비상등을 켠다. 오른쪽으로 내려 바깥쪽으로 걸으며, 차 바로 뒤에 줄을 친 표지 기둥을, 더 뒤쪽에 경고판을 놓는다. 트럭과 자동차는 멀리서 불을 보고 일찍 방향지시등을 켜 왼쪽 차로로 옮긴다. 다 마친 뒤 가드레일 밖, 달리는 차로에서 먼 곳에 서서 교통경찰이나 고속도로 관리 기관에 전화한다.",
  "Khi xe đã vào hẳn làn dừng khẩn cấp, luật bắt buộc bật đèn khẩn cấp. Nếu xe không vào được làn dừng khẩn cấp thì phải đặt thêm biển hoặc đèn cảnh báo cách phía sau xe tối thiểu 150 mét và báo ngay cho Cảnh sát giao thông hoặc cơ quan quản lý đường cao tốc.":
    "차가 비상차로에 완전히 들어갔을 때 법은 비상등을 반드시 켜게 합니다. 비상차로로 들어갈 수 없으면, 차 뒤 최소 150미터에 경고판이나 경고등도 놓고, 교통경찰이나 고속도로 관리 기관에 바로 알려야 합니다.",
  "Một xe gặp sự cố và người đứng sát dải dừng khẩn cấp bị xe tải đang chạy ở làn sát bên che khuất đối với các phương tiện theo sau. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đỗ xe trong làn khẩn cấp thiếu cảnh báo hoặc đi bộ sát làn xe chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "차가 고장 나 비상차로 바로 옆에 서 있는 사람이, 옆 차로를 달리는 트럭에 가려 뒤따르는 차들에 보이지 않습니다. 위험의 원인은 고속도로에서의 사각지대와 시야 가림입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “충분한 경고 없이 비상차로에 차를 세우거나, 달리는 차로 바로 옆을 걷기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô trên cao tốc bị xe tải che xe sự cố ở dải dừng khẩn cấp.": "고속도로의 자동차, 비상차로의 고장 난 차를 가리는 트럭.",
  "Đoạn cao tốc có làn dừng khẩn cấp sát làn đang lưu thông.": "달리는 차로 바로 옆에 비상차로가 있는 고속도로 구간.",
  "Xe sự cố và người đứng bên lề; xe tải vừa vượt; ô tô phía sau.": "고장 난 차와 갓길에 선 사람, 막 지나간 트럭, 뒤쪽 자동차.",
  "Giả định: Xe chạy tốc độ cao, nguy cơ khi xe tải chuyển làn làm lộ xe dừng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차가 고속으로 달리며, 트럭이 차로를 바꿔 멈춘 차가 드러날 때 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn cao tốc, làn dừng khẩn cấp và cảnh báo sự cố tạm khi có.":
    "어울릴 수 있는 표지: 고속도로 안내표지, 비상차로, 있다면 임시 고장 경고.",
  "Không chuyển sang làn dừng khẩn cấp để tránh theo phản xạ; duy trì khoảng cách và chú ý dấu hiệu xe trước đổi hướng. Phương án an toàn đề xuất: Bật đèn khẩn cấp, thực hiện cảnh báo và liên hệ cơ quan quản lý theo quy định; người trên xe di chuyển đến vị trí an toàn.":
    "반사적으로 비상차로로 피하지 마세요. 간격을 지키고 앞차가 방향을 바꾸는 신호를 살피세요. 제안하는 안전한 방법: 비상등을 켜고, 규정대로 경고를 하고, 관리 기관에 연락하세요. 차에 탄 사람은 안전한 자리로 이동하세요.",
  "Ô tô đổi từ làn giữa sang nhánh ra cao tốc vào sát điểm tách, không phát hiện phương tiện ở phía phải trong vùng mù khi cắt qua đường đi của xe khác.":
    "자동차가 갈라지는 곳에 바짝 와서야 가운데 차로에서 고속도로 출구로 옮기며, 오른쪽 사각지대의 차를 보지 못하고 그 진로를 가로지릅니다.",
  "Xe chạy ở phía phải nằm trong vùng mù khi ô tô cắt từ làn giữa sang nhánh ra. Tài xế quyết định muộn nên chuyển nhiều làn một lúc, cắt ngang đường xe kia. Đọc biển chỉ dẫn sớm, bật xi nhan và chuyển dần từng làn; lỡ lối ra thì đi tiếp đến lối sau.":
    "자동차가 가운데 차로에서 출구로 가로지를 때 오른쪽 차가 사각지대에 있습니다. 운전자가 늦게 결정해 여러 차로를 한꺼번에 옮기며 그 차의 진로를 끊습니다. 안내표지를 일찍 읽고, 방향지시등을 켜고, 한 차로씩 옮기세요. 출구를 놓치면 다음 출구까지 계속 가세요.",
  "Cắt nhiều làn đột ngột để kịp lối ra cao tốc.": "고속도로 출구를 놓치지 않으려고 갑자기 여러 차로를 가로지르기.",
  "Quan sát biển chỉ dẫn sớm, báo hiệu và chuyển dần về làn phải; sử dụng làn giảm tốc nếu có, bỏ lỡ lối ra thì đi tiếp đến lối phù hợp.":
    "안내표지를 일찍 보고, 신호하고, 차츰 오른쪽 차로로 옮기세요. 감속차로가 있으면 쓰고, 출구를 놓치면 알맞은 출구까지 계속 가세요.",
  "Bạn chạy làn giữa, đi qua biển Lối ra mà không để ý. Tới sát chỗ tách nhánh mới nhớ, bạn vừa bật xi nhan vừa cắt chéo luôn hai làn, không ngoảnh nhìn. Một ô tô ở làn phải nằm đúng điểm mù gương phải của bạn nên gương không thấy. Hai xe va vào nhau.":
    "나는 가운데 차로를 달리며 출구 표지를 알아채지 못하고 지나친다. 갈라지는 곳에 와서야 기억나, 방향지시등을 켜자마자 두 차로를 비스듬히 가로지르고 고개를 돌려 보지 않는다. 오른쪽 차로의 자동차가 바로 내 오른쪽 거울의 사각지대에 있어 거울에 보이지 않는다. 두 차가 부딪친다.",
  "Thấy biển Lối ra từ xa, bạn bật xi nhan phải, nhìn gương rồi ngoảnh nhìn sang phải và thấy một ô tô ở làn phải. Bạn chậm lại cho xe đó đi trước, chuyển sang làn phải. Bạn nhìn lại, chuyển tiếp vào làn giảm tốc rồi mới theo nhánh ra. Nếu lỡ lối ra thì cứ đi tiếp tới lối sau, không cắt vội, không lùi xe.":
    "멀리서 출구 표지를 보고, 나는 오른쪽 방향지시등을 켜고 거울을 본 뒤, 고개를 돌려 오른쪽을 보고 오른쪽 차로의 자동차를 알아챈다. 속도를 줄여 그 차를 먼저 보내고 오른쪽 차로로 옮긴다. 다시 보고 감속차로로 옮긴 뒤 출구로 간다. 출구를 놓치면 다음 출구까지 계속 가며, 급히 가로지르거나 후진하지 않는다.",
  "Ô tô đổi từ làn giữa sang nhánh ra cao tốc vào sát điểm tách, không phát hiện phương tiện ở phía phải trong vùng mù khi cắt qua đường đi của xe khác. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cắt nhiều làn đột ngột để kịp lối ra cao tốc. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 갈라지는 곳에 바짝 와서야 가운데 차로에서 고속도로 출구로 옮기며, 오른쪽 사각지대의 차를 보지 못하고 그 진로를 가로지릅니다. 위험의 원인은 고속도로에서의 사각지대와 시야 가림입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “고속도로 출구를 놓치지 않으려고 갑자기 여러 차로를 가로지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô chuyển từ làn giữa sang lối ra cao tốc cắt ngang xe phía phải.": "가운데 차로에서 고속도로 출구로 옮기는 자동차가 오른쪽 차 앞을 가로지른다.",
  "Nút tách cao tốc có nhánh ra, vạch phân làn và mũi tên dẫn đường.": "출구, 차로 선, 안내 화살표가 있는 고속도로 분기점.",
  "Ô tô người chơi; ô tô/xe tải song song làn phải; nhánh ra.": "플레이어의 자동차, 오른쪽 차로에 나란한 자동차나 트럭, 출구 길.",
  "Giả định: Mật độ trung bình đến đông, xe thường đổi làn sát điểm rẽ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통이거나 많으며, 갈라지는 곳 가까이에서 차로를 바꾸는 차가 흔합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển báo lối ra cao tốc và chỉ dẫn hướng tuyến; vạch liền/đứt theo thực tế.":
    "어울릴 수 있는 표지: 고속도로 출구 표지와 방향 안내. 실선/점선은 실제에 따릅니다.",
  "Nếu lỡ lối ra thì đi tiếp đến lối sau, tuyệt đối không cắt nhiều làn gấp hay lùi trên cao tốc. Phương án an toàn đề xuất: Quan sát biển chỉ dẫn sớm, báo hiệu và chuyển dần về làn phải; sử dụng làn giảm tốc nếu có, bỏ lỡ lối ra thì đi tiếp đến lối phù hợp.":
    "출구를 놓치면 다음 출구까지 계속 가세요. 고속도로에서 여러 차로를 급히 가로지르거나 후진하면 절대 안 됩니다. 제안하는 안전한 방법: 안내표지를 일찍 보고, 신호하고, 차츰 오른쪽 차로로 옮기세요. 감속차로가 있으면 쓰고, 출구를 놓치면 알맞은 출구까지 계속 가세요.",
  "Ô tô xanh từ làn tăng tốc đang chếch vào làn cao tốc, ô tô đỏ vừa vượt lên cạnh xe tải trắng ở làn bên trái.":
    "파란 차가 가속차로에서 고속도로 차로로 비스듬히 들어가고, 빨간 차가 왼쪽 차로에서 막 흰 트럭 옆까지 앞질러 왔다.",
  "Ô tô đỏ khuất sau xe tải vừa vượt lên, đúng lúc ô tô xanh nhập làn.": "트럭 뒤에 가려졌던 빨간 차가, 파란 차가 합류하는 바로 그때 앞질러 나온다.",
  "Xe tải trắng vừa lách sang trái, ô tô đỏ phía sau lao tới chỗ tài xế đứng cạnh ô tô xanh bị hỏng trên cao tốc.":
    "흰 트럭이 막 왼쪽으로 비키고, 뒤의 빨간 차가 고속도로에서 고장 난 파란 차 옆에 선 운전자 쪽으로 달려온다.",
  "Xe tải tránh ra, ô tô đỏ phía sau mới thấy xe hỏng và người đứng sát làn xe chạy.":
    "트럭이 비키자 뒤의 빨간 차가 그제야 고장 난 차와 달리는 차로 바로 옆에 선 사람을 본다.",
  "Ô tô xanh cắt từ làn giữa sang phải ngay trước đầu ô tô cam đang ở trong vùng mù bên phải.":
    "파란 차가 가운데 차로에서 오른쪽으로 가로질러, 오른쪽 사각지대에 있는 주황색 차 바로 앞으로 들어간다.",
  "Ô tô xanh cắt vội sang lối ra khi ô tô cam còn nằm trong vùng mù.": "주황색 차가 아직 사각지대에 있는데, 파란 차가 급히 출구로 가로지른다.",
};
export default dict;
