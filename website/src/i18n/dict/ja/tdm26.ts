// Từ điển Thoát Điểm Mù – nhóm 26 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra.":
    "トラックが高い塀のある工場の門から出ます。大通りを走るバイクの流れがはっきり見えるまで前部を突き出す必要があり、出口に衝突しやすい地点ができます。",
  "Tường rào cao ở cổng nhà máy che đường chính, tài xế xe tải phải nhô đầu xe ra mới thấy xe máy đang chạy. Người đi xe máy trên đường chính cũng không thấy xe tải sau tường. Xe tải cần giảm tốc trước cổng, dừng nhìn hai phía, có người cảnh giới khi cần và nhường xe đường chính.":
    "工場の門の高い塀が大通りを隠し、トラックの運転者は前部を突き出して初めて走るバイクが見えます。大通りのバイクの人からも、塀の後ろのトラックは見えません。トラックは門の前で減速し、止まって左右を見て、必要なら見張りをつけ、大通りの車に譲ります。",
  "Xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính.": "トラックが大通りの車を確認せずに工場の門から出る。",
  "Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "門の前で減速し、塀の横から左右を見る。必要なら見張りをつけ、大通りの車に譲る。",
  "Bạn lái xe tải ra cổng nhà máy, không giảm tốc. Tường rào cao che kín đường chính ở cả hai phía. Đầu xe nhô ra khỏi tường thì bạn mới thấy xe máy đang chạy tới, hai bên phanh không kịp.":
    "あなたはトラックを運転し、減速せずに工場の門から出る。高い塀が大通りの両側を完全に隠している。前部が塀から突き出して初めて走ってくるバイクが見え、おたがいにブレーキが間に合わない。",
  "Bạn giảm tốc và dừng ở cổng, nhường xe máy đang chạy trên đường chính. Bạn cho đầu xe nhích thật chậm tới sát mép đường, dừng lại nhìn hai phía. Đường trống, bạn mới rẽ phải ra.":
    "あなたは減速し、門で止まって、大通りを走るバイクに譲る。前部を道の端までとてもゆっくり進め、止まって左右を見る。道があいてから右に曲がって出る。",
  "Lối ra cổng nhà máy có được coi là đường nhánh để áp dụng quy tắc nhường đường tại nơi giao nhau hay không còn chờ thầy cô, chuyên gia xác nhận.":
    "工場の門の出口を、交差点で譲る規則を使うためのわき道とみなせるかどうかは、先生と専門家の確認を待っています。",
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "トラックが高い塀のある工場の門から出ます。大通りを走るバイクの流れがはっきり見えるまで前部を突き出す必要があり、出口に衝突しやすい地点ができます。危険の仕組みは工業団地での死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「トラックが大通りの車を確認せずに工場の門から出る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe tải từ nhà máy ra cổng, xe máy ngoài đường bị tường che.": "工場の門から出るトラック、道のバイクが塀に隠れています。",
  "Cổng khu công nghiệp xây tường kín, tiếp giáp đường có xe hai bánh.": "二輪車の走る道に面した、すき間のない塀の工業団地の門。",
  "Xe tải ra cổng; xe máy đường chính; tường rào cổng.": "門から出るトラック、大通りのバイク、門の塀。",
  "Giả định: Cao vào giờ giao nhận hàng; xe tải cần nhô mũi để quan sát. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：荷物の受け渡しの時間に多く、トラックは確認するために前部を突き出す必要があります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở cổng phụ nếu được bố trí; biển tốc độ nội bộ nhà máy.":
    "合いそうな標識：設けられるならわきの門にW.208またはR.122、工場内の速度標識。",
  "Xe tải dài cần lùi/tiến nhiều nhịp; không nhô đầu xe vào đường đang chạy trước khi xác định khoảng trống an toàn. Phương án an toàn đề xuất: Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "長いトラックは何度も前後に動く必要があります。安全なすき間を確かめる前に、車が走る道へ前部を突き出さないこと。提案する安全な方法：門の前で減速し、塀の横から左右を見る。必要なら見張りをつけ、大通りの車に譲る。",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp.":
    "高い荷物を運ぶフォークリフトが前の視界を全部遮ります。交差する通路の歩行者を運転者は直接見つけられません。",
  "Kiện hàng cao trên càng xe nâng che hết tầm nhìn phía trước của người điều khiển. Người đi bộ ở lối giao cắt không được nhìn thấy dù đang ở ngay trước xe. Người đi bộ tránh xa lối xe nâng; người điều khiển cần đổi cách di chuyển hoặc nhờ người hướng dẫn khi hàng che tầm nhìn.":
    "フォークの高い荷物が、運転者の前の視界を全部隠します。横断する歩行者は、すぐ前にいても見えません。歩行者はフォークリフトの通路から離れます。荷物が視界を遮るとき、運転者は進み方を変えるか、誘導する人を頼む必要があります。",
  "Xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước.": "前が見えないのに、大きな荷物を運ぶフォークリフトが前進する。",
  "Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "フォークリフトの通路に入らない。荷物が視界を遮るとき、運転者は進み方を変えるか誘導を頼み、安全な通路を確保する。",
  "Kiện hàng trên càng cao hơn tầm mắt người lái, che kín phía trước mà xe nâng vẫn chạy tiến. Bạn thấy xe nên tưởng người lái cũng thấy mình, bước vào lối xe nâng. Người lái không hề biết có người ngay trước kiện hàng.":
    "フォークの荷物は運転者の目より高く、前を完全に隠しているのに、フォークリフトは前進する。見えたあなたは運転者にも自分が見えると思い、通路に入る。運転者は荷物のすぐ前に人がいることをまったく知らない。",
  "Vì hàng che phía trước, người lái cho xe chạy lùi thật chậm, quay đầu nhìn đường và có người hướng dẫn. Bạn đứng chờ ngoài lối xe nâng. Xe qua hẳn, người hướng dẫn vẫy tay, bạn nhìn hai bên rồi mới sang.":
    "荷物が前を隠すので、運転者は車をとてもゆっくりバックで進め、振り返って道を見て、誘導する人もつける。あなたは通路の外に立って待つ。車が完全に過ぎ、誘導する人が合図したら、左右を見てから渡る。",
  "Quy tắc vận hành xe nâng và an toàn nơi làm việc: ngoài Luật Trật tự, an toàn giao thông đường bộ, cần chuyên gia đối chiếu.":
    "フォークリフトの運転と職場の安全の規則：道路交通秩序・安全法の外にあり、専門家の照合が必要です。",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp. Cơ chế nguy hiểm là hàng hóa chắn tầm nhìn xe nâng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "高い荷物を運ぶフォークリフトが前の視界を全部遮ります。交差する通路の歩行者を運転者は直接見つけられません。危険の仕組みは荷物がフォークリフトの運転者の視界を遮ることです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「前が見えないのに、大きな荷物を運ぶフォークリフトが前進する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe nâng chở hàng cao che người ở lối đi bộ trong xưởng.": "高い荷物を運ぶフォークリフトが、工場の通路の人を隠しています。",
  "Đường nội bộ kho xưởng có giao cắt giữa lối xe nâng và người đi bộ.": "倉庫や工場の中の道で、フォークリフトの通路と歩行者が交わります。",
  "Xe nâng forklift; pallet hàng chất cao; công nhân đi bộ.": "フォークリフト、荷物を高く積んだパレット、歩く作業員。",
  "Giả định: Nhộn nhịp theo ca sản xuất, tốc độ xe nâng thấp nhưng tầm nhìn phía trước bị che kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：生産の勤務時間は動きが多く、フォークリフトは遅いが、前の視界は完全に遮られています。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển an toàn kho xưởng, vạch lối đi bộ và điểm dừng nội bộ.":
    "合いそうな標識：倉庫や工場の安全標識、歩行通路の線、構内の停止位置。",
  "Khi kiện hàng che tầm nhìn trước, xe nâng phải áp dụng quy trình vận hành an toàn chuyên biệt; người đi bộ chỉ quan sát mô phỏng. Phương án an toàn đề xuất: Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "荷物が前の視界を隠すとき、フォークリフトは専門の安全な運転手順を使わなければなりません。歩行者はシミュレーションを見るだけです。提案する安全な方法：フォークリフトの通路に入らない。荷物が視界を遮るとき、運転者は進み方を変えるか誘導を頼み、安全な通路を確保する。",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn.":
    "仕事が終わったあとの混んだバイクの流れ、従業員のバス、止まった車が、わきの門から大通りに入る車両を隠します。",
  "Giờ tan ca, dòng xe máy dày, xe buýt công nhân và ô tô đỗ che xe đang ra từ cổng phụ nhà máy. Người bám đám đông nhập ra không nhìn hai phía và cũng không được xe trên đường lớn thấy. Giảm tốc, nhìn qua giữa dòng xe, giữ khoảng cách và theo điều tiết ở cổng.":
    "仕事が終わる時間、混んだバイクの流れ、従業員のバス、止まった車が、工場のわきの門から出る車を隠します。人の流れに続いて左右を見ないで入る人は、大通りの車からも見えません。減速し、車の間から確認し、間隔をとり、門の誘導に従います。",
  "Xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía.": "仕事帰りのバイクが、左右を見ずに人の流れに続いてわきの門から入る。",
  "Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "減速し、車の流れの間を確認し、間隔をとり、工場の門の車線と誘導に従う。",
  "Giờ tan ca, bạn bám theo hai xe phía trước ra cổng phụ, không nhìn hai phía. Xe buýt công nhân và ô tô đỗ sát lề che xe đang chạy trên đường lớn. Bạn ôm cua rộng ra ngoài, gặp xe máy vừa vượt qua xe buýt.":
    "仕事が終わり、あなたは前の2台に続いて、左右を見ずにわきの門を出る。従業員のバスと道路わきに止まった車が、大通りを走る車を隠している。大きくふくらんで曲がり、バスを追い越したばかりのバイクに出会う。",
  "Bạn giảm tốc, giữ khoảng cách với xe trước và dừng theo hiệu của bảo vệ. Xe trên đường lớn qua rồi, bạn nhích ra chỗ nhìn được qua mũi xe buýt, nhìn hai phía rồi mới nhập vào, đi sát lề phải.":
    "あなたは減速し、前の車から間隔をとり、警備員の合図で止まる。大通りの車が過ぎたら、バスの前部の先が見える所へゆっくり出て、左右を見てから入り、右側に寄って走る。",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "仕事が終わったあとの混んだバイクの流れ、従業員のバス、止まった車が、わきの門から大通りに入る車両を隠します。危険の仕組みは工業団地での死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「仕事帰りのバイクが、左右を見ずに人の流れに続いてわきの門から入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy và xe buýt công nhân chen dòng tại cổng phụ khi tan ca.": "仕事が終わる時間、わきの門でバイクと従業員のバスがひしめいています。",
  "Đường trước khu công nghiệp, hàng rào và xe buýt đỗ che cổng phụ.": "工業団地の前の道で、塀と止まったバスがわきの門を隠しています。",
  "Xe máy tan ca; xe buýt công nhân; ô tô đỗ; xe từ cổng phụ.": "仕事帰りのバイク、従業員のバス、止まった車、わきの門から来る車。",
  "Giả định: Rất đông trong 15–30 phút sau tan ca, xung đột do các luồng nhập đồng thời. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：仕事が終わって15〜30分はとても混み、いくつもの流れが同時に入るので衝突しやすくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh nếu có; P.127 và biển tổ chức cổng nhà máy.":
    "合いそうな標識：わき道にあればW.208/R.122、P.127と工場の門の案内標識。",
  "Xe buýt cùng đám đông tạo vùng che liên tục; không đi theo xe trước không quan sát, giảm tốc trước cổng phụ và nhường xe theo quy tắc. Phương án an toàn đề xuất: Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "バスと人の流れが続く幕になります。確認せずに前の車について行かず、わきの門の前で減速し、規則に従って車に譲ります。提案する安全な方法：減速し、車の流れの間を確認し、間隔をとり、工場の門の車線と誘導に従う。",
  "Xe tải đang ra cổng nhà máy có tường rào cao, xe máy trên đường chính chạy tới ngay trước cổng.":
    "高い塀の工場の門からトラックが出ようとし、大通りのバイクが門のすぐ前まで走ってくる。",
  "Tường rào cao che đường chính, đầu xe nhô ra mới thấy xe máy.": "高い塀が大通りを隠し、前部を突き出して初めてバイクが見える。",
  "Xe nâng chở kiện hàng cao đang chạy tiến, công nhân đi bộ trên lối sang ngang nằm trong vùng người lái không nhìn thấy.":
    "高い荷物を運ぶフォークリフトが前進し、横断場所を歩く作業員は運転者に見えない範囲にいる。",
  "Kiện hàng cao che kín người đi bộ ngay trước xe nâng.": "高い荷物が、フォークリフトのすぐ前の歩行者を完全に隠している。",
  "Xe máy ra cổng phụ nhà máy giờ tan ca, xe buýt công nhân đỗ sát lề che xe máy đang chạy tới trên đường lớn.":
    "仕事が終わる時間にバイクが工場のわきの門を出て、道路わきに止まった従業員のバスが、大通りを来るバイクを隠している。",
  "Xe buýt đỗ che xe máy đang chạy trên đường lớn.": "止まったバスが、大通りを走るバイクを隠している。",
};
export default dict;
