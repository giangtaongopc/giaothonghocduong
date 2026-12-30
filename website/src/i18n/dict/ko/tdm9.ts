// Từ điển Thoát Điểm Mù – nhóm 9 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới.":
    "앞 트럭의 차체가 맞은편 차로를 완전히 가립니다. 오토바이가 앞지르려고 나가자마자 마주 오는 자동차를 만납니다.",
  "Thân xe tải phía trước che kín làn ngược chiều. Người lấn làn để vượt chỉ thấy ô tô đối diện khi đã ra giữa đường, lúc đó không còn đường lui. Giữ khoảng cách sau xe tải và chỉ vượt ở đoạn được phép, khi nhìn rõ làn đối diện.":
    "앞 트럭의 차체가 맞은편 차로를 완전히 가립니다. 앞지르려고 나간 사람은 도로 가운데에 이르러서야 맞은편 자동차를 보고, 그때는 되돌아갈 길이 없습니다. 트럭 뒤에서 거리를 두고, 앞지르기가 허용되고 맞은편 차로가 잘 보이는 구간에서만 앞지르세요.",
  "Vượt xe tải khi không quan sát được xe đối diện.": "맞은편 차가 보이지 않는데 트럭 앞지르기.",
  "Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "트럭 짐칸이 시야를 가릴 때는 앞지르지 마세요. 거리를 두고, 허용된 곳에서 안전한 조건일 때만 앞지르세요.",
  "Bạn bám sát đuôi xe tải chỉ còn 5 m – thùng xe che kín làn ngược chiều, bạn cũng nằm trong vùng tài xế xe tải không thấy. Sốt ruột, bạn xi nhan trái rồi lấn ngay sang làn ngược chiều để vượt. Ô tô đang tới chỉ hiện ra khi bạn đã ra giữa đường, ngang hông xe tải – không còn chỗ lùi.":
    "나는 트럭 뒤에 겨우 5 m만 두고 바짝 붙는다. 짐칸이 맞은편 차로를 완전히 가리고, 나도 트럭 운전자가 볼 수 없는 구역에 있다. 조급해진 나는 왼쪽 방향지시등을 켜고 바로 맞은편 차로로 나가 앞지른다. 마주 오는 자동차는 내가 이미 도로 가운데, 트럭 옆에 있을 때에야 나타난다. 물러설 곳이 없다.",
  "Bạn lùi xa xe tải 20 m và đi lệch về bên trái trong làn của mình để nhìn dọc hông xe tải: thấy ô tô ngược chiều đang tới nên chờ. Ô tô qua hẳn, đường phía trước trống – bạn bấm còi, xi nhan trái, quay đầu quan sát rồi mới vượt. Xe tải giảm tốc, xi nhan phải cho bạn vượt; vượt qua đầu xe tải đủ xa bạn mới xi nhan phải trở về làn.":
    "나는 트럭에서 20 m 물러나 내 차로 왼쪽으로 붙어 트럭 옆을 따라 내다본다. 맞은편 자동차가 오는 것을 보고 기다린다. 자동차가 다 지나가고 앞길이 비자, 경적을 울리고 왼쪽 방향지시등을 켜고 고개를 돌려 살핀 뒤 앞지른다. 트럭은 속도를 줄이고 오른쪽 신호를 켜 먼저 가게 해 준다. 트럭 앞을 충분히 지난 뒤 오른쪽 방향지시등을 켜고 차로로 돌아온다.",
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe tải khi không quan sát được xe đối diện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "앞 트럭의 차체가 맞은편 차로를 완전히 가립니다. 오토바이가 앞지르려고 나가자마자 마주 오는 자동차를 만납니다. 위험의 원인은 달리는 차가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “맞은편 차가 보이지 않는데 트럭 앞지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy vượt xe tải, ô tô ngược chiều đi phía sau thân tải.": "트럭을 앞지르는 오토바이, 트럭 차체 뒤에 가려진 맞은편 자동차.",
  "Đường hai chiều không có dải phân cách cứng, xe tải chạy chậm.": "단단한 중앙분리대가 없는 양방향 도로에서 트럭이 천천히 달립니다.",
  "Xe tải lớn cùng chiều; xe máy phía sau muốn vượt; ô tô ở làn đối diện.": "같은 방향의 큰 트럭, 앞지르려는 뒤쪽 오토바이, 맞은편 차로의 자동차.",
  "Giả định: Trung bình; xe tải che dòng ngược chiều ngay khi người lái định vượt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 운전자가 앞지르려는 바로 그때 트럭이 맞은편 흐름을 가립니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển cấm vượt P.125 nếu áp dụng; vạch tim liền/đứt theo hiện trường.":
    "어울릴 수 있는 표지: 적용된다면 앞지르기 금지 표지 P.125. 중앙선의 실선이나 점선은 현장에 따릅니다.",
  "Thân xe tải che xe ngược chiều; phải bỏ ý định vượt khi không quan sát trọn quãng đường đối diện đủ an toàn. Phương án an toàn đề xuất: Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "트럭 차체가 맞은편 차를 가립니다. 안전할 만큼 맞은편 구간 전체를 볼 수 없으면 앞지르기를 포기해야 합니다. 제안하는 안전한 방법: 트럭 짐칸이 시야를 가릴 때는 앞지르지 마세요. 거리를 두고, 허용된 곳에서 안전한 조건일 때만 앞지르세요.",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất.":
    "한 차로의 자동차가 멈춰 횡단보도를 건너는 사람에게 양보합니다. 옆 차로의 오토바이나 자동차는 서 있는 차에 가려진 보행자를 볼 수 없습니다.",
  "Ô tô dừng nhường ở làn gần che người đi bộ khỏi xe đang chạy ở làn bên cạnh. Người đi bộ thấy một xe dừng nên tưởng mọi làn đều dừng, trong khi xe làn kế bên không thấy họ. Dừng lại ở mép xe đang nhường, nhìn từng làn rồi mới đi tiếp.":
    "가까운 차로에서 양보하려고 멈춘 자동차가 옆 차로를 달리는 차에게서 보행자를 가립니다. 보행자는 한 대가 멈춘 것을 보고 모든 차로가 멈췄다고 생각하지만, 옆 차로의 차는 보지 못합니다. 양보하는 차의 끝에서 멈춰 차로마다 살핀 뒤 계속 가세요.",
  "Thấy xe làn gần đã nhường nên đi ngay qua làn kế bên.": "가까운 차로의 차가 양보했다고 옆 차로까지 바로 건너기.",
  "Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "차로마다 따로 멈춰 확인하세요. 관련된 모든 차로의 차가 분명히 보이고 안전할 때만 건너세요.",
  "Bạn chờ ở mép vỉa hè, thấy ô tô làn trong dừng lại trước vạch để nhường nên đi thẳng một mạch qua đầu ô tô. Thân ô tô gầm cao che bạn khỏi người lái xe máy đang chạy ở làn xe máy bên cạnh – và che xe máy khỏi bạn. Bước ra khỏi đầu ô tô là gặp xe máy, không kịp tránh.":
    "나는 인도 끝에서 기다리다가, 안쪽 차로의 자동차가 선 앞에 멈춰 양보하는 것을 보고 자동차 앞을 한 번에 지나간다. 차체가 높은 자동차가 옆 오토바이 차로를 달리는 운전자에게서 나를 가리고, 나에게서도 오토바이를 가린다. 자동차 앞을 벗어나자마자 오토바이를 만나 피할 수 없다.",
  "Ô tô dừng nhường, bạn đi qua đầu ô tô nhưng dừng lại ở mép thân xe, nhìn sang làn xe máy. Xe máy thấy bạn ló ra nên giảm tốc; bạn chờ xe máy qua hẳn rồi mới đi tiếp sang vỉa hè.":
    "자동차가 멈춰 양보한다. 나는 자동차 앞을 지나다가 차체 끝에서 멈춰 오토바이 차로를 본다. 오토바이는 내가 나타난 것을 보고 속도를 줄이고, 나는 오토바이가 다 지나간 뒤 인도까지 건너간다.",
  "Bạn đi trên vạch dành cho người đi bộ nên không sai luật. Khoản dưới đây là trách nhiệm của người đi xe máy: phải quan sát, giảm tốc độ hoặc dừng lại. Dù vậy, bạn vẫn nên dừng nhìn từng làn để tự bảo vệ mình.":
    "나는 횡단보도로 걷고 있으므로 법을 어긴 것이 아닙니다. 아래 항은 오토바이 운전자의 책임으로, 살피고 속도를 줄이거나 멈춰야 합니다. 그래도 스스로를 지키려면 멈춰서 차로마다 살피는 것이 좋습니다.",
  "Khoản này là trách nhiệm của người đi xe máy. Bạn dừng nhìn từng làn là để tự bảo vệ mình.":
    "이 항은 오토바이 운전자의 책임입니다. 내가 멈춰 차로마다 보는 것은 스스로를 지키기 위해서입니다.",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe làn gần đã nhường nên đi ngay qua làn kế bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "한 차로의 자동차가 멈춰 횡단보도를 건너는 사람에게 양보합니다. 옆 차로의 오토바이나 자동차는 서 있는 차에 가려진 보행자를 볼 수 없습니다. 위험의 원인은 달리는 차가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “가까운 차로의 차가 양보했다고 옆 차로까지 바로 건너기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô/xe máy đi làn kế bên xe đang nhường; người đi bộ qua vạch.": "양보하는 차 옆 차로를 달리는 자동차나 오토바이, 횡단보도를 건너는 보행자.",
  "Đường phố nhiều làn cùng chiều có vạch người đi bộ qua đường.": "같은 방향으로 여러 차로가 있고 횡단보도가 있는 거리.",
  "Ô tô ở một làn dừng nhường; người đi bộ phía trước; xe máy làn kế bên tiếp tục chạy.":
    "한 차로에서 멈춰 양보하는 자동차, 그 앞의 보행자, 계속 달리는 옆 차로의 오토바이.",
  "Giả định: Đông người qua đường vào giờ học, xe trên nhiều làn liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 등하교 시간에 건너는 사람이 많고, 여러 차로에 차가 이어집니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.224, I.423a/b và vạch 7.3 nếu bố trí lối qua đường.":
    "어울릴 수 있는 표지: 건너는 곳이 설치되어 있으면 W.224, I.423a/b와 노면 표시 7.3.",
  "Một làn dừng có thể che người đã bước vào vạch; xe làn bên phải giảm tốc/dừng để bảo đảm an toàn, không lách vượt qua vạch. Phương án an toàn đề xuất: Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "한 차로가 멈추면 이미 횡단보도에 들어선 사람이 가려질 수 있습니다. 오른쪽 차로의 차는 안전을 위해 속도를 줄이거나 멈추고, 횡단보도를 비켜 앞지르지 마세요. 제안하는 안전한 방법: 차로마다 따로 멈춰 확인하세요. 관련된 모든 차로의 차가 분명히 보이고 안전할 때만 건너세요.",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn.":
    "오토바이가 큰 트럭 뒤에 바짝 붙어 앞쪽 시야가 막혀 있습니다. 트럭이 방향을 바꾸면 장애물이나 서 있는 차가 너무 늦게 드러납니다.",
  "Xe tải lớn phía trước che toàn bộ đoạn đường trước mặt. Khi xe tải tránh sang bên, vật cản hay đoàn xe đang dừng hiện ra quá gần để phanh kịp. Lùi xa khỏi xe tải giúp nhìn được qua bên hông nó và có đủ quãng để dừng mà không phải đánh lái gấp.":
    "앞의 큰 트럭이 눈앞의 도로를 모두 가립니다. 트럭이 옆으로 비키면 장애물이나 서 있는 차들이 너무 가까이 나타나 브레이크가 늦습니다. 트럭에서 멀리 물러나면 옆으로 앞을 볼 수 있고, 급히 핸들을 꺾지 않고 멈출 거리도 충분합니다.",
  "Bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt.": "트럭에 바짝 붙어 앞의 장애물이나 차들을 보지 못하기.",
  "Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.":
    "살필 수 있게 간격을 넓히고 속도를 줄이세요. 막 드러난 장애물을 피하려고 갑자기 앞지르지 마세요.",
  "Bạn bám sát đuôi xe tải, khoảng cách chưa tới 1 giây – thùng xe tải che hết đoạn đường phía trước. Xe tải bất ngờ đánh lái lấn trái tránh một ô tô chết máy. Ô tô hỏng đã nháy đèn khẩn cấp và đặt biển cảnh báo phía sau, nhưng bạn bị xe tải che nên không thấy kịp; xe tải vừa dịch sang thì chiếc ô tô hiện ra ngay trước mặt bạn, phanh không kịp.":
    "나는 트럭 뒤에 1초도 안 되는 간격으로 바짝 붙는다. 트럭 짐칸이 앞길을 모두 가린다. 트럭이 고장 난 자동차를 피해 갑자기 왼쪽으로 핸들을 꺾는다. 고장 난 차는 비상등을 켜고 뒤에 경고판을 세웠지만, 나는 트럭에 가려 제때 보지 못한다. 트럭이 비키자마자 자동차가 눈앞에 나타나 브레이크가 늦는다.",
  "Bạn giữ khoảng cách khoảng 2 giây (gần 30 m) sau xe tải. Xe tải tránh sang là bạn thấy ngay ô tô chết máy còn ở xa, đang nháy đèn khẩn cấp, phía sau có biển cảnh báo: giảm tốc còn 15 km/h, xi nhan trái, quay đầu quan sát rồi lách sang nửa trái làn của mình đi qua, sau đó xi nhan phải trở về.":
    "나는 트럭 뒤에서 약 2초(30 m 가까이) 간격을 둔다. 트럭이 비키자 아직 멀리 있는 고장 난 자동차가 바로 보인다. 비상등이 깜빡이고 뒤에 경고판이 있다. 15 km/h로 줄이고, 왼쪽 방향지시등을 켜고, 고개를 돌려 살핀 뒤 내 차로 왼쪽 절반으로 지나가고, 오른쪽 방향지시등을 켜고 돌아온다.",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 큰 트럭 뒤에 바짝 붙어 앞쪽 시야가 막혀 있습니다. 트럭이 방향을 바꾸면 장애물이나 서 있는 차가 너무 늦게 드러납니다. 위험의 원인은 달리는 차가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “트럭에 바짝 붙어 앞의 장애물이나 차들을 보지 못하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy bám sát xe tải lớn, không thấy xe dừng/vật cản phía trước.": "큰 트럭에 바짝 붙어 앞에 서 있는 차나 장애물을 보지 못하는 오토바이.",
  "Đường đô thị hoặc quốc lộ, hai xe chạy cùng chiều nối đuôi.": "도시 도로나 국도에서 두 차가 같은 방향으로 앞뒤로 달립니다.",
  "Xe tải phía trước; xe máy bám sát; vật cản hay xe dừng đột ngột lộ ra.": "앞의 트럭, 바짝 붙은 오토바이, 갑자기 드러나는 장애물이나 서 있는 차.",
  "Giả định: Trung bình, tốc độ đều rồi thay đổi đột ngột khi tải tránh vật cản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 일정한 속도로 가다가 트럭이 장애물을 피할 때 갑자기 바뀝니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: P.127 và biển cảnh báo vật cản chỉ khi thực địa có; quy tắc khoảng cách mới là trọng tâm.":
    "어울릴 수 있는 표지: P.127과 장애물 주의표지는 현장에 있을 때만. 핵심은 안전거리 규칙입니다.",
  "Khoảng bám quá gần cắt mất đường nhìn và cự ly phanh; tạo đủ khoảng cách để tự nhìn thấy mặt đường phía trước. Phương án an toàn đề xuất: Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.":
    "너무 가까이 붙으면 시야와 제동거리를 모두 잃습니다. 앞쪽 노면을 스스로 볼 수 있을 만큼 거리를 두세요. 제안하는 안전한 방법: 살필 수 있게 간격을 넓히고 속도를 줄이세요. 막 드러난 장애물을 피하려고 갑자기 앞지르지 마세요.",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ.":
    "오토바이가 높은 버스 뒤에 바짝 붙어 교차로 신호등을 보지 못하고, 버스가 속도를 바꿀 때 늦게 반응합니다.",
  "Xe buýt cao chạy phía trước che đèn tín hiệu ở giao lộ. Người bám sát phía sau không biết đèn đang đỏ hay xanh, chỉ còn cách đi theo xe buýt. Giảm tốc, giãn khoảng cách để nhìn thấy đèn rồi mới quyết định có vào giao lộ hay không.":
    "앞에서 달리는 높은 버스가 교차로 신호등을 가립니다. 바짝 뒤따르는 사람은 빨간불인지 초록불인지 모르고 버스를 따라갈 수밖에 없습니다. 속도를 줄이고 간격을 벌려 신호등을 본 뒤, 교차로에 들어갈지 정하세요.",
  "Vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu.": "버스에 신호등이 가려졌는데 신호를 확인하지 않고 교차로 지나가기.",
  "Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "속도를 줄이고 알맞은 위치에서 신호를 살피세요. 갈 수 있는지 확인하기 전에는 교차로에 들어가지 마세요.",
  "Xe buýt giảm tốc khi tới ngã tư và qua vạch lúc đèn xanh. Bạn chạy phía sau, không thấy cột đèn nhưng thấy xe buýt vẫn đi nên tưởng còn đèn xanh, cứ chạy đều áp sát đuôi xe: từ khoảng 33 m chỉ còn khoảng 8 m. Thân xe buýt cao che kín cột đèn: đèn đã chuyển vàng mà bạn không biết. Khi cột đèn lộ ra thì đèn vàng sắp hết, bạn chỉ còn cách vạch khoảng 11 m – không dừng kịp – và qua vạch khi đèn đã đỏ, đúng lúc ô tô bên trái được đèn xanh chạy tới.":
    "버스가 사거리에서 속도를 줄이고 초록불에 정지선을 지난다. 뒤의 나는 신호등을 볼 수 없지만 버스가 계속 가니 아직 초록불이라고 생각하고 같은 속도로 버스 뒤에 다가간다. 약 33 m이던 간격이 약 8 m가 된다. 높은 버스가 신호등을 완전히 가려, 이미 노란불로 바뀐 것을 모른다. 신호등이 보였을 때는 노란불이 거의 끝나고 정지선까지 약 11 m뿐이다. 멈추지 못하고 빨간불에 선을 넘는 순간, 왼쪽 자동차가 초록불을 받아 달려온다.",
  "Bạn giữ khoảng cách khoảng 3 giây sau xe buýt và đi lệch về bên phải trong làn nên nhìn thấy cột đèn. Xe buýt qua vạch lúc đèn xanh; đèn chuyển vàng khi bạn còn xa vạch: bạn giảm tốc, dừng trước vạch dừng, chờ hết đèn đỏ. Đèn xanh, bạn quay đầu nhìn hai phía rồi mới đi.":
    "나는 버스 뒤에서 약 3초 간격을 두고 차로 오른쪽으로 붙어 달려 신호등을 본다. 버스는 초록불에 선을 지난다. 내가 아직 선에서 멀 때 노란불로 바뀐다. 나는 속도를 줄여 정지선 앞에 멈추고 빨간불이 끝나기를 기다린다. 초록불이 되면 고개를 돌려 양쪽을 본 뒤에 간다.",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 높은 버스 뒤에 바짝 붙어 교차로 신호등을 보지 못하고, 버스가 속도를 바꿀 때 늦게 반응합니다. 위험의 원인은 달리는 차가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “버스에 신호등이 가려졌는데 신호를 확인하지 않고 교차로 지나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy ở sau xe lớn chuyển hướng; ô tô đi từ nhánh khuất.": "방향을 바꾸는 큰 차 뒤의 오토바이, 가려진 샛길에서 오는 자동차.",
  "Nút giao đường chính và đường nhánh có xe lớn vừa đi qua.": "큰 차가 막 지나간, 큰길과 샛길이 만나는 교차로.",
  "Xe tải hoặc xe buýt đi trước che khu vực giao lộ; xe máy phía sau; ô tô từ bên cạnh.":
    "앞에서 교차로를 가리는 트럭이나 버스, 뒤의 오토바이, 옆에서 오는 자동차.",
  "Giả định: Trung bình, phương tiện nối đuôi qua nút giao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 차들이 잇따라 교차로를 지납니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.205, W.208, R.122 hay đèn tín hiệu tùy tổ chức giao thông cụ thể.":
    "어울릴 수 있는 표지: 구체적인 교통 체계에 따라 W.205, W.208, R.122 또는 신호등.",
  "Đừng lấy việc xe lớn phía trước đã đi qua làm bằng chứng giao lộ trống; nhìn lại cả hai phía trước khi tự đi qua. Phương án an toàn đề xuất: Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "앞의 큰 차가 지나갔다는 것을 교차로가 비었다는 증거로 삼지 마세요. 직접 지나가기 전에 양쪽을 다시 살피세요. 제안하는 안전한 방법: 속도를 줄이고 알맞은 위치에서 신호를 살피세요. 갈 수 있는지 확인하기 전에는 교차로에 들어가지 마세요.",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối.":
    "오토바이가 버스나 트럭 뒤에서 교차로로 나옵니다. 회전하는 자동차의 운전자는 마지막 순간까지 오토바이를 볼 수 없습니다.",
  "Xe buýt hoặc xe tải lớn che xe máy khỏi tài xế ô tô đang rẽ, và che ô tô khỏi người đi xe máy. Xe máy vừa lộ ra từ hông xe lớn đã cắt ngay qua đầu ô tô. Giảm tốc khi ra khỏi hông xe lớn, nhìn rõ rồi nhường xe có quyền đi trước.":
    "큰 버스나 트럭이 회전하는 자동차 운전자에게서 오토바이를 가리고, 오토바이 운전자에게서도 자동차를 가립니다. 오토바이는 큰 차 옆에서 나오자마자 자동차 앞을 가로지릅니다. 큰 차 옆에서 나올 때는 속도를 줄이고, 잘 살핀 뒤, 먼저 갈 권리가 있는 차에 양보하세요.",
  "Cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này.": "큰 차 옆에서 막 드러나자마자 그 앞을 가로지르기.",
  "Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.":
    "충분히 잘 보이는 자리까지 기다리고, 속도를 줄이고, 우선권이 있는 도로를 달리는 차에 양보하세요.",
  "Xe buýt đi làn ô tô chậm lại rồi dừng ở đầu ngã tư để nhường ô tô ngược chiều đang bật xi nhan rẽ trái. Bạn đi làn xe máy bên phải, thấy xe buýt dừng liền giữ nguyên 30 km/h vượt lên dọc hông xe. Thân xe buýt che kín: tài xế ô tô không thấy bạn, bạn cũng không thấy ô tô đang cắt ngang trước đầu xe buýt. Bạn vừa ló ra khỏi đầu xe buýt thì ô tô đã ở ngay trước mặt.":
    "자동차 차로의 버스가 속도를 줄이다가 사거리 입구에 멈춰, 왼쪽 방향지시등을 켠 맞은편 자동차에 양보한다. 오른쪽 오토바이 차로의 나는 버스가 멈춘 것을 보고도 30 km/h 그대로 버스 옆을 지나 앞지른다. 버스가 완전히 가려 자동차 운전자는 나를 보지 못하고, 나도 버스 앞을 가로지르는 자동차를 보지 못한다. 버스 앞으로 나오자마자 자동차가 눈앞에 있다.",
  "Xe buýt dừng ở đầu ngã tư mà phía trước trống – dấu hiệu đang có xe cắt ngang mà bạn không nhìn thấy. Bạn giảm tốc, dừng ngang đuôi xe buýt, không vượt lên. Ô tô rẽ xong, xe buýt đi tiếp; bạn quay đầu nhìn hai bên đường ngang rồi mới đi.":
    "버스가 사거리 입구에 멈췄는데 앞은 비어 있다. 내가 볼 수 없는 차가 가로지르고 있다는 표시다. 나는 속도를 줄여 앞지르지 않고 버스 뒷부분 옆에 멈춘다. 자동차가 다 돌고 버스가 가면, 나는 고개를 돌려 가로지르는 길 양쪽을 본 뒤 간다.",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 버스나 트럭 뒤에서 교차로로 나옵니다. 회전하는 자동차의 운전자는 마지막 순간까지 오토바이를 볼 수 없습니다. 위험의 원인은 달리는 차가 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “큰 차 옆에서 막 드러나자마자 그 앞을 가로지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy từ sau xe buýt/xe tải xuất hiện trước ô tô đang rẽ.": "버스나 트럭 뒤에서 회전하는 자동차 앞으로 나타나는 오토바이.",
  "Ngã tư đông xe, ô tô rẽ còn xe buýt hoặc xe tải lớn đang đi ngang.": "붐비는 사거리에서 버스나 큰 트럭이 지나가는 동안 자동차가 회전합니다.",
  "Ô tô chuẩn bị rẽ; xe buýt/xe tải che xe máy cùng chiều phía sau.": "회전하려는 자동차, 뒤에서 같은 방향으로 오는 오토바이를 가리는 버스나 트럭.",
  "Giả định: Trung bình đến đông, các luồng đan xen tạo che khuất di động. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통에서 많은 편. 흐름이 뒤섞여 움직이는 가림이 생깁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng rẽ và biển ưu tiên theo hiện trường.":
    "어울릴 수 있는 표지: 신호등, 회전 방향 표시, 우선 표지는 현장에 따릅니다.",
  "Không rẽ theo khoảng trống giả phía sau xe lớn; chờ quan sát hết luồng xe máy bị che sau thân phương tiện lớn. Phương án an toàn đề xuất: Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.":
    "큰 차 뒤의 가짜 빈틈으로 회전하지 마세요. 큰 차체에 가려진 오토바이 흐름을 모두 살필 때까지 기다리세요. 제안하는 안전한 방법: 충분히 잘 보이는 자리까지 기다리고, 속도를 줄이고, 우선권이 있는 도로를 달리는 차에 양보하세요.",
  "Xe máy lấn sang trái xe tải trắng trên đường thẳng, trước mặt là ô tô xanh đi ngược chiều.":
    "곧은 도로에서 오토바이가 흰 트럭 왼쪽으로 나가고, 앞에서 파란 차가 마주 온다.",
  "Thùng xe tải che làn đối diện, nên ô tô xanh chỉ lộ ra khi xe máy đã lệch sang bên.":
    "트럭 짐칸이 맞은편 차로를 가려, 오토바이가 옆으로 나간 뒤에야 파란 차가 드러난다.",
  "Người áo xanh trên vạch sang đường trước ô tô dừng, trong khi xe máy tiếp tục đi ở làn phải.":
    "파란 옷을 입은 사람이 멈춘 자동차 앞 횡단보도에 있는데, 오른쪽 차로의 오토바이는 계속 달린다.",
  "Ô tô dừng nhường che người đi bộ khỏi tầm nhìn của xe máy ở làn kế bên.": "양보하려고 멈춘 자동차가 옆 차로 오토바이의 시야에서 보행자를 가린다.",
  "Xe máy tới gần ô tô xám dừng sát mép phải khi xe tải thùng vừa lách sang trái.":
    "화물 트럭이 막 왼쪽으로 비켜 가고, 오토바이가 오른쪽 가장자리에 선 회색 차에 다가간다.",
  "Xe tải phía trước đã che chiếc ô tô chết máy cho đến khi chuyển sang bên trái.": "앞의 트럭이 왼쪽으로 옮길 때까지 고장 난 자동차를 가리고 있었다.",
  "Xe máy đi sát phía sau xe buýt vàng qua giao lộ, cạnh cột đèn đỏ bên phải.":
    "오토바이가 노란 버스 바로 뒤에서 교차로를 지나고, 오른쪽에 빨간 신호등이 있다.",
  "Thân xe buýt che cụm đèn phía trước theo hướng xe máy đang đi.": "버스 차체가 오토바이가 가는 방향 앞쪽의 신호등을 가린다.",
  "Xe máy đỏ đi sát hông phải xe buýt vàng khi ô tô màu cam rẽ cắt ngang ở đầu xe buýt.":
    "빨간 오토바이가 노란 버스 오른쪽에 바짝 붙어 달리고, 주황색 자동차가 버스 앞을 가로질러 돈다.",
  "Xe buýt che xe máy khỏi tầm nhìn của tài xế ô tô đang rẽ trái.": "버스가 좌회전하는 자동차 운전자의 시야에서 오토바이를 가린다.",
};
export default dict;
