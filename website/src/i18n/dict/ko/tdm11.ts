// Từ điển Thoát Điểm Mù – nhóm 11 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau.":
    "오토바이 운전자가 길가에서 차량 흐름으로 들어가는데, 학부모 무리와 주차된 차들이 뒤쪽 시야를 가립니다.",
  "Đám đông phụ huynh và xe đỗ ở điểm đón che hướng nhìn ra phía sau và dòng xe đang chạy. Người rời lề lúc đó không thấy xe đang tới, và xe đó cũng không thấy họ giữa đám đông. Dừng lại quan sát, nhường người đi bộ và chỉ nhập dòng khi có khoảng trống.":
    "마중 장소의 학부모 무리와 주차된 차들이 뒤쪽과 달리는 차량 흐름을 보는 시야를 가립니다. 그때 길가를 떠나는 사람은 오는 차를 볼 수 없고, 그 차도 무리 속의 사람을 볼 수 없습니다. 멈춰서 살피고, 보행자에게 양보하고, 빈틈이 있을 때만 흐름에 들어가세요.",
  "Xe máy rời điểm đón lúc đám đông đang che tầm nhìn.": "사람들이 시야를 가릴 때 오토바이로 마중 장소를 떠나기.",
  "Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "멈춰서 살피고, 보행자와 달리는 차에 양보하세요. 안전한 빈틈이 있을 때만 흐름에 들어가세요.",
  "Giờ tan học, phụ huynh đứng chờ kín vỉa hè trước cổng trường. Bạn bật xi nhan rồi cho xe xuống đường luôn mà không nhìn phía sau. Đám đông sau lưng che mất xe máy đang tới, người đi xe đó cũng không thấy bạn. Hai bên thấy nhau thì đã quá gần.":
    "하교 시간, 학부모들이 학교 정문 앞 인도를 가득 메우고 기다린다. 나는 방향지시등을 켜고 뒤를 보지 않은 채 바로 도로로 내려간다. 등 뒤의 무리가 다가오는 오토바이를 가리고, 그 운전자도 나를 볼 수 없다. 서로 보았을 때는 이미 너무 가깝다.",
  "Bạn chờ hai mẹ con đi ngang trước đầu xe, bật xi nhan rồi nhích ra thật chậm tới chỗ nhìn được phía sau đám đông thì dừng. Quay đầu nhìn, thấy xe máy đang tới, bạn chờ xe đó qua hẳn mới nhập vào dòng xe.":
    "나는 엄마와 아이가 차 앞을 지나가기를 기다렸다가 방향지시등을 켜고, 무리 너머 뒤쪽이 보이는 곳까지 아주 천천히 나가 멈춘다. 고개를 돌려 오토바이가 오는 것을 보고, 다 지나간 뒤에 흐름으로 들어간다.",
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy rời điểm đón lúc đám đông đang che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이 운전자가 길가에서 차량 흐름으로 들어가는데, 학부모 무리와 주차된 차들이 뒤쪽 시야를 가립니다. 위험의 원인은 사람이 많은 곳에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “사람들이 시야를 가릴 때 오토바이로 마중 장소를 떠나기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy phụ huynh từ điểm đón nhập dòng xe; đám đông che tầm nhìn.": "마중 장소에서 흐름으로 들어가는 학부모의 오토바이, 시야를 가리는 사람들.",
  "Lề đường trước trường có phụ huynh chờ, xe đỗ và xe đi qua.": "학교 앞 길가에 기다리는 학부모, 주차된 차, 지나가는 차가 있습니다.",
  "Xe máy đang đỗ muốn chạy ra; phụ huynh/người đi bộ; xe cùng chiều phía sau.": "나가려는 주차된 오토바이, 학부모와 보행자, 뒤에서 같은 방향으로 오는 차.",
  "Giả định: Rất đông vào giờ tan học, xe người đi bộ di chuyển hỗn hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하교 시간에 매우 붐비며, 차와 보행자가 섞여 움직입니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.225, P.127 hoặc biển tổ chức khu vực trường nếu thực địa có.":
    "어울릴 수 있는 표지: 현장에 있다면 W.225, P.127 또는 학교 구역 안내 표지.",
  "Đám đông là màn che di động, khác tường xe cố định; phải chờ hành lang trống, nhìn phía sau trước khi nhập làn. Phương án an toàn đề xuất: Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "사람 무리는 움직이는 막으로, 고정된 차의 벽과 다릅니다. 길이 빌 때까지 기다리고, 차로에 들어가기 전에 뒤를 보세요. 제안하는 안전한 방법: 멈춰서 살피고, 보행자와 달리는 차에 양보하세요. 안전한 빈틈이 있을 때만 흐름에 들어가세요.",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường.":
    "물건 파는 수레나 시장 좌판이 키 작은 보행자를 가립니다. 오는 차는 길을 건너는 아이를 제때 볼 수 없습니다.",
  "Xe đẩy hàng và sạp chợ che kín trẻ nhỏ đang chuẩn bị băng đường. Người đi xe qua chợ không thấy trẻ, và trẻ cũng không thấy xe sau xe hàng. Đi thật chậm, nhìn cả hai bên xe hàng thì có thể dừng ngay khi trẻ xuất hiện.":
    "물건 수레와 시장 좌판이 길을 건너려는 어린아이를 완전히 가립니다. 시장을 지나는 운전자는 아이를 볼 수 없고, 아이도 수레 뒤의 차를 볼 수 없습니다. 아주 천천히 가며 수레 양쪽을 살피면 아이가 나타날 때 바로 멈출 수 있습니다.",
  "Đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát.": "시장에서 어린아이를 가리는 수레 옆을 속도를 조절하지 않고 지나가기.",
  "Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "속도를 아주 낮추고, 앞쪽과 수레 양쪽을 살피세요. 보행자에게 양보하고, 아이가 나타나면 바로 멈추세요.",
  "Bạn chạy ≈ 30 km/h qua chợ, đi sát xe đẩy hàng. Em nhỏ đứng khuất ngay trước xe đẩy bỗng chạy sang với mẹ. Xe đẩy cao hơn người đó nên bạn không hề thấy người đó, tới lúc người đó ló ra thì phanh không kịp.":
    "나는 시장을 ≈ 30 km/h로 달리며 수레 옆에 바짝 붙는다. 수레 바로 앞에 가려져 있던 어린아이가 갑자기 엄마에게 뛰어간다. 수레가 아이보다 높아 전혀 보이지 않았고, 나타났을 때는 브레이크가 늦다.",
  "Vào chợ, bạn giảm còn ≈ 8 km/h, đi cách xa xe đẩy hàng và nhìn cả hai bên. Em nhỏ chạy ra từ sau xe đẩy, bạn dừng lại kịp, chờ người đó sang hẳn với mẹ rồi mới đi tiếp.":
    "시장에 들어서며 나는 ≈ 8 km/h로 줄이고, 수레에서 멀리 떨어져 양쪽을 살핀다. 어린아이가 수레 뒤에서 뛰어나오지만 제때 멈추고, 엄마에게 다 간 뒤에 계속 간다.",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "물건 파는 수레나 시장 좌판이 키 작은 보행자를 가립니다. 오는 차는 길을 건너는 아이를 제때 볼 수 없습니다. 위험의 원인은 사람이 많은 곳에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “시장에서 어린아이를 가리는 수레 옆을 속도를 조절하지 않고 지나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/xe đạp gần chợ; trẻ em đi bộ xuất hiện sau xe đẩy.": "시장 근처의 오토바이나 자전거, 수레 뒤에서 나타나는 걷는 아이.",
  "Đường ven chợ, sạp hàng lấn sát lòng đường, lối ngang nhỏ.": "시장 옆 도로로, 좌판이 차도 가까이까지 나와 있고 좁은 옆길이 있습니다.",
  "Xe đẩy bán hàng cao; trẻ nhỏ từ sau sạp; xe máy đi ngang.": "높은 물건 수레, 좌판 뒤에서 나오는 어린아이, 옆을 지나는 오토바이.",
  "Giả định: Đông vào buổi sáng họp chợ, người đi bộ đổi hướng liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 아침 장이 서는 시간에 붐비고, 보행자가 계속 방향을 바꿉니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.224 nếu có vị trí qua đường; biển khu vực chợ/tốc độ theo thực tế.":
    "어울릴 수 있는 표지: 건너는 곳이 있으면 W.224. 시장 구역이나 속도 표지는 실제에 따릅니다.",
  "Hàng trên xe đẩy che cơ thể trẻ; tốc độ người đi bộ bất ngờ, nên giảm tốc từ trước khi tới sạp hàng khuất. Phương án an toàn đề xuất: Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "수레의 물건이 아이의 몸을 가립니다. 보행자는 갑자기 움직이므로, 가려진 좌판에 이르기 전부터 속도를 줄이세요. 제안하는 안전한 방법: 속도를 아주 낮추고, 앞쪽과 수레 양쪽을 살피세요. 보행자에게 양보하고, 아이가 나타나면 바로 멈추세요.",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn.":
    "학생이 자전거를 타고 보관소 정문에서 주차된 차 줄을 지나 나옵니다. 다른 차들이 좌우 시야를 가려 차로에 들어갈 때 충돌할 위험이 있습니다.",
  "Hàng xe đỗ ở cổng bãi trường che tầm nhìn trái phải ra đường. Người đạp xe ra không thấy xe trên đường chính, và xe đó cũng không thấy xe đạp đang ra. Dừng ở mép đường, nhìn hai hướng từ chỗ không bị che rồi nhường xe đường chính.":
    "학교 보관소 정문에 줄지어 주차된 차들이 도로 좌우의 시야를 가립니다. 자전거로 나오는 사람은 큰길의 차를 볼 수 없고, 그 차도 나오는 자전거를 볼 수 없습니다. 길가에서 멈춰, 가려지지 않는 곳에서 양쪽을 보고, 큰길 차에 양보하세요.",
  "Xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che.": "주차된 차에 가려진 채 학교 보관소 정문에서 큰길로 자전거를 타고 튀어나오기.",
  "Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "도로에 들어가기 전에 멈추고, 가려지지 않는 곳에서 양쪽을 보세요. 큰길의 차에 양보하세요.",
  "Tan học, bạn đạp xe từ bãi giữ xe ra đường mà không dừng lại. Hàng ô tô đỗ sát lề che kín phía bên trái: bạn không thấy xe máy đang tới, người đi xe máy cũng không thấy bạn. Bạn vừa ló ra thì hai xe đã sát nhau.":
    "하교 후, 나는 멈추지 않고 자전거로 보관소에서 도로로 나간다. 길가에 줄지어 주차된 자동차가 왼쪽을 완전히 가린다. 나는 다가오는 오토바이를 보지 못하고, 오토바이 운전자도 나를 보지 못한다. 막 나왔을 때 두 차는 이미 바짝 가깝다.",
  "Tới mép vỉa hè bạn dừng lại. Hàng ô tô đỗ còn che bên trái nên bạn nhích đầu xe từ từ tới chỗ nhìn rõ cả hai phía, thấy xe máy đang tới thì nhường. Xe máy qua hẳn, bạn mới ra đường và rẽ sát lề bên phải.":
    "인도 끝에서 나는 멈춘다. 줄지어 주차된 자동차가 아직 왼쪽을 가려, 양쪽이 잘 보이는 곳까지 천천히 앞으로 나가 오토바이가 오는 것을 보고 양보한다. 오토바이가 다 지나간 뒤 도로로 나가 오른쪽 길가로 붙어 돈다.",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "학생이 자전거를 타고 보관소 정문에서 주차된 차 줄을 지나 나옵니다. 다른 차들이 좌우 시야를 가려 차로에 들어갈 때 충돌할 위험이 있습니다. 위험의 원인은 사람이 많은 곳에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “주차된 차에 가려진 채 학교 보관소 정문에서 큰길로 자전거를 타고 튀어나오기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Học sinh đi xe đạp/xe đạp điện từ bãi xe trường ra đường chính.": "학교 보관소에서 큰길로 나오는 자전거나 전기자전거를 탄 학생.",
  "Cổng trường và lối bãi giữ xe, hai bên có hàng xe đang đỗ.": "학교 정문과 보관소 출입로로, 양쪽에 차가 줄지어 주차되어 있습니다.",
  "Xe đạp học sinh; xe máy/ô tô ngoài đường; hàng xe đỗ che trái phải.": "학생의 자전거, 도로의 오토바이나 자동차, 좌우를 가리는 주차 줄.",
  "Giả định: Đông vào giờ tan trường, học sinh xuất phát gần như cùng lúc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하교 시간에 붐비고 학생들이 거의 동시에 출발합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.225 gần trường; biển nhường đường hoặc R.122 nếu có tổ chức tại cổng.":
    "어울릴 수 있는 표지: 학교 근처에는 W.225, 정문에 설치되어 있다면 양보 표지 또는 R.122.",
  "Dừng trước mép đường để nhìn cả hai phía, không lao từ bãi xe qua hàng xe đỗ và nhập vào dòng đang chạy. Phương án an toàn đề xuất: Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "길가 앞에서 멈춰 양쪽을 보세요. 보관소에서 주차된 차 줄을 지나 튀어나와 달리는 흐름으로 들어가지 마세요. 제안하는 안전한 방법: 도로에 들어가기 전에 멈추고, 가려지지 않는 곳에서 양쪽을 보세요. 큰길의 차에 양보하세요.",
  "Hai xe máy đang tiến sát nhau cạnh cổng trường, nơi phụ huynh và xe đỗ dọc vỉa hè.":
    "학부모와 차가 인도를 따라 늘어선 학교 정문 옆에서 두 오토바이가 서로 가까워지고 있다.",
  "Đám đông ở điểm đón che hướng nhìn từ lề đường về phía xe đang tới.": "마중 장소의 사람들이 길가에서 오는 차를 보는 시야를 가린다.",
  "Một em nhỏ hiện ra cạnh xe đẩy nhiều màu ở bên phải, nhìn từ tay lái xe máy trong chợ.":
    "시장 안, 오토바이 핸들 너머로 오른쪽 알록달록한 수레 옆에 어린아이가 나타나는 것이 보인다.",
  "Xe đẩy cao che em nhỏ cho đến khi em bước ra lối xe máy đang đi.": "높은 수레가, 아이가 오토바이가 가는 길로 걸어 나올 때까지 아이를 가린다.",
  "Học sinh đạp xe tới mép cổng trường trong lúc xe máy chạy qua cạnh hai ô tô đỗ sát lề.":
    "학생이 자전거를 타고 학교 정문 끝에 이르렀을 때, 길가에 주차된 두 자동차 옆으로 오토바이가 지나간다.",
  "Hàng xe đỗ ngay cạnh cổng làm học sinh khó nhìn xe máy trên đường chính.": "정문 바로 옆에 주차된 차 줄 때문에 학생은 큰길의 오토바이를 보기 어렵다.",
};
export default dict;
