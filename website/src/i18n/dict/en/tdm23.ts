// Từ điển Thoát Điểm Mù – nhóm 23 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín.":
    "A rider about to enter a roundabout sees a large truck but not the small car behind it, completely hidden by the truck's body.",
  "Thân xe tải lớn trong vòng xuyến che chiếc ô tô nhỏ chạy ngay sau nó. Người chờ nhập vòng xuyến thấy xe tải vừa qua nên nhập ngay, đúng lúc ô tô bị che tới nơi. Giảm tốc, nhìn dòng xe trong vòng xuyến từ chỗ nhìn rõ và nhường xe đang chạy trong đó.":
    "The body of a large truck in the roundabout hides the small car right behind it. Someone waiting to enter sees the truck pass and goes in at once, just as the hidden car arrives. Slow down, look at the traffic in the roundabout from a clear spot and give way to vehicles already in it.",
  "Thấy xe tải lớn che vòng xuyến nên nhập ngay.": "Entering at once when a large truck hides the roundabout.",
  "Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.":
    "Slow down and watch the traffic in the roundabout from a clear spot; give way as the roundabout signs require.",
  "Bạn tới vòng xuyến, thấy xe tải lớn đang chạy trong vòng. Đuôi xe tải vừa qua trước mặt là bạn nhập vào ngay. Chiếc ô tô nhỏ chạy sát sau xe tải bị thân xe che kín từ nãy giờ lộ ra ngay bên trái, không ai kịp tránh.":
    "You reach the roundabout and see a large truck going around it. As soon as its rear has passed you, you enter. The small car close behind, hidden by the truck until now, appears right on your left and neither of you can avoid the other.",
  "Bạn giảm tốc và dừng ở mép vòng xuyến. Xe tải qua rồi, bạn vẫn chờ vì phía sau nó có thể còn xe. Ô tô nhỏ hiện ra và chạy qua. Bạn nhìn sang trái lần nữa, thấy trống mới vào vòng, rồi xi nhan phải khi sắp ra.":
    "You slow down and stop at the edge of the roundabout. When the truck has passed you still wait, because there may be another vehicle behind it. The small car appears and passes. You look left again, enter only when it is clear and signal right when about to leave.",
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe tải lớn che vòng xuyến nên nhập ngay. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A rider about to enter a roundabout sees a large truck but not the small car behind it, completely hidden by the truck's body. The hazard here is the blind spot at a roundabout: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Entering at once when a large truck hides the roundabout”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy chuẩn bị vào vòng xuyến không thấy ô tô nhỏ sau xe tải.": "A motorbike about to enter a roundabout without seeing the small car behind a truck.",
  "Vòng xuyến đô thị có xe lớn di chuyển theo vòng, các nhánh nhập riêng.": "A city roundabout with large vehicles going around and separate entry roads.",
  "Xe máy ở lối vào; xe tải trong vòng xuyến; ô tô nhỏ bị xe tải che.": "A motorbike at the entry; a truck in the roundabout; a small car hidden by the truck.",
  "Giả định: Giờ đông các xe đi theo cụm; thấy khoảng trống sau xe tải dễ đánh giá sai. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: At rush hour vehicles come in groups; it is easy to misjudge the gap behind a truck. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.206 giao nhau chạy theo vòng xuyến; R.303 nơi có chỉ dẫn bắt buộc, vạch hướng dòng.":
    "Signs that may fit: W.206 roundabout; R.303 where there is a mandatory direction, with direction markings.",
  "Phải nhìn hết dòng phương tiện đang lưu thông trong vòng xuyến, không vào ngay sau đuôi xe tải khi chưa thấy xe khuất. Phương án an toàn đề xuất: Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.":
    "Look at all the traffic going around the roundabout; do not enter right behind a truck before you can see hidden vehicles. Suggested safe approach: Slow down and watch the traffic in the roundabout from a clear spot; give way as the roundabout signs require.",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện.":
    "Trees or a decoration in the middle of a roundabout block the view across the central island, so the driver misjudges vehicles from the opposite road.",
  "Cây xanh hoặc tiểu cảnh giữa đảo trung tâm che xe từ nhánh đối diện. Người lái tưởng vòng xuyến trống chỉ vì không thấy ai qua đám cây. Giảm tốc, nhìn lại ở chỗ thông thoáng, đi theo làn và nhường xe đã có quyền đi.":
    "Trees or landscaping on the central island hide a vehicle from the opposite road. The driver thinks the roundabout is empty just because no one is visible through the trees. Slow down, look again where the view is clear, follow the lanes and give way to vehicles that already have the right to go.",
  "Dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ.": "Trusting the feeling that the roundabout is empty although trees hide the roads.",
  "Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.":
    "Slow down and look again where the view is clear; follow the lanes and give way to vehicles that already have the right to go.",
  "Từ xa, bạn liếc qua vòng xuyến và không thấy ai nên nghĩ là trống. Thật ra cây trên đảo đang che chiếc ô tô vừa vào từ nhánh đối diện. Bạn chạy thẳng vào mà không nhìn sang trái lần nữa. Ô tô vòng qua hết đám cây, tới ngay bên trái bạn.":
    "From far away you glance across the roundabout, see no one and think it is empty. In fact the trees on the island hide a car that has just entered from the opposite road. You go straight in without looking left again. The car comes around past the trees and is right on your left.",
  "Bạn biết cây trên đảo có thể che xe nên giảm tốc và nhìn sang trái lần nữa khi tới gần. Thấy ô tô đang vòng tới, bạn dừng ở mép vòng xuyến để nhường. Ô tô qua rồi, bạn nhìn lại lần nữa mới vào vòng.":
    "You know the trees on the island may hide a vehicle, so you slow down and look left again as you approach. Seeing a car coming around, you stop at the edge of the roundabout to give way. When it has passed you look again and only then enter.",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Trees or a decoration in the middle of a roundabout block the view across the central island, so the driver misjudges vehicles from the opposite road. The hazard here is the blind spot at a roundabout: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Trusting the feeling that the roundabout is empty although trees hide the roads”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô/xe máy tại vòng xuyến bị tiểu cảnh cây xanh trên đảo che xe ở nhánh xa.":
    "A car or motorbike at a roundabout, with a vehicle on the far road hidden by planting on the island.",
  "Vòng xuyến có đảo trồng cây cao che góc nhìn xuyên ngang.": "A roundabout with tall trees on the island blocking the view across it.",
  "Xe máy từ nhánh tiếp cận; xe từ nhánh đối diện; đảo cây cao.":
    "A motorbike from the approach road; a vehicle from the opposite road; an island with tall trees.",
  "Giả định: Trung bình, các xe liên tục đổi hướng đi vòng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with vehicles constantly changing direction around the island. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.206 và biển chỉ hướng vòng xuyến theo thực tế; biển nhường đường nếu có.":
    "Signs that may fit: W.206 and roundabout direction signs as on site; give way signs if present.",
  "Không dựa vào việc nhìn xuyên qua đảo cây để kết luận vòng xuyến trống; quan sát làn gần mình và tuân thủ nhường đường. Phương án an toàn đề xuất: Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.":
    "Do not decide the roundabout is empty by looking through the trees; look at the lane near you and follow the give way rules. Suggested safe approach: Slow down and look again where the view is clear; follow the lanes and give way to vehicles that already have the right to go.",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo.":
    "A car moves from the inner lane to the exit without noticing a motorbike alongside in the outer lane where their paths cross.",
  "Ô tô ở làn trong định ra lối thoát, trong khi xe máy chạy song song ở làn ngoài nằm trong vùng mù bên hông. Cắt thẳng ra lối ra là đi ngang qua đường của xe máy. Bật xi nhan, nhìn gương và ngoảnh kiểm tra bên ngoài, nhường xe làn ngoài rồi mới chuyển ra.":
    "A car in the inner lane wants to exit while a motorbike alongside in the outer lane is in the blind spot at its side. Cutting straight out crosses the motorbike's path. Signal, check the mirror and look over your shoulder at the outer side, and give way to the outer lane before moving out.",
  "Ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài.":
    "A car cutting straight from the inner lane to the exit and forcing the motorbike in the outer lane aside.",
  "Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "Signal, check the outer side, change lanes where allowed and give way to vehicles in that lane before leaving the roundabout.",
  "Bạn lái ô tô ở làn trong của vòng xuyến. Tới lối ra, bạn đánh lái cắt thẳng ra ngoài, không xi nhan, không nhìn sang phải. Chiếc xe máy chạy song song ở làn ngoài đang nằm trong điểm mù gương phải và bị ép ngay trước lối ra.":
    "You are driving a car in the inner lane of the roundabout. At the exit you steer straight out without signalling or looking right. A motorbike alongside in the outer lane is in the blind spot of your right mirror and is squeezed right before the exit.",
  "Bạn xi nhan phải sớm, nhìn gương rồi ngoảnh nhìn sang phải và thấy xe máy ở làn ngoài. Bạn chậm lại cho xe máy đi trước, thấy trống mới chuyển sang làn ngoài, rồi từ làn ngoài ra khỏi vòng xuyến.":
    "You signal right early, check the mirror, look over your right shoulder and notice the motorbike in the outer lane. You slow down to let it go first, move to the outer lane only when it is clear, then leave the roundabout from there.",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car moves from the inner lane to the exit without noticing a motorbike alongside in the outer lane where their paths cross. The hazard here is the blind spot at a roundabout: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A car cutting straight from the inner lane to the exit and forcing the motorbike in the outer lane aside”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô rời vòng xuyến, xe máy chạy song song làn ngoài.": "A car leaving the roundabout; a motorbike alongside in the outer lane.",
  "Vòng xuyến có từ hai làn, một lối thoát nằm bên phải ô tô.": "A roundabout with two or more lanes and an exit on the car's right.",
  "Ô tô làn trong; xe máy làn ngoài; dòng xe xung quanh.": "A car in the inner lane; a motorbike in the outer lane; traffic around them.",
  "Giả định: Mật độ cao khi các làn nhập/tách liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Heavy, with lanes constantly joining and separating. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.206, R.303 và vạch hướng làn tùy tổ chức thực tế.":
    "Signs that may fit: W.206, R.303 and lane direction markings as laid out on site.",
  "Ô tô không được cắt ngang xe máy làn ngoài chỉ để kịp lối ra; kiểm tra điểm mù và chỉ chuyển hướng khi có khoảng trống. Phương án an toàn đề xuất: Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "A car must not cut across a motorbike in the outer lane just to reach the exit; check the blind spot and turn only when there is a gap. Suggested safe approach: Signal, check the outer side, change lanes where allowed and give way to vehicles in that lane before leaving the roundabout.",
  "Xe tải trắng chạy qua trước đầu xe máy ở mép vòng xuyến, ô tô đỏ chạy ngay sau xe tải nằm trong vùng bị thân xe che.":
    "A white truck passes in front of a motorbike at the edge of the roundabout; a red car close behind is in the area hidden by its body.",
  "Ô tô đỏ chạy sát sau xe tải, bạn đi xe máy chưa nhìn thấy.": "A red car runs close behind the truck; you on the motorbike have not yet seen it.",
  "Ô tô đỏ vòng qua đảo trồng cây rậm, xe máy từ nhánh dưới đang sắp vào vòng xuyến.":
    "A red car goes around an island thick with trees as a motorbike from the road below is about to enter the roundabout.",
  "Ô tô vừa vòng qua đám cây trên đảo thì xe máy cũng sắp vào vòng.":
    "The car has just come around past the trees on the island as the motorbike is about to enter.",
  "Ô tô xanh ở làn trong vòng xuyến bắt đầu chếch ra lối thoát, xe máy ở làn ngoài nằm trong vùng mù bên phải ô tô.":
    "A blue car in the inner lane of a roundabout begins to move towards the exit; a motorbike in the outer lane is in the blind spot on the car's right.",
  "Xe máy ở làn ngoài nằm trong điểm mù gương phải khi ô tô cắt ra.":
    "A motorbike in the outer lane is in the blind spot of the right mirror as the car cuts out.",
};
export default dict;
