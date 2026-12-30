// Từ điển Thoát Điểm Mù – nhóm 19 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới.":
    "콤바인이 논 출입로에서 콘크리트 도로로 올라옵니다. 기계 몸체와 길가 나무벽 때문에 양쪽 모두 다가오는 오토바이를 보기 어렵습니다.",
  "Thân máy gặt lớn và hàng cây ven đường che hai phía đường khỏi người lái máy, đồng thời che máy gặt khỏi xe máy đang tới. Máy gặt lên đường mà không dừng nhìn thì xe máy gặp nó khi đã quá gần. Máy gặt cần dừng ở lối ra ruộng, nhìn hai hướng, nhờ người cảnh giới khi cần rồi mới lên đường.":
    "콤바인의 큰 몸체와 길가 나무가 도로 양쪽을 운전자에게서 가리고, 다가오는 오토바이에게서도 콤바인을 가립니다. 멈춰 보지 않고 도로로 올라오면 오토바이가 만날 때는 이미 너무 가깝습니다. 콤바인은 논 출구에 멈춰 양쪽을 보고, 필요하면 살펴 줄 사람을 둔 뒤 도로로 나와야 합니다.",
  "Máy gặt từ ruộng lên đường mà không nhìn hai phía.": "콤바인이 양쪽을 보지 않고 논에서 도로로 올라가기.",
  "Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "논 출구에 멈춰 도로 양쪽을 확인하고, 필요하면 살펴 줄 사람을 두세요. 안전할 때만 도로로 들어가세요.",
  "Bạn chạy khoảng 40 km/h trên đường bê tông giữa đồng. Hàng cây rậm ven đường che kín lối ruộng bên phải. Máy gặt từ ruộng lên đường mà không dừng, không nhìn hai phía. Khi giàn cắt ló ra khỏi hàng cây thì bạn đã ở quá gần, phanh không kịp.":
    "나는 들판 사이 콘크리트 도로를 약 40 km/h로 달린다. 길가의 빽빽한 나무가 오른쪽 논 출입로를 완전히 가린다. 콤바인이 멈추지도, 양쪽을 보지도 않고 도로로 올라온다. 수확부가 나무에서 튀어나왔을 때 나는 이미 너무 가까워 브레이크가 늦다.",
  "Người lái máy gặt dừng trong lối ra, chưa lấn ra mặt đường, và nhờ một người đứng ở mép đường quan sát hai phía. Bạn thấy người cảnh giới nên giảm còn khoảng 18 km/h rồi đi qua. Khi đường trống cả hai hướng, người cảnh giới mới vẫy cho máy gặt xi nhan trái, rẽ chậm lên đường.":
    "콤바인 운전자는 아직 도로로 나오지 않고 출구 안에 멈춰, 길가에서 양쪽을 살필 사람을 세운다. 나는 살피는 사람을 보고 약 18 km/h로 줄여 지나간다. 양쪽 도로가 모두 비자 그 사람이 손짓하고, 콤바인은 왼쪽 방향지시등을 켜고 천천히 도로로 돈다.",
  "Máy gặt đi từ lối ruộng ra phải nhường xe trên đường. Bạn chạy nhanh qua chỗ hàng cây che khuất cũng không đúng.":
    "논 출입로에서 나오는 콤바인은 도로의 차에 양보해야 합니다. 나무로 시야가 가려진 곳을 내가 빠르게 지나는 것도 옳지 않습니다.",
  "Người lái máy gặt nhường đường và báo hướng rẽ; bạn giảm tốc ở nơi tầm nhìn bị hạn chế.":
    "콤바인 운전자는 양보하고 도는 방향을 알립니다. 나는 시야가 제한된 곳에서 속도를 줄입니다.",
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: máy gặt từ ruộng lên đường mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "콤바인이 논 출입로에서 콘크리트 도로로 올라옵니다. 기계 몸체와 길가 나무벽 때문에 양쪽 모두 다가오는 오토바이를 보기 어렵습니다. 위험의 원인은 시골길에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “콤바인이 양쪽을 보지 않고 논에서 도로로 올라가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Máy gặt từ ruộng đi lên đường, xe máy bị cây hàng rào che.": "논에서 도로로 올라오는 콤바인, 줄지은 나무에 가려진 오토바이.",
  "Đường bê tông nông thôn nối lối nội đồng, hàng cây cao ở góc.": "들판 안길과 이어진 농촌 콘크리트 도로로, 모퉁이에 높은 나무가 늘어서 있습니다.",
  "Máy gặt đập liên hợp; xe máy trên đường chính; hàng cây, mương ruộng.": "콤바인, 큰길의 오토바이, 줄지은 나무, 논 도랑.",
  "Giả định: Thưa, tăng vào mùa thu hoạch khi máy nông nghiệp ra vào thường xuyên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 드물지만, 농기계가 자주 드나드는 수확철에는 늘어납니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.205/W.208 nếu là giao lộ được quản lý, biển cảnh báo máy nông nghiệp tùy nơi.":
    "어울릴 수 있는 표지: 관리되는 교차로라면 W.205/W.208. 농기계 주의표지는 장소에 따라 다릅니다.",
  "Máy gặt có bề ngang lớn và tốc độ ra đường thấp; nhìn kỹ lối ruộng, sẵn sàng nhường để tránh xung đột. Phương án an toàn đề xuất: Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "콤바인은 폭이 넓고 도로로 나오는 속도가 느립니다. 논 출입로를 잘 보고, 충돌을 피하도록 양보할 준비를 하세요. 제안하는 안전한 방법: 논 출구에 멈춰 도로 양쪽을 확인하고, 필요하면 살펴 줄 사람을 두세요. 안전할 때만 도로로 들어가세요.",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa.":
    "가축 떼가 목초지에서 도로를 건너는데, 나무나 흙더미에 가려 다가오는 오토바이가 멀리서 발견하지 못합니다.",
  "Hàng cây hoặc mô đất che đàn trâu bò đang qua đường khỏi người đi xe tới. Gia súc phản ứng khó đoán, nhất là khi bị còi hay xe lao tới. Giảm tốc, giữ khoảng cách với đàn và người chăn, sẵn sàng dừng chờ đàn đi qua.":
    "나무나 흙더미가 도로를 건너는 소 떼를 다가오는 사람에게서 가립니다. 가축의 반응은 예측하기 어렵고, 경적을 듣거나 차가 달려들면 더 그렇습니다. 속도를 줄이고, 무리와 돌보는 사람에게서 거리를 두고, 다 건널 때까지 멈춰 기다릴 준비를 하세요.",
  "Tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện.": "가축이 나타났을 때 속도를 올리거나 경적을 계속 울리기.",
  "Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "속도를 줄이고, 가축과 돌보는 사람에게서 거리를 두고, 멈출 준비를 하세요. 무리 옆을 비집고 지나가지 마세요.",
  "Bạn đi qua biển báo gia súc mà vẫn chạy khoảng 40 km/h. Bụi cây ven đường che đàn bò, tới gần bạn mới thấy con bò đầu đàn bước ra. Thay vì giảm tốc, bạn bấm còi liên tục và tăng tốc để qua trước. Con bò giật mình chạy vọt lên, bạn không tránh kịp.":
    "나는 가축 표지를 지나고도 약 40 km/h로 달린다. 길가 덤불이 소 떼를 가려, 가까이 가서야 앞장선 소가 나오는 것이 보인다. 속도를 줄이는 대신 경적을 계속 울리고 먼저 지나가려고 속도를 올린다. 소가 놀라 앞으로 뛰고 나는 피하지 못한다.",
  "Thấy biển báo gia súc, bạn giảm tốc và để ý hai bên đường. Khi con bò đầu đàn ló ra khỏi bụi cây, bạn dừng lại cách đàn bò khoảng 8 mét, không bấm còi thúc. Bạn chờ cả đàn và người chăn qua hết, rồi đi chậm qua vì có thể còn con đi sau.":
    "가축 표지를 보고, 나는 속도를 줄이고 길 양쪽을 살핀다. 앞장선 소가 덤불에서 나오면 소 떼에서 약 8미터 떨어져 멈추고, 재촉하는 경적을 울리지 않는다. 소 떼와 돌보는 사람이 모두 건너기를 기다린 뒤, 뒤따르는 소가 더 있을 수 있으므로 천천히 지나간다.",
  "Điều 32 khoản 1 là việc người chăn phải làm: quan sát và chỉ cho vật nuôi đi ngang qua đường khi đủ điều kiện an toàn.":
    "제32조 제1항은 가축을 돌보는 사람이 해야 할 일입니다. 살피고, 안전한 조건이 갖춰졌을 때만 가축이 도로를 건너게 해야 합니다.",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "가축 떼가 목초지에서 도로를 건너는데, 나무나 흙더미에 가려 다가오는 오토바이가 멀리서 발견하지 못합니다. 위험의 원인은 시골길에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “가축이 나타났을 때 속도를 올리거나 경적을 계속 울리기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy gặp đàn trâu bò từ phía sau bụi cây ven đường.": "길가 덤불 뒤에서 나온 소 떼를 만나는 오토바이.",
  "Đường quê ven đồng cỏ hoặc sát bãi chăn thả, cây bụi che lối đàn vật.": "풀밭이나 목초지 옆 시골길로, 덤불이 가축 길을 가립니다.",
  "Xe máy; bò/trâu và người chăn nếu có; bụi cây, mô đất.": "오토바이, 소나 물소, 있다면 돌보는 사람, 덤불, 흙더미.",
  "Giả định: Thưa, gia súc có thể bước ra bất ngờ theo từng đàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 드물며, 가축이 떼로 갑자기 나올 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.230 gia súc nếu đoạn thường có gia súc cắt đường.": "어울릴 수 있는 표지: 가축이 자주 건너는 구간이라면 가축 W.230.",
  "Gia súc không phản ứng như xe có đèn xi nhan; giảm tốc, giữ khoảng trống và không bấm còi liên tục làm vật hoảng sợ. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "가축은 방향지시등이 있는 차처럼 반응하지 않습니다. 속도를 줄이고, 공간을 남기고, 경적을 계속 울려 놀라게 하지 마세요. 제안하는 안전한 방법: 속도를 줄이고, 가축과 돌보는 사람에게서 거리를 두고, 멈출 준비를 하세요. 무리 옆을 비집고 지나가지 마세요.",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay.":
    "농업용 트레일러를 단 트랙터가 농촌 삼거리에서 크게 유턴합니다. 오토바이가 큰 바퀴 옆의 보이지 않는 곳과 도는 궤적으로 끼어듭니다.",
  "Máy kéo kéo rơ-moóc quay đầu rộng ở ngã ba, bánh lớn và thùng rơ-moóc che xe máy sát hông khỏi người lái. Xe máy chen vào đó nằm đúng trong quỹ đạo quay. Dừng ngoài bán kính quay và chờ máy kéo quay xong rồi đi tiếp.":
    "트레일러를 끄는 트랙터가 삼거리에서 크게 유턴하고, 큰 바퀴와 트레일러 짐칸이 바짝 붙은 오토바이를 운전자에게서 가립니다. 끼어든 오토바이는 바로 도는 궤적 안에 있습니다. 도는 범위 밖에 멈춰 트랙터가 다 돈 뒤 계속 가세요.",
  "Xe máy lách sát bánh máy kéo đang quay đầu.": "유턴하는 트랙터 바퀴 옆을 오토바이로 비집고 가기.",
  "Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.":
    "트랙터가 유턴하는 범위 밖에 멈춰, 동작을 마칠 때까지 기다린 뒤 계속 가세요.",
  "Máy kéo kéo rơ-moóc đi chậm phía trước, xi nhan trái để quay đầu ở ngã ba. Bạn không chờ mà lách lên bên trái, chạy sát bánh máy kéo. Chỗ đó người lái không nhìn thấy bạn. Máy kéo vừa đánh lái, đầu máy quét sang trái và ép trúng xe của bạn.":
    "앞에서 트레일러를 끄는 트랙터가 천천히 가며 삼거리에서 유턴하려고 왼쪽 방향지시등을 켠다. 나는 기다리지 않고 왼쪽으로 비집고 올라가 바퀴에 바짝 붙어 달린다. 그곳은 운전자가 볼 수 없다. 트랙터가 핸들을 꺾자마자 앞부분이 왼쪽으로 쓸고 와 내 오토바이를 친다.",
  "Thấy máy kéo xi nhan trái và đi chậm lại, bạn giảm tốc rồi dừng cách đuôi rơ-moóc hơn 7 mét, ngoài vòng quay của máy. Máy kéo vòng rộng qua khoảng sân ở ngã ba, rơ-moóc quét vào phía trong vòng quay. Bạn chờ cả máy kéo và rơ-moóc đi qua hẳn rồi mới đi tiếp.":
    "트랙터가 왼쪽 방향지시등을 켜고 느려지는 것을 보고, 나는 속도를 줄여 트레일러 뒤에서 7미터 넘게 떨어진, 도는 범위 밖에 멈춘다. 트랙터는 삼거리의 빈 터를 크게 돌고 트레일러는 안쪽으로 쓸고 지나간다. 트랙터와 트레일러가 모두 다 지나간 뒤에야 계속 간다.",
  "Điều 15 khoản 2, 3 là việc người lái máy kéo phải làm khi quay đầu: báo hướng rẽ, quan sát, chỉ quay khi không gây nguy hiểm.":
    "제15조 제2항·제3항은 트랙터 운전자가 유턴할 때 해야 할 일입니다. 도는 방향을 알리고, 살피고, 위험을 일으키지 않을 때만 돌아야 합니다.",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách sát bánh máy kéo đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "농업용 트레일러를 단 트랙터가 농촌 삼거리에서 크게 유턴합니다. 오토바이가 큰 바퀴 옆의 보이지 않는 곳과 도는 궤적으로 끼어듭니다. 위험의 원인은 시골길에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “유턴하는 트랙터 바퀴 옆을 오토바이로 비집고 가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy sát hông máy kéo hoặc rơ-moóc nông nghiệp đang quay đầu.": "유턴하는 트랙터나 농업용 트레일러 옆에 바짝 붙은 오토바이.",
  "Ngã ba đường nông thôn hẹp, máy kéo phải quay đầu rộng.": "좁은 농촌 삼거리로, 트랙터가 크게 유턴해야 합니다.",
  "Máy kéo, rơ-moóc kéo nông sản; xe máy đi sát góc trong.": "트랙터, 농산물을 끄는 트레일러, 안쪽 모퉁이에 바짝 붙은 오토바이.",
  "Giả định: Vừa/thấp, xung đột chủ yếu vào mùa vận chuyển nông sản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 적거나 보통이며, 충돌은 주로 농산물을 나르는 철에 생깁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.205 tại giao lộ không ưu tiên nếu phù hợp; biển hạn chế máy kéo nếu có.":
    "어울릴 수 있는 표지: 알맞다면 우선이 아닌 교차로에 W.205. 있다면 트랙터 제한 표지.",
  "Bánh lớn và đuôi rơ-moóc quét góc rộng; không luồn bên trong quỹ đạo quay đầu dù máy kéo chạy rất chậm. Phương án an toàn đề xuất: Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.":
    "큰 바퀴와 트레일러 뒷부분은 넓은 각도를 쓸고 갑니다. 트랙터가 아주 느려도 유턴 궤적 안쪽으로 비집고 가지 마세요. 제안하는 안전한 방법: 트랙터가 유턴하는 범위 밖에 멈춰, 동작을 마칠 때까지 기다린 뒤 계속 가세요.",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới.":
    "아이가 논이나 과수원 사이 길에서 도로로 뛰어나오는데, 나무 울타리에 가려 오는 사람에게 보이지 않습니다.",
  "Hàng rào cây xanh che lối nhỏ giữa vườn khỏi người đi xe trên đường, và che xe khỏi đứa trẻ đang chạy ra. Trẻ lao ra thì hai bên chỉ thấy nhau khi đã sát. Dừng ở mép lối nhỏ, nhìn hai phía từ chỗ nhìn rõ rồi mới qua đường.":
    "나무 울타리가 과수원 사이 작은 길을 도로의 운전자에게서 가리고, 뛰어나오는 아이에게서 차를 가립니다. 아이가 튀어나오면 서로 아주 가까워서야 보입니다. 작은 길 끝에 멈춰 잘 보이는 곳에서 양쪽을 본 뒤 건너세요.",
  "Trẻ lao từ lối nhỏ ra đường mà không dừng quan sát.": "아이가 멈춰 살피지 않고 작은 길에서 도로로 튀어나가기.",
  "Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "작은 길 끝에 멈춰 잘 보이는 곳에서 양쪽을 보세요. 나이에 맞는 안내에 따라 길을 건너세요.",
  "Bạn chạy một mạch từ lối nhỏ trong vườn ra đường mà không dừng lại nhìn. Hai hàng rào cây cao hơn đầu bạn nên bạn không thấy xe máy, người lái xe cũng không thấy bạn. Bạn vừa ra khỏi hàng rào thì xe máy đã tới rất gần, phanh không kịp.":
    "나는 과수원 작은 길에서 멈춰 보지 않고 단숨에 도로로 뛰어나간다. 양쪽 나무 울타리가 내 키보다 높아 오토바이가 보이지 않고, 운전자도 나를 보지 못한다. 울타리를 벗어나자 오토바이는 이미 아주 가까워 브레이크가 늦다.",
  "Người lớn dắt tay bạn đi ra. Cả hai dừng ở lề đường phía ngoài hàng rào, nơi nhìn rõ hai phía. Một xe máy đang tới nên hai người đứng chờ xe qua. Đường trống, người lớn giơ tay báo hiệu rồi dắt bạn đi bộ thẳng qua, không chạy. Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt.":
    "어른이 내 손을 잡고 나온다. 둘은 울타리 밖 길가, 양쪽이 잘 보이는 곳에 멈춘다. 오토바이가 오고 있어 지나갈 때까지 서서 기다린다. 길이 비자 어른이 손을 들어 알리고, 뛰지 않고 나를 데리고 곧장 걸어 건넌다. 7세 미만 어린이가 길을 건널 때는 어른이 이끌어 주어야 한다.",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: trẻ lao từ lối nhỏ ra đường mà không dừng quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "아이가 논이나 과수원 사이 길에서 도로로 뛰어나오는데, 나무 울타리에 가려 오는 사람에게 보이지 않습니다. 위험의 원인은 시골길에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “아이가 멈춰 살피지 않고 작은 길에서 도로로 튀어나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Trẻ nhỏ đi bộ chạy từ vườn ra, xe máy di chuyển trên đường quê.": "어린아이가 과수원에서 뛰어나오고, 오토바이가 시골길을 가고 있습니다.",
  "Đường bê tông cạnh vườn cây, lối nhỏ bị hàng rào cây xanh che kín.": "과수원 옆 콘크리트 도로로, 작은 길이 나무 울타리에 완전히 가려져 있습니다.",
  "Trẻ chạy ra từ lối vườn; xe máy trên đường; cây bụi ở góc.": "과수원 길에서 뛰어나오는 아이, 도로의 오토바이, 모퉁이의 덤불.",
  "Giả định: Ít xe vào buổi trưa/chiều, trẻ có thể xuất hiện không dự báo. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 낮이나 오후에는 차가 적고, 아이가 예고 없이 나타날 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.225 nếu gần trường/nơi thường có trẻ qua; không tự cắm biển cho mọi lối vườn.":
    "어울릴 수 있는 표지: 학교나 아이가 자주 건너는 곳 가까이면 W.225. 모든 과수원 길에 함부로 표지를 세우지 마세요.",
  "Vật che là cây xanh và trẻ thấp, không phải ô tô; xe máy cần chú ý khe mở trong hàng rào dọc đường. Phương án an toàn đề xuất: Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "가리는 것은 나무이고 아이는 키가 작으며, 자동차가 아닙니다. 오토바이 운전자는 길가 울타리의 틈을 살펴야 합니다. 제안하는 안전한 방법: 작은 길 끝에 멈춰 잘 보이는 곳에서 양쪽을 보세요. 나이에 맞는 안내에 따라 길을 건너세요.",
  "Máy gặt đỏ nhô bộ phận cắt ra từ khe hàng cây ngay trước hướng đi của xe máy trên đường làng.":
    "마을 길을 가는 오토바이 바로 앞에, 줄지은 나무 틈에서 빨간 콤바인의 수확부가 튀어나온다.",
  "Máy gặt ló ra từ khe hàng cây cạnh đường.": "길가 나무 틈에서 콤바인이 나타난다.",
  "Hai con bò vừa ló sau hàng cây, con đầu đàn bước xuống mép đường trước xe máy đang đến.":
    "소 두 마리가 나무 뒤에서 막 나오고, 앞장선 소가 다가오는 오토바이 앞 길가로 내려선다.",
  "Bò đầu đàn bước ra đường từ bên hàng cây.": "앞장선 소가 나무 옆에서 도로로 나온다.",
  "Xe máy trong vùng đỏ bên trái rơ-moóc chở hàng của máy kéo khi đi qua ngã ba đường đồng.":
    "들판 삼거리를 지날 때, 오토바이가 트랙터의 짐 실은 트레일러 왼쪽 빨간 구역에 있다.",
  "Xe máy ở sát vùng mù cạnh rơ-moóc máy kéo.": "오토바이가 트랙터 트레일러 옆 사각지대에 바짝 붙어 있다.",
  "Trẻ nhỏ vừa ra từ khe hàng cây, đứng trên phần đường có xe máy màu cam đang tiến tới từ bên trái.":
    "어린아이가 막 나무 틈에서 나와, 주황색 오토바이가 왼쪽에서 다가오는 도로 위에 서 있다.",
  "Trẻ nhỏ ra từ khe hàng cây trước xe máy.": "어린아이가 오토바이 앞 나무 틈에서 나온다.",
};
export default dict;
