// Từ điển Thoát Điểm Mù – nhóm 11 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau.":
    "バイクの人が道路の端から車の流れに入りますが、保護者の人だかりと止まった車が後ろへの視界を遮ります。",
  "Đám đông phụ huynh và xe đỗ ở điểm đón che hướng nhìn ra phía sau và dòng xe đang chạy. Người rời lề lúc đó không thấy xe đang tới, và xe đó cũng không thấy họ giữa đám đông. Dừng lại quan sát, nhường người đi bộ và chỉ nhập dòng khi có khoảng trống.":
    "お迎え場所の保護者の人だかりと止まった車が、後ろや走る車の流れへの視界を遮ります。そのとき道路の端を離れる人には近づく車が見えず、その車からも人だかりの中の人が見えません。止まって確認し、歩行者に譲り、すき間があるときだけ流れに入ります。",
  "Xe máy rời điểm đón lúc đám đông đang che tầm nhìn.": "人だかりが視界を遮っているときに、バイクがお迎え場所を離れる。",
  "Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "止まって確認し、歩行者と走っている車に譲る。安全なすき間があるときだけ流れに入る。",
  "Giờ tan học, phụ huynh đứng chờ kín vỉa hè trước cổng trường. Bạn bật xi nhan rồi cho xe xuống đường luôn mà không nhìn phía sau. Đám đông sau lưng che mất xe máy đang tới, người đi xe đó cũng không thấy bạn. Hai bên thấy nhau thì đã quá gần.":
    "下校の時間、校門前の歩道は待つ保護者でいっぱいだ。あなたはウインカーを出し、後ろを見ないまま車道に下りる。背後の人だかりが近づくバイクを隠し、その運転者からもあなたが見えない。おたがいに見えたときはもう近すぎる。",
  "Bạn chờ hai mẹ con đi ngang trước đầu xe, bật xi nhan rồi nhích ra thật chậm tới chỗ nhìn được phía sau đám đông thì dừng. Quay đầu nhìn, thấy xe máy đang tới, bạn chờ xe đó qua hẳn mới nhập vào dòng xe.":
    "あなたは親子が前を通るのを待ち、ウインカーを出し、人だかりの先が見える所までとてもゆっくり出て止まる。振り返るとバイクが来るので、完全に通り過ぎるのを待ってから流れに入る。",
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy rời điểm đón lúc đám đông đang che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクの人が道路の端から車の流れに入りますが、保護者の人だかりと止まった車が後ろへの視界を遮ります。危険の仕組みは人の多い場所での視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「人だかりが視界を遮っているときに、バイクがお迎え場所を離れる」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy phụ huynh từ điểm đón nhập dòng xe; đám đông che tầm nhìn.": "お迎え場所から流れに入る保護者のバイク、視界を遮る人だかり。",
  "Lề đường trước trường có phụ huynh chờ, xe đỗ và xe đi qua.": "学校の前の道路の端に、待つ保護者、止まった車、通り過ぎる車がいます。",
  "Xe máy đang đỗ muốn chạy ra; phụ huynh/người đi bộ; xe cùng chiều phía sau.": "出たい駐車中のバイク、保護者や歩行者、後ろから同じ方向に来る車。",
  "Giả định: Rất đông vào giờ tan học, xe người đi bộ di chuyển hỗn hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：下校の時間はとても混み、車と歩行者がまじって動きます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.225, P.127 hoặc biển tổ chức khu vực trường nếu thực địa có.":
    "合いそうな標識：現場にあればW.225、P.127、または学校周辺の案内の標識。",
  "Đám đông là màn che di động, khác tường xe cố định; phải chờ hành lang trống, nhìn phía sau trước khi nhập làn. Phương án an toàn đề xuất: Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "人だかりは動く幕で、固定された車の壁とは違います。通り道があくのを待ち、車線に入る前に後ろを見ます。提案する安全な方法：止まって確認し、歩行者と走っている車に譲る。安全なすき間があるときだけ流れに入る。",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường.":
    "売り物のカートや市場の屋台が、背の低い歩行者を隠します。来る車は、渡る子どもに気づくのが間に合いません。",
  "Xe đẩy hàng và sạp chợ che kín trẻ nhỏ đang chuẩn bị băng đường. Người đi xe qua chợ không thấy trẻ, và trẻ cũng không thấy xe sau xe hàng. Đi thật chậm, nhìn cả hai bên xe hàng thì có thể dừng ngay khi trẻ xuất hiện.":
    "荷物のカートと市場の屋台が、渡ろうとする小さい子どもを完全に隠しています。市場を走る人には子どもが見えず、子どもからもカートの後ろの車が見えません。とてもゆっくり走り、カートの両側を見れば、子どもが現れたときすぐ止まれます。",
  "Đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát.": "市場で小さい子どもを隠すカートの横を、速度をおさえずに通る。",
  "Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "とても低い速度に落とし、前とカートの両側を見る。歩行者に譲り、子どもが現れたらすぐ止まる。",
  "Bạn chạy ≈ 30 km/h qua chợ, đi sát xe đẩy hàng. Em nhỏ đứng khuất ngay trước xe đẩy bỗng chạy sang với mẹ. Xe đẩy cao hơn người đó nên bạn không hề thấy người đó, tới lúc người đó ló ra thì phanh không kịp.":
    "あなたは市場を ≈ 30 km/hで、カートのすぐ横を走る。カートのすぐ前に隠れていた小さい子どもが、急にお母さんの方へ走る。カートは子どもより高く、まったく見えない。現れたときにはブレーキが間に合わない。",
  "Vào chợ, bạn giảm còn ≈ 8 km/h, đi cách xa xe đẩy hàng và nhìn cả hai bên. Em nhỏ chạy ra từ sau xe đẩy, bạn dừng lại kịp, chờ người đó sang hẳn với mẹ rồi mới đi tiếp.":
    "市場に入ったあなたは ≈ 8 km/hに落とし、カートから離れて両側を見る。カートの後ろから小さい子どもが走り出ても間に合って止まり、お母さんのところに着くのを待ってから進む。",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "売り物のカートや市場の屋台が、背の低い歩行者を隠します。来る車は、渡る子どもに気づくのが間に合いません。危険の仕組みは人の多い場所での視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「市場で小さい子どもを隠すカートの横を、速度をおさえずに通る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/xe đạp gần chợ; trẻ em đi bộ xuất hiện sau xe đẩy.": "市場の近くのバイクや自転車、カートの後ろから現れる子どもの歩行者。",
  "Đường ven chợ, sạp hàng lấn sát lòng đường, lối ngang nhỏ.": "市場沿いの道で、屋台が道路ぎりぎりまで出て、細い横の通路があります。",
  "Xe đẩy bán hàng cao; trẻ nhỏ từ sau sạp; xe máy đi ngang.": "高い売り物のカート、屋台の後ろの小さい子ども、横を通るバイク。",
  "Giả định: Đông vào buổi sáng họp chợ, người đi bộ đổi hướng liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：朝市の時間は混み、歩行者が絶えず向きを変えます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.224 nếu có vị trí qua đường; biển khu vực chợ/tốc độ theo thực tế.":
    "合いそうな標識：横断場所があればW.224。市場の区域や速度の標識は実際に合わせます。",
  "Hàng trên xe đẩy che cơ thể trẻ; tốc độ người đi bộ bất ngờ, nên giảm tốc từ trước khi tới sạp hàng khuất. Phương án an toàn đề xuất: Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "カートの荷物が子どもの体を隠します。歩行者は急に動くので、見えない屋台に着く前から減速します。提案する安全な方法：とても低い速度に落とし、前とカートの両側を見る。歩行者に譲り、子どもが現れたらすぐ止まる。",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn.":
    "生徒が自転車で駐輪場の門から、止まった車の列の横を通って出ます。左右の視界がほかの車で遮られ、車線に入るとき衝突するおそれがあります。",
  "Hàng xe đỗ ở cổng bãi trường che tầm nhìn trái phải ra đường. Người đạp xe ra không thấy xe trên đường chính, và xe đó cũng không thấy xe đạp đang ra. Dừng ở mép đường, nhìn hai hướng từ chỗ không bị che rồi nhường xe đường chính.":
    "学校の駐輪場の門に止まった車の列が、道路の左右への視界を遮ります。自転車で出る人には大通りの車が見えず、その車からも出てくる自転車が見えません。道路の端で止まり、隠れない位置から左右を見て、大通りの車に譲ります。",
  "Xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che.": "止まった車に隠れたまま、学校の駐輪場の門から大通りへ自転車で飛び出す。",
  "Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "道路に入る前に止まり、隠れない位置から左右を見る。大通りの車に譲る。",
  "Tan học, bạn đạp xe từ bãi giữ xe ra đường mà không dừng lại. Hàng ô tô đỗ sát lề che kín phía bên trái: bạn không thấy xe máy đang tới, người đi xe máy cũng không thấy bạn. Bạn vừa ló ra thì hai xe đã sát nhau.":
    "下校のとき、あなたは駐輪場から止まらずに自転車で道路に出る。端に並んで止まった車が左側を完全に隠す。あなたには近づくバイクが見えず、バイクの人にもあなたが見えない。出たとたん、2台はもうすぐ近くにいる。",
  "Tới mép vỉa hè bạn dừng lại. Hàng ô tô đỗ còn che bên trái nên bạn nhích đầu xe từ từ tới chỗ nhìn rõ cả hai phía, thấy xe máy đang tới thì nhường. Xe máy qua hẳn, bạn mới ra đường và rẽ sát lề bên phải.":
    "歩道の端であなたは止まる。並んだ車がまだ左を隠すので、左右がよく見える所まで少しずつ前に出て、バイクが来るのに気づいて譲る。完全に通り過ぎてから道路に出て、右の端に沿って曲がる。",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "生徒が自転車で駐輪場の門から、止まった車の列の横を通って出ます。左右の視界がほかの車で遮られ、車線に入るとき衝突するおそれがあります。危険の仕組みは人の多い場所での視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「止まった車に隠れたまま、学校の駐輪場の門から大通りへ自転車で飛び出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Học sinh đi xe đạp/xe đạp điện từ bãi xe trường ra đường chính.": "学校の駐輪場から大通りへ出る自転車や電動自転車の生徒。",
  "Cổng trường và lối bãi giữ xe, hai bên có hàng xe đang đỗ.": "校門と駐輪場の出入口で、両側に車が並んで止まっています。",
  "Xe đạp học sinh; xe máy/ô tô ngoài đường; hàng xe đỗ che trái phải.": "生徒の自転車、道路のバイクや車、左右を遮る駐車の列。",
  "Giả định: Đông vào giờ tan trường, học sinh xuất phát gần như cùng lúc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：下校の時間は混み、生徒がほぼ同時に出発します。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.225 gần trường; biển nhường đường hoặc R.122 nếu có tổ chức tại cổng.":
    "合いそうな標識：学校の近くはW.225。門に設けられていれば譲れの標識またはR.122。",
  "Dừng trước mép đường để nhìn cả hai phía, không lao từ bãi xe qua hàng xe đỗ và nhập vào dòng đang chạy. Phương án an toàn đề xuất: Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "道路の端の手前で止まって左右を見ます。止まった車の列の横から飛び出して、走る流れに入らないこと。提案する安全な方法：道路に入る前に止まり、隠れない位置から左右を見る。大通りの車に譲る。",
  "Hai xe máy đang tiến sát nhau cạnh cổng trường, nơi phụ huynh và xe đỗ dọc vỉa hè.": "保護者と車が歩道沿いに並ぶ校門の横で、2台のバイクが近づき合っている。",
  "Đám đông ở điểm đón che hướng nhìn từ lề đường về phía xe đang tới.": "お迎え場所の人だかりが、道路の端から来る車の方向への視界を遮っている。",
  "Một em nhỏ hiện ra cạnh xe đẩy nhiều màu ở bên phải, nhìn từ tay lái xe máy trong chợ.":
    "市場の中、バイクのハンドル越しに、右の色とりどりのカートの横に小さい子どもが現れるのが見える。",
  "Xe đẩy cao che em nhỏ cho đến khi em bước ra lối xe máy đang đi.": "高いカートが、子どもがバイクの進む道に出てくるまで隠している。",
  "Học sinh đạp xe tới mép cổng trường trong lúc xe máy chạy qua cạnh hai ô tô đỗ sát lề.":
    "生徒が自転車で校門の端に来たとき、端に止まった2台の車の横をバイクが通る。",
  "Hàng xe đỗ ngay cạnh cổng làm học sinh khó nhìn xe máy trên đường chính.": "門のすぐ横に止まった車の列のせいで、生徒には大通りのバイクが見えにくい。",
};
export default dict;
