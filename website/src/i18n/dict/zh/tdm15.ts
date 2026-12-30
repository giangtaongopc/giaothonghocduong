// Từ điển Thoát Điểm Mù – nhóm 15 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước.":
    "沿水渠的水泥路有急弯；岸边的草木和房屋挡住对向车辆，而路面狭窄，又紧靠水边。",
  "Cây cỏ và nhà ven bờ che khúc cua gấp, nên hai xe ngược chiều chỉ thấy nhau khi đã vào cua. Đường hẹp sát mép nước, cắt cua thì không còn chỗ tránh. Giảm tốc trước cua và đi sát phần đường của mình để kịp dừng khi gặp xe.":
    "岸边的草木和房屋挡住急弯，两辆对向车辆要进弯后才看见对方。路窄且紧靠水边，切弯就没有避让空间。入弯前减速，走自己的一侧，遇到车辆时才能及时停下。",
  "Hai xe cắt cua ven kênh bị hàng cây che.": "两辆车在被一排树挡住的渠边弯道切弯。",
  "Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.": "入弯前减速，回到自己的一侧，不要占用对面；随时准备停车。",
  "Đường bê tông ven kênh cua trái gấp, bụi cây rậm và ngôi nhà che kín phía trong cua. Bạn không giảm tốc mà cắt cua, lấn sang phần đường bên kia. Xe máy ngược chiều hiện ra khi hai xe đã ở giữa cua, đường hẹp nên không kịp tránh.":
    "渠边水泥路急左弯，茂密灌木和房屋完全挡住弯道内侧。你不减速，还切弯占用另一侧。对向摩托车出现时，两车已在弯道中间，路窄来不及避让。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h và bật xi nhan trái trước khi vào cua, bấm còi và đi về phần đường bên phải của mình. Xe máy ngược chiều hiện ra sau bụi cây, mỗi xe một bên nên qua nhau an toàn.":
    "看到危险弯道标志，你入弯前减到约 15 km/h 并打左转向灯，鸣喇叭，走右侧自己的路面。对向摩托车从灌木后出现，各走一侧，安全会车。",
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cắt cua ven kênh bị hàng cây che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "沿水渠的水泥路有急弯；岸边的草木和房屋挡住对向车辆，而路面狭窄，又紧靠水边。危险的成因是沿河道路视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“两辆车在被一排树挡住的渠边弯道切弯”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy và ô tô đi ngược chiều trên đường ven kênh có cây che cua.": "在树木挡住弯道的渠边道路上对向行驶的摩托车和汽车。",
  "Đường bê tông ven kênh rộng một làn, khúc cua sát cây dừa/bụi cây.": "单车道宽的渠边水泥路，弯道紧靠椰子树/灌木。",
  "Hai xe ngược chiều; hàng cây ven nước; mép đường không có lề thoát.": "两辆对向车辆；水边的树列；没有避让空间的路边。",
  "Giả định: Ít xe vùng quê, nhưng mỗi lần tránh ở cua hẹp đều cần phối hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：乡村车少，但每次在窄弯会车都需要配合。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.201a/b nếu cua gấp nguy hiểm; W.215b/c nếu có nguy cơ vực/mép nước phù hợp.":
    "可能适用的标志：急弯危险时用 W.201a/b；有悬崖/水边危险且适合时用 W.215b/c。",
  "Cây cỏ che điểm gặp, mép kênh giảm đường tránh; giảm tốc và nhường trên đoạn rộng trước khi vào cua. Phương án an toàn đề xuất: Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.":
    "草木挡住会车点，水渠边减少避让空间；入弯前在较宽路段减速让行。建议的安全做法：入弯前减速，回到自己的一侧，不要占用对面；随时准备停车。",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn.":
    "摩托车必须绕过停在渠边道路上的小卡车。停放车辆挡住对向，另一侧靠近水边，没有安全的避让空间。",
  "Xe tải nhỏ đỗ trên đường ven kênh che xe đang tới từ phía ngược lại. Phía bên kia là mép nước, không có chỗ né nếu gặp xe giữa chừng. Chậm lại hoặc dừng, chọn đoạn đủ rộng và nhường xe đối diện rồi mới vòng qua.":
    "停在渠边道路上的小卡车挡住从对面驶来的车。另一侧是水边，绕到一半遇到来车就没有避让空间。减速或停车，选择足够宽的路段，让对向车辆先行后再绕过。",
  "Xe máy lách xe đỗ ven sông sát mép nước.": "摩托车紧贴水边，从停在河边的车旁挤过。",
  "Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "减速或停车，选择足够宽的路段绕行；让对向车辆先行，不要靠近不稳固的岸边。",
  "Xe tải nhỏ chết máy đứng sát mép phải đường ven kênh, có đèn khẩn cấp và biển cảnh báo. Bạn không giảm tốc mà lách ra ngay. Thùng xe che ô tô đang tới từ phía trước, bên trái lại là mép nước nên không còn chỗ tránh.":
    "小卡车在渠边道路右侧抛锚，开着危险报警灯并设有警告牌。你不减速，立刻绕出去。车厢挡住前方驶来的汽车，左侧又是水边，已没有避让空间。",
  "Thấy biển cảnh báo, bạn giảm tốc rồi dừng lại phía sau xe tải. Chướng ngại vật nằm bên phần đường của bạn nên bạn nhường ô tô ngược chiều đi qua. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng qua thật chậm, không đi sát mép bờ.":
    "看到警告牌，你减速并停在卡车后面。障碍物在你这一侧，所以你让对向汽车先行。路空后，你打左转向灯，回头观察，然后非常慢地绕过去，不靠近岸边。",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách xe đỗ ven sông sát mép nước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车必须绕过停在渠边道路上的小卡车。停放车辆挡住对向，另一侧靠近水边，没有安全的避让空间。危险的成因是沿河道路视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“摩托车紧贴水边，从停在河边的车旁挤过”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy tránh xe tải đỗ cạnh bờ kênh, xe ngược chiều bị che.": "绕过渠边停放卡车的摩托车；被挡住的对向车辆。",
  "Đường ven sông hẹp, một mép sát nước không có rào chắn đáng kể.": "狭窄的沿河道路，一侧紧靠水边，没有像样的护栏。",
  "Xe tải nhỏ đỗ; xe máy cần đi qua; xe ngược chiều; mép kênh.": "停放的小卡车；需要通过的摩托车；对向车辆；水渠边缘。",
  "Giả định: Thưa trên tuyến quê, nhưng không gian tránh rất ít. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：乡村路线车少，但避让空间很小。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.215b/c tại đoạn sát vực/nước nguy hiểm nếu phù hợp; W.203 nếu thật sự bị thu hẹp.":
    "可能适用的标志：靠近悬崖/水边的危险路段适合时用 W.215b/c；道路确实变窄时用 W.203。",
  "Không ép xe về phía mép nước để vượt; chờ đoạn trống nhìn rõ xe ngược chiều và giữ khoảng cách khỏi mép kênh. Phương án an toàn đề xuất: Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "不要向水边硬挤超车；等路空、看清对向车辆，并与水渠边缘保持距离。建议的安全做法：减速或停车，选择足够宽的路段绕行；让对向车辆先行，不要靠近不稳固的岸边。",
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên.":
    "沿河道路边缘有一段塌陷；前方汽车挡住视线，跟得太近的摩托车要等前车避到一边才发现损坏路面。",
  "Ô tô phía trước che đoạn mép đường bị sụt lún. Xe máy bám sát chỉ thấy chỗ hỏng khi ô tô tránh sang bên, lúc đó phải đánh lái gấp sát mép sông. Giãn khoảng cách để nhìn được mặt đường, giảm tốc và dừng trước đoạn nghi sạt.":
    "前方汽车挡住塌陷的路边。跟得很近的摩托车要等汽车避到一边才看见损坏处，那时只能在河边急打方向。拉开距离看清路面，减速，在疑似塌方路段前停下。",
  "Bám xe trước trên đường ven sông bị sạt lở.": "在塌方的沿河道路上紧跟前车。",
  "Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "加大观察路面的距离，减速，在疑似塌方路段前停下；不要在河边突然打方向。",
  'Bạn đi qua biển "Nền đường yếu" mà không giảm tốc, vẫn bám sát xe van nên không thấy mặt đường phía trước. Xe van tránh sang trái, lúc đó bạn mới thấy cọc tiêu và dây rào quanh đoạn mép đường đã sụt xuống sông. Khoảng cách quá ngắn, bạn phanh không kịp, tông đứt dây rào và lao xuống chỗ sụt.':
    "你经过“路基松软”标志却不减速，仍紧跟厢式货车，看不到前方路面。货车向左避让，你这时才看见标柱和围挡绳围住已塌进河里的路边。距离太短，你来不及刹车，撞断围挡绳冲进塌陷处。",
  'Thấy biển "Nền đường yếu", bạn chú ý quan sát và giữ khoảng cách hơn 2 giây sau xe van nên thấy cọc tiêu, dây rào quanh chỗ sụt từ xa, giảm tốc và dừng hẳn trước đó. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, phía xa mép sông, nơi mặt đường còn chắc. Nếu đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.':
    "看到“路基松软”标志，你注意观察，并与货车保持 2 秒以上的距离，因此从远处就看见塌陷处周围的标柱和围挡绳，减速并在前面完全停下。让对向摩托车先过后，你打转向灯，回头观察，在围挡绳外侧、远离河边、路面仍坚固的地方非常慢地通过。如果路面还在开裂或下沉，就不要过去：掉头并告诉大人。",
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám xe trước trên đường ven sông bị sạt lở. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "沿河道路边缘有一段塌陷；前方汽车挡住视线，跟得太近的摩托车要等前车避到一边才发现损坏路面。危险的成因是沿河道路视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在塌方的沿河道路上紧跟前车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy bám ô tô phía trước, mặt đường ven sông sụt sau xe bị che.": "紧跟前方汽车的摩托车；汽车后面被挡住的沿河塌陷路面。",
  "Đường ven sông có đoạn sạt mép, lối xe đi chỉ còn một phần mặt đường.": "沿河道路有一段边缘塌方，只剩部分路面可通行。",
  "Ô tô phía trước; xe máy bám sát; hố sụt ven mép nước.": "前方汽车；紧跟的摩托车；水边的塌陷坑。",
  "Giả định: Thưa, vật cản có thể xuất hiện đột ngột sau mưa, triều cường. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车少，雨后或涨潮后障碍物可能突然出现。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.228d nền đường yếu hoặc W.233 nếu được cắm cảnh báo phù hợp.": "可能适用的标志：路基松软标志 W.228d，或设置合适警告时用 W.233。",
  "Xe trước đổi hướng bất ngờ mới làm lộ đoạn sạt; tạo khoảng quan sát, không né gấp về phía nước. Phương án an toàn đề xuất: Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "前车突然改变方向才露出塌方路段；要留出观察距离，不要突然向水边避让。建议的安全做法：加大观察路面的距离，减速，在疑似塌方路段前停下；不要在河边突然打方向。",
  "Từ tay lái xe máy thấy xe ngược chiều vừa ló sau bụi cây phía trong khúc cua ven kênh.": "从摩托车车把的视角，看到对向车辆刚从渠边弯道内侧灌木后露出。",
  "Xe ngược chiều vừa ló sau bụi cây ở cua ven kênh.": "对向车辆刚从渠边弯道的灌木后露出。",
  "Xe máy định đi vòng qua xe tải chết máy bên kênh khi ô tô đỏ tiến tới từ chiều ngược lại.": "摩托车准备绕过渠边抛锚卡车时，红色汽车从对面驶来。",
  "Ô tô đỏ đi tới khi xe máy chuẩn bị vòng qua xe hỏng.": "摩托车准备绕过故障车时，红色汽车驶来。",
  "Từ xe máy thấy xe tải cạnh hố sụt và dải rào cấm vào trên phần đường sát bờ kênh.": "从摩托车上看，卡车旁靠近水渠一侧的路面有塌陷坑和禁止进入的围挡带。",
  "Hố sụt ven kênh hiện ra cạnh xe tải.": "卡车旁出现渠边塌陷坑。",
};
export default dict;
