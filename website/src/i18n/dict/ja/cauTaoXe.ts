// Từ điển Cấu tạo xe (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe đạp": "自転車",
  "Xe đạp thể thao": "スポーツ自転車",
  "Xe đạp điện": "電動アシスト自転車",
  "Xe máy điện": "電動バイク",
  "Xe gắn máy": "原動機付二輪車",
  "Khung xe (khung nữ)": "フレーム（婦人用）",
  "Khung thấp hai ống cong – dễ lên xuống, kể cả khi mặc váy, áo dài. Xe đạp vận hành do sức người qua bàn đạp.":
    "2本の曲がったパイプの低いフレーム — スカートやアオザイでも乗り降りしやすい。自転車はペダルを通じて人の力で動く。",
  "Phuộc, cổ phuộc": "フォーク・コラム",
  "Giữ bánh trước, xoay theo tay lái.": "前輪を支え、ハンドルに合わせて回る。",
  "Tay lái (ghi đông)": "ハンドル",
  "Giữ hướng xe – luôn cầm lái bằng hai tay.": "向きを保つ — いつも両手でハンドルを握ろう。",
  "Phanh, tay phanh": "ブレーキ・ブレーキレバー",
  "Phanh trước kẹp vành; phanh sau là phanh đùm ở trục bánh sau (có lò xo, dây phanh). Tay phanh phải điều khiển phanh sau, tay trái điều khiển phanh trước. Phanh phải có hiệu lực.":
    "前ブレーキはリムをはさむ。後ろブレーキは後輪の軸にあるハブブレーキ（ばね・ワイヤー付き）。右レバーが後ろブレーキ、左レバーが前ブレーキ。ブレーキはきちんと効かなければならない。",
  Chuông: "ベル",
  "Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước.": "警告音を出す部品 — ベルを鳴らして前の人に知らせよう。",
  "Giỏ xe": "かご",
  "Đựng cặp sách – xếp gọn, không che tầm nhìn, không quá nặng làm lệch tay lái.":
    "かばんを入れる — きちんと入れ、視界をさえぎらず、ハンドルがとられるほど重くしない。",
  "Yên lò xo, cọc yên": "ばね付きサドル・シートポスト",
  "Lò xo dưới yên giảm xóc. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.":
    "サドルの下のばねが衝撃をやわらげる。止まったとき足が地面につく高さにサドルを合わせよう。",
  "Ba-ga": "荷台",
  "Chỗ chở người hoặc đồ phía sau – chỉ được chở một người (trừ chở thêm trẻ em dưới 07 tuổi).":
    "後ろに人や荷物を乗せる場所 — 乗せられるのは一人だけ（7歳未満の子どもを追加する場合を除く）。",
  "Chắn bùn": "泥よけ",
  "Che nước, bùn bắn lên người khi trời mưa.": "雨の日に水や泥がはねるのを防ぐ。",
  "Tấm chắn váy": "スカートガード",
  "Che phía trên bánh sau để váy, áo dài, vạt áo không cuốn vào nan xe.": "後輪の上をおおい、スカートやアオザイ、すそがスポークに巻き込まれないようにする。",
  "Bánh trước": "前輪",
  "Lốp cao su có gai – bơm đủ hơi. Phản quang cam gắn trên nan giúp người khác thấy xe từ bên hông.":
    "みぞのあるゴムタイヤ — 空気を十分に入れよう。スポークのオレンジ色の反射板で横からも見えやすくなる。",
  "Bánh sau": "後輪",
  "Nhận lực từ bàn đạp qua xích và líp.": "ペダルの力をチェーンとスプロケットを通じて受ける。",
  "Đùi đĩa, xích, bàn đạp": "クランク・チェーン・ペダル",
  "Đạp bàn đạp → đùi đĩa quay → xích kéo líp làm bánh sau quay. Bàn đạp có phản quang cam.":
    "ペダルをこぐ → クランクが回る → チェーンがスプロケットを引いて後輪が回る。ペダルにはオレンジ色の反射板がある。",
  "Hộp che xích": "チェーンカバー",
  "Che kín xích để quần áo không bị cuốn vào.": "チェーンをすっぽりおおい、服が巻き込まれないようにする。",
  "Phản quang sau": "後部反射板",
  "Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ).": "後ろには信号灯または（赤色の）反射板がある。",
  "Chân chống": "スタンド",
  "Gạt lên trước khi đi để không quệt xuống đường.": "走る前に上げて、地面をこすらないようにする。",
  "Khung xe": "フレーム",
  "Khung nhôm kiểu kim cương, ống dưới to bản. Xe đạp vận hành do sức người qua bàn đạp.":
    "ダイヤモンド型のアルミフレームで、ダウンチューブが太い。自転車はペダルを通じて人の力で動く。",
  "Phuộc nhún": "サスペンションフォーク",
  "Lò xo trong phuộc giảm rung khi đi đường xấu; núm xanh để khóa hoặc mở nhún.":
    "フォーク内のばねが悪路での振動を減らす。緑のつまみでサスペンションをロック・解除する。",
  "Ghi đông, tay phanh – tay đề": "ハンドル・ブレーキ兼シフトレバー",
  "Ghi đông thẳng; mỗi bên có tay phanh liền cần bấm đề để đổi số. Luôn cầm lái bằng hai tay.":
    "まっすぐなハンドルで、左右にギアを変えるシフター一体のブレーキレバーがある。いつも両手でハンドルを握ろう。",
  "Phản quang trước": "前部反射板",
  "Phía trước có đèn chiếu sáng hoặc tấm phản quang. Xe thể thao thường không có đèn sẵn – đi buổi tối nên lắp thêm đèn.":
    "前にはライトまたは反射板がある。スポーツ自転車はふつうライトが付いていない — 夕方以降に乗るならライトを付けよう。",
  "Yên, cọc yên": "サドル・シートポスト",
  "Yên thể thao hẹp. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.": "細いスポーツサドル。止まったとき足が地面につく高さにサドルを合わせよう。",
  "Chắn bùn nhựa rời: trước gắn ở phuộc, sau gắn ở cọc yên – che nước, bùn khi trời mưa.":
    "取り外し式のプラスチック泥よけ：前はフォーク、後ろはシートポストに付ける — 雨の日の水や泥を防ぐ。",
  "Lốp gai to bám đường đất, sỏi – bơm đủ hơi, gai mòn thì thay. Phản quang cam gắn trên nan.":
    "ブロックの大きいタイヤは土や砂利の道をしっかりつかむ — 空気を十分に入れ、すり減ったら交換しよう。スポークにオレンジ色の反射板。",
  "Nhận lực từ bàn đạp qua xích và líp nhiều tầng.": "ペダルの力をチェーンと多段スプロケットを通じて受ける。",
  "Phanh đĩa trước, sau": "前後ディスクブレーキ",
  "Bóp tay phanh → má phanh kẹp chặt đĩa thép gắn ở bánh xe. Phanh phải có hiệu lực.":
    "レバーを握る → ブレーキパッドが車輪の鉄のディスクをはさむ。ブレーキはきちんと効かなければならない。",
  "Giò đĩa, xích, líp, bộ đề": "クランクセット・チェーン・スプロケット・変速機",
  "Đạp bàn đạp → giò đĩa kéo xích → líp quay bánh sau. Bộ đề chuyển xích sang đĩa, líp khác để đạp nhẹ hơn khi lên dốc.":
    "ペダルをこぐ → クランクがチェーンを引く → スプロケットが後輪を回す。変速機がチェーンを別のギアに移し、坂道を楽にこげるようにする。",
  "Bình nước": "ボトル",
  "Giá bình gắn trên ống dưới. Chỉ uống nước khi đã dừng xe ở nơi an toàn.": "ボトルケージはダウンチューブに付いている。水を飲むのは安全な場所に止まってから。",
  "Thân xe, sàn để chân": "車体・足置きの床",
  "Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ. Sàn phẳng để đặt chân; sau yếm có ổ khóa và móc treo đồ.":
    "電動アシスト自転車は原動機付自転車 — 原動機の補助力がある自転車。足を置く平らな床があり、前カバーの裏に鍵と荷物フックがある。",
  "Yên xe, tay dắt": "シート・押し手",
  "Yên trước cho người điều khiển, yên sau cho người được chở. Tay dắt giữa hai yên để dắt xe.":
    "前のシートは運転する人、後ろのシートは乗せてもらう人用。シートの間の取っ手で車体を押して歩く。",
  "Hộc dưới yên (mũ bảo hiểm)": "シート下の収納（ヘルメット）",
  "Hộc đựng đồ dưới yên để cất mũ khi gửi xe. Khi đi xe, người điều khiển và người được chở phải đội mũ bảo hiểm, cài quai đúng quy cách.":
    "駐輪するときにヘルメットをしまうシート下の収納。乗るときは運転する人も乗せてもらう人もヘルメットをかぶり、あごひもを正しく締めなければならない。",
  "Pin (ắc quy) dưới sàn": "床下のバッテリー",
  "Nguồn điện cho động cơ, đặt dưới sàn để chân – tổng điện áp danh định không lớn hơn 48 V.":
    "モーターの電源で、足置きの床の下にある — 定格電圧の合計は48 V以下。",
  "Bộ điều khiển điện": "電気コントローラー",
  "Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h.": "電動アシスト車：こぐのを止めるか25 km/hを超えるとアシストが自動で切れる。",
  "Bánh sau – động cơ điện": "後輪 — 電動モーター",
  "Động cơ điện nằm trong may-ơ bánh sau, có phanh cơ. Công suất không lớn hơn 250 W; chạy bằng động cơ không quá 25 km/h.":
    "電動モーターは後輪のハブの中にあり、機械式ブレーキ付き。出力は250 W以下で、モーターで走るときは25 km/h以下。",
  "Bánh trước, phanh tang trống": "前輪・ドラムブレーキ",
  "Bánh trước đổi hướng theo tay lái; phanh tang trống trong may-ơ tác động lên bánh trước.":
    "前輪はハンドルに合わせて向きを変える。ハブの中のドラムブレーキが前輪に効く。",
  "Giảm xóc trước": "フロントサスペンション",
  "Giảm rung cho tay lái khi đi qua chỗ xóc, ổ gà.": "でこぼこや穴を通るときハンドルの振動を減らす。",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau.": "車輪からはねる水や泥が乗る人や後ろの人にかかるのを防ぐ。",
  "Tay lái, hai tay phanh": "ハンドル・2本のブレーキレバー",
  "Hai tay phanh điều khiển hai hệ thống phanh độc lập: một phanh bánh trước, một phanh bánh sau.":
    "2本のレバーが独立した2つのブレーキを操作する：1つは前輪、1つは後輪。",
  "Gương chiếu hậu": "バックミラー",
  "Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe.": "曲がる、車線を変える、止まる前に後ろを確認しよう。",
  "Đồng hồ (mức pin, tốc độ)": "メーター（電池残量・速度）",
  "Thiết bị hiển thị mức năng lượng điện; màn hình còn báo tốc độ và quãng đường.": "電池残量を表示する装置。画面には速度と距離も出る。",
  "Đèn chiếu sáng, xi nhan trước": "ヘッドライト・前ウインカー",
  "Bắt buộc có đèn chiếu sáng phía trước. Xi nhan hai bên để báo hiệu khi chuyển hướng.": "前のライトは必須。左右のウインカーで曲がることを知らせる。",
  "Đèn hậu, phản quang, xi nhan sau": "テールライト・反射板・後ろウインカー",
  "Bắt buộc có tấm phản quang phía sau. Đèn hậu sáng khi bóp phanh để xe sau biết.":
    "後ろの反射板は必須。ブレーキを握るとテールライトが光り、後ろの車に知らせる。",
  "Càng sau, giảm xóc sau, chân chống": "スイングアーム・リアサスペンション・スタンド",
  "Càng sau giữ bánh sau, giảm xóc sau làm êm khi đi; chân chống giữa để dựng xe.":
    "スイングアームが後輪を支え、リアサスペンションで乗り心地がよくなる。センタースタンドで車体を立てる。",
  "Bàn đạp": "ペダル",
  "Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có thì là mô tô điện / xe máy điện.":
    "電動アシスト自転車の見分け方：ペダルがあり、こいで走れる。なければ電動オートバイ/電動バイク。",
  "Thân xe, yếm, sàn để chân": "車体・前カバー・足置きの床",
  "Xe máy điện chạy hoàn toàn bằng động cơ điện, không có bàn đạp. Tùy công suất động cơ và vận tốc thiết kế, xe là xe gắn máy (không lớn hơn 04 kW, không lớn hơn 50 km/h) hoặc xe mô tô.":
    "電動バイクは電動モーターだけで走り、ペダルがない。モーター出力と設計速度により、原動機付二輪車（4 kW以下、50 km/h以下）またはオートバイになる。",
  "Yên xe, tay dắt sau": "シート・後ろの取っ手",
  "Người lái chỉ được chở một người; được chở tối đa hai người trong một số trường hợp luật cho phép, như chở trẻ em dưới 12 tuổi.":
    "運転者が乗せられるのは一人だけ。12歳未満の子どもを乗せる場合など、法律が認める一部の場合は最大二人まで。",
  "Cốp dưới yên (pin, mũ bảo hiểm)": "シート下トランク（バッテリー・ヘルメット）",
  "Cốp rộng chứa pin và đồ dùng. Khi đi xe, người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "バッテリーや荷物を入れる広いトランク。乗るときは運転者も同乗者も基準に合ったヘルメットをかぶり、あごひもを正しく締めなければならない。",
  Pin: "バッテリー",
  "Nguồn điện của xe, đặt trong cốp dưới yên. Sạc ở nơi khô ráo, thoáng mát; không tự ý tháo, sửa pin.":
    "車両の電源で、シート下トランクに入っている。乾いた涼しく風通しのよい場所で充電し、自分で分解・修理しない。",
  "Bộ điều khiển động cơ": "モーターコントローラー",
  "Nhận lệnh từ tay ga để điều khiển động cơ. Khi giảm ga, động cơ phát điện sạc lại pin (phanh tái sinh).":
    "スロットルの指示を受けてモーターを制御する。スロットルを戻すとモーターが発電してバッテリーを充電する（回生ブレーキ）。",
  "Động cơ điện nằm ngay trong may-ơ bánh sau. Phanh tái sinh thu hồi năng lượng khi giảm ga, giúp tăng quãng đường và đỡ mòn má phanh. Bánh sau có phanh đùm (tang trống) ở bên trái.":
    "電動モーターは後輪のハブの中にある。回生ブレーキはスロットルを戻すとエネルギーを回収し、走行距離をのばしブレーキパッドの摩耗を減らす。後輪の左側にドラムブレーキがある。",
  "Bánh trước, phanh đĩa": "前輪・ディスクブレーキ",
  "Vành đúc 5 chấu kép. Phanh đĩa ở bên trái bánh trước, điều khiển bằng tay phanh phải.":
    "5本ダブルスポークの鋳造ホイール。ディスクブレーキは前輪の左側にあり、右のブレーキレバーで操作する。",
  "Ống lồng có giảm chấn thủy lực, giúp xe êm khi đi qua chỗ xóc, ổ gà.": "油圧ダンパー付きのテレスコピックフォークで、でこぼこや穴でも乗り心地がよい。",
  "Càng sau, giảm xóc sau": "スイングアーム・リアサスペンション",
  "Hai giảm xóc lò xo có giảm chấn thủy lực; càng sau giữ bánh sau, càng bên trái to bản.":
    "油圧ダンパー付きのばね式サスペンションが2本。スイングアームが後輪を支え、左側のアームが太い。",
  "Tay phải: tay ga và phanh trước; tay trái: phanh sau. Khi cần dừng, bóp đều cả hai phanh.":
    "右手：スロットルと前ブレーキ、左手：後ろブレーキ。止まるときは両方のブレーキを均等に握る。",
  "Đồng hồ (tốc độ, mức pin)": "メーター（速度・電池残量）",
  "Báo tốc độ, mức pin, quãng đường. Nhìn đồng hồ để đi đúng tốc độ cho phép.": "速度・電池残量・距離を表示する。メーターを見て制限速度を守ろう。",
  "Đèn pha LED, xi nhan trước": "LEDヘッドライト・前ウインカー",
  "Đèn pha LED dạng thấu kính chiếu sáng phía trước; dải LED trên yếm là đèn xi nhan báo rẽ.":
    "レンズ式のLEDヘッドライトが前を照らす。前カバーのLEDラインは曲がるときのウインカー。",
  "Đèn hậu, xi nhan sau, phản quang": "テールライト・後ろウインカー・反射板",
  "Đèn hậu LED sáng hơn khi bóp phanh; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "ブレーキを握るとLEDテールライトが明るくなる。赤い反射板で暗いときも後ろの車から見えやすい。",
  "Biển số xe": "ナンバープレート",
  "Xe máy điện là xe cơ giới: phải đăng ký và gắn biển số.": "電動バイクは動力車両：登録してナンバープレートを付けなければならない。",
  "Chân chống giữa, chân chống nghiêng": "センタースタンド・サイドスタンド",
  "Dựng xe khi dừng, đỗ. Gạt chân chống lên trước khi cho xe chạy.": "止まる・駐車するときに車体を立てる。走り出す前にスタンドを上げよう。",
  "Thân xe, yếm, ốp sườn": "車体・前カバー・サイドカバー",
  "Xe gắn máy có dung tích xi-lanh không lớn hơn 50 cm³; người đủ 16 tuổi được điều khiển. Xe số cùng dáng nhưng dung tích lớn hơn 50 cm³ là xe mô tô: phải đủ 18 tuổi và có giấy phép lái xe hạng A1.":
    "原動機付二輪車は排気量50 cm³以下で、満16歳以上なら運転できる。同じ形でも排気量が50 cm³を超えるギア付きバイクはオートバイ：満18歳以上でA1種免許が必要。",
  "Hộc đồ dưới yên": "シート下の収納",
  "Hộc nhỏ để giấy tờ xe và bộ dụng cụ. Người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "車両の書類と工具を入れる小さな収納。運転者も同乗者も基準に合ったヘルメットをかぶり、あごひもを正しく締めなければならない。",
  "Bình xăng": "燃料タンク",
  "Nằm dưới yên, nắp xăng mở khi lật yên. Chỉ đổ xăng khi đã tắt máy; không hút thuốc, không dùng lửa gần nơi đổ xăng.":
    "シートの下にあり、シートを上げると給油口がある。給油はエンジンを止めてから。給油場所の近くでたばこや火を使わない。",
  "Động cơ": "エンジン",
  "Động cơ xăng, xi-lanh nằm ngang chĩa ra trước. Nắp tròn to bên phải che bộ ly hợp, nắp nhỏ bên trái che bộ phát điện.":
    "ガソリンエンジンで、シリンダーが前向きに水平に寝ている。右の大きな丸いカバーはクラッチ、左の小さいカバーは発電機をおおう。",
  "Ống xả": "マフラー",
  "Bên phải xe, dẫn khí thải ra phía sau. Ống xả rất nóng khi xe vừa chạy: không chạm tay, chân vào; lên xuống xe ở bên trái.":
    "車体の右側にあり、排気ガスを後ろへ出す。走った直後はとても熱い：手や足でさわらず、乗り降りは左側から。",
  "Hộp xích": "チェーンケース",
  "Bên trái xe, che xích tải truyền lực từ động cơ tới bánh sau; giữ xích sạch, tránh quấn quần áo.":
    "車体の左側にあり、エンジンの力を後輪に伝えるチェーンをおおう。チェーンをきれいに保ち、服の巻き込みを防ぐ。",
  "Bánh trước, phanh đùm": "前輪・ドラムブレーキ",
  "Vành nan hoa 17 inch. Phanh đùm (tang trống) bánh trước điều khiển bằng tay phanh phải.":
    "17インチのスポークホイール。前輪のドラムブレーキは右のブレーキレバーで操作する。",
  "Bánh sau, phanh đùm": "後輪・ドラムブレーキ",
  "Nhận lực từ động cơ qua xích. Phanh đùm bánh sau điều khiển bằng bàn đạp phanh bên phải.":
    "エンジンの力をチェーンで受ける。後輪のドラムブレーキは右のブレーキペダルで操作する。",
  "Ống lồng có lò xo và dầu giảm chấn, giúp xe êm khi đi qua chỗ xóc, ổ gà.":
    "ばねと減衰オイル入りのテレスコピックフォークで、でこぼこや穴でも乗り心地がよい。",
  "Hai giảm xóc lò xo đỡ phần sau xe; càng sau giữ trục bánh sau.": "2本のばね式サスペンションが車体の後ろを支え、スイングアームが後輪の軸を支える。",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau. Biển số gắn trên chắn bùn sau.":
    "車輪からはねる水や泥が乗る人や後ろの人にかかるのを防ぐ。ナンバープレートは後ろの泥よけに付いている。",
  "Tay lái, tay ga, tay phanh": "ハンドル・スロットル・ブレーキレバー",
  "Tay phải: tay ga, tay phanh trước, nút đề. Tay trái: công tắc đèn pha/cốt, xi nhan, còi – không có tay phanh. Khi dừng, bóp phanh trước và đạp phanh sau cùng lúc.":
    "右手：スロットル、前ブレーキレバー、セルボタン。左手：ハイ/ロー切替、ウインカー、ホーン — ブレーキレバーはない。止まるときは前ブレーキを握り、後ろブレーキを同時に踏む。",
  "Đồng hồ (tốc độ, xăng, số)": "メーター（速度・燃料・ギア）",
  "Báo tốc độ, mức xăng, số đang gài (N, 1–4), đèn xi nhan, đèn pha. Nhìn đồng hồ để đi đúng tốc độ cho phép.":
    "速度、燃料、入っているギア（N、1〜4）、ウインカー、ヘッドライトを表示する。メーターを見て制限速度を守ろう。",
  "Ổ khóa": "キーシリンダー",
  "Bật, tắt máy và khóa cổ xe; có nắp che chống bẻ khóa. Rút chìa khóa khi rời xe.":
    "エンジンのオン・オフとハンドルロックをする。いたずら防止のカバー付き。車から離れるときはキーを抜こう。",
  "Đèn pha, xi nhan trước": "ヘッドライト・前ウインカー",
  "Đèn pha chiếu sáng phía trước khi trời tối; hai đèn xi nhan báo rẽ, chuyển làn.":
    "暗いときヘッドライトが前を照らし、2つのウインカーで曲がる・車線変更を知らせる。",
  "Đèn hậu, xi nhan sau": "テールライト・後ろウインカー",
  "Đèn hậu sáng hơn khi phanh; xi nhan sau báo rẽ; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "ブレーキでテールライトが明るくなり、後ろのウインカーで曲がることを知らせる。赤い反射板で暗いときも後ろの車から見えやすい。",
  "Xe gắn máy là xe cơ giới: phải đăng ký và gắn biển số.": "原動機付二輪車は動力車両：登録してナンバープレートを付けなければならない。",
  "Cần số": "シフトペダル",
  "Bên trái, gạt bằng chân trái để sang số: đạp mũi chân để lên số, đạp gót chân để về số. Đèn N trên đồng hồ sáng khi xe ở số 0.":
    "左側にあり、左足で操作する：つま先で踏むとシフトアップ、かかとで踏むとシフトダウン。ニュートラルのときメーターのNランプが点く。",
  "Bàn đạp phanh sau": "後ろブレーキペダル",
  "Bên phải, đạp bằng chân phải để phanh bánh sau.": "右側にあり、右足で踏んで後輪にブレーキをかける。",
  "Cần đạp khởi động": "キックスターター",
  "Bên phải. Dùng để nổ máy khi ắc quy yếu hoặc đề không nổ; gập cần lại sau khi máy đã nổ.":
    "右側。バッテリーが弱いときやセルでかからないときにエンジンをかける。かかったらレバーをたたむ。",
  "Chân chống, gác chân": "スタンド・ステップ",
  "Chân chống giữa và chân chống nghiêng (bên trái) dựng xe khi đỗ; gạt chân chống lên trước khi cho xe chạy. Người ngồi sau đặt chân lên gác chân sau.":
    "センタースタンドとサイドスタンド（左側）で駐車時に車体を立てる。走り出す前にスタンドを上げよう。後ろに乗る人は後ろのステップに足を置く。",
  "QCVN 68:2013/BGTVT – Quy chuẩn kỹ thuật quốc gia về xe đạp điện": "QCVN 68:2013/BGTVT — 電動アシスト自転車に関する国家技術規準",
  "QCVN 68:2013/BGTVT": "QCVN 68:2013/BGTVT",
  "Sửa đổi 1:2015 QCVN 68:2013/BGTVT (Thông tư 66/2015/TT-BGTVT)": "QCVN 68:2013/BGTVT 改正1:2015（通達66/2015/TT-BGTVT）",
  "Nghị định 151/2024/NĐ-CP": "政令151/2024/NĐ-CP",
  "Nghị định 168/2024/NĐ-CP": "政令168/2024/NĐ-CP",
  "Điều 26 khoản 1": "第26条第1項",
  "Điều kiện hoạt động của xe thô sơ quy định tại điểm a, điểm b, điểm c, điểm e khoản 2 Điều 34 Luật Trật tự, an toàn giao thông đường bộ bao gồm:":
    "道路交通秩序・安全法第34条第2項a、b、c、e号に定める非動力車両の運行条件は次のとおり：",
  "a) Hệ thống, bộ phận hãm có hiệu lực;": "a) 制動装置・制動部品が有効であること；",
  "b) Có bộ phận phát âm thanh cảnh báo (còi, chuông);": "b) 警告音を出す部品（ホーン、ベル）があること；",
  "c) Có đèn chiếu sáng hoặc tấm phản quang phía trước; phía sau phải có đèn tín hiệu hoặc tấm phản quang.":
    "c) 前に照明灯または反射板があり、後ろには信号灯または反射板がなければならない。",
  "mục 2.1.1.4": "2.1.1.4項",
  "Xe phải có: đèn chiếu sáng phía trước, tấm phản quang phía sau, thiết bị cảnh báo bằng âm thanh, thiết bị hiển thị mức năng lượng điện.":
    "車両には、前照灯、後部反射板、音による警告装置、電池残量表示装置がなければならない。",
  "mục 2.1.9.4 (bộ điều khiển điện), điểm b": "2.1.9.4項（電気コントローラー）b号",
  "b) Phải có tính năng ngắt nguồn năng lượng trợ lực điện khi ngừng đạp chân hoặc khi vận tốc của Xe lớn hơn 25 km/h (chỉ áp dụng đối với Xe trợ lực điện).":
    "b) こぐのを止めたとき、または車両の速度が25 km/hを超えたときに電動アシストの電源を切る機能がなければならない（電動アシスト車のみに適用）。",
  "mục 2.1.10.1": "2.1.10.1項",
  "Xe phải trang bị hai hệ thống phanh có cơ cấu điều khiển và dẫn động độc lập với nhau, trong đó ít nhất một hệ thống phanh tác động lên bánh trước và ít nhất một hệ thống phanh tác động lên bánh sau.":
    "車両には、操作機構と伝達機構が互いに独立した2つのブレーキ装置を備え、少なくとも1つが前輪に、少なくとも1つが後輪に作用しなければならない。",
  "mục 1.4 Dấu hiệu phân loại": "1.4項 分類の特徴",
  "a) Có bàn đạp;": "a) ペダルがあること；",
  "b) Xe phải vận hành được bằng cách sử dụng cơ cấu đạp chân (có hệ thống, cơ cấu dẫn động lực từ bàn đạp đến bánh xe).":
    "b) ペダル機構を使って運転できること（ペダルから車輪へ力を伝える装置・機構があること）。",
  "Các loại xe điện hai bánh không có các đặc điểm nêu tại điểm a, b nói trên sẽ thuộc loại mô tô điện hoặc xe máy điện.":
    "上記a、b号の特徴を持たない二輪電動車は、電動オートバイまたは電動バイクに分類される。",
  "mục 2.1.3.2": "2.1.3.2項",
  "Công suất động cơ điện của Xe phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 250 W.":
    "車両の電動モーターの出力は技術資料に合致し、250 Wを超えてはならない。",
  "mục 2.1.4": "2.1.4項",
  "Vận tốc lớn nhất của Xe khi vận hành bằng động cơ điện phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 25 km/h.":
    "電動モーターで走るときの車両の最高速度は技術資料に合致し、25 km/hを超えてはならない。",
  "mục 2.1.8.2": "2.1.8.2項",
  "Tổng điện áp danh định của ắc quy không lớn hơn 48 V. Điện áp của ắc quy không được nhỏ hơn điện áp danh định và không vượt quá 15% so với điện áp danh định.":
    "バッテリーの定格電圧の合計は48 V以下。バッテリーの電圧は定格電圧を下回らず、定格電圧の15%を超えて上回ってはならない。",
  "Điều 14 khoản 1 điểm a": "第14条第1項a号",
  "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông":
    "第14条 交通参加時の車両の条件に関する規定に違反したオートバイ、原動機付二輪車およびこれらに類する車両の運転者に対する処罰・運転免許の減点",
  "a) Điều khiển xe không có còi; đèn soi biển số; đèn báo hãm; gương chiếu hậu bên trái người điều khiển hoặc có nhưng không có tác dụng;":
    "a) ホーン、ナンバー灯、ブレーキランプ、運転者左側のバックミラーがない、またはあっても機能しない車両を運転すること；",
  "Điều 14 khoản 1 điểm b": "第14条第1項b号",
  "b) Điều khiển xe không có đèn tín hiệu hoặc có nhưng không có tác dụng;": "b) 信号灯がない、またはあっても機能しない車両を運転すること；",
  "Điều 14 khoản 1 điểm c": "第14条第1項c号",
  "c) Điều khiển xe không có đèn chiếu sáng gần, xa hoặc có nhưng không có tác dụng, không đúng tiêu chuẩn thiết kế;":
    "c) ロービーム・ハイビームがない、またはあっても機能しない、設計基準に合わない車両を運転すること；",
  "Điều 14 khoản 1 điểm d": "第14条第1項d号",
  "d) Điều khiển xe không có hệ thống hãm hoặc có nhưng không có tác dụng, không bảo đảm tiêu chuẩn kỹ thuật;":
    "d) 制動装置がない、またはあっても機能しない、技術基準を満たさない車両を運転すること；",
  "Điều 14 khoản 3 điểm b": "第14条第3項b号",
  "b) Điều khiển xe gắn biển số không đúng vị trí, không đúng quy cách theo quy định; gắn biển số không rõ chữ, số hoặc sơn, dán lên chữ, số của biển số xe; gắn biển số bị bẻ cong, che lấp, làm thay đổi chữ, số, màu sắc (của chữ, số, nền biển số xe), hình dạng, kích thước của biển số xe; sử dụng chất liệu, vật liệu, thiết bị làm thay đổi khả năng nhận diện thông tin biển số xe của phương tiện, thiết bị kỹ thuật nghiệp vụ.":
    "b) ナンバープレートの取付位置・規格が規定どおりでない車両、文字・数字が不鮮明なもの、文字・数字の上に塗る・貼るもの、曲げる・覆う、または文字・数字・色（文字・数字・地色）・形状・寸法を変えたナンバープレートを付けた車両を運転すること。取締り用の機器がナンバーを識別する性能を変える物質・材料・装置を使うこと。",
  "Máy chưa hiển thị được 3D. Các bộ phận của {xe}: {ds}.": "この端末では3Dを表示できません。{xe}の部品：{ds}。",
  "Chọn xe": "車を選ぶ",
  "{xe} 3D – đã bóc tách": "{xe} 3D — 分解済み",
  "{xe} 3D – nguyên chiếc": "{xe} 3D — 組み立て済み",
  "Ghép lại": "元に戻す",
  "Bóc tách": "分解する",
  "Kéo để xoay · cuộn / chụm hai ngón để phóng to · bấm vào bộ phận để làm nổi bật và xem · bấm ra chỗ trống để bỏ chọn":
    "ドラッグで回転 · スクロール/ピンチで拡大 · 部品をタップして強調表示 · 何もない所をタップで選択解除",
  "Tên gọi minh hoạ – các văn bản đang có chưa quy định riêng về bộ phận này.": "説明用の名前 — 手元の文書にはこの部品に関する個別の規定がない。",
  "Bấm “Bóc tách”, rồi bấm vào một bộ phận (trên xe hoặc trên nhãn) để xem.": "「分解する」を押してから、部品（車体またはラベル）をタップして見よう。",
  "có căn cứ": "根拠あり",
  "Xe đạp điện hay xe máy điện?": "電動アシスト自転車？電動バイク？",
  "Nhìn bàn đạp: xe đạp điện phải có bàn đạp và đạp chạy được. Xe điện hai bánh không có các đặc điểm đó thuộc loại mô tô điện hoặc xe máy điện.":
    "ペダルを見よう：電動アシスト自転車にはペダルがあり、こいで走れなければならない。その特徴がない二輪電動車は電動オートバイまたは電動バイク。",
  "Chuyên đề · Bóc tách 3D": "テーマ · 3D分解",
  "Cấu tạo xe đạp, xe đạp điện, xe máy": "自転車・電動アシスト自転車・バイクのしくみ",
  "Bấm “Bóc tách” để các bộ phận tách ra, bấm vào từng bộ phận để biết nó dùng để làm gì và luật, quy chuẩn yêu cầu gì.":
    "「分解する」を押すと部品が離れる。部品をタップして、何に使うのか、法律や基準が何を求めているのかを知ろう。",
  "Bóc tách mũ bảo hiểm": "ヘルメットを分解",
  "Trò chơi: Kiểm tra xe trước khi đi": "ゲーム：出発前の車両点検",
  "Nguồn và giới hạn": "出典と限界",
  "Căn cứ trích nguyên văn: Luật 36/2024/QH15; {nd151} (Điều 26 – chép từ ảnh trang, chờ đối chiếu); {qc68}; {sd1}. Hình 3D là minh hoạ, không theo bản vẽ kỹ thuật. Yêu cầu kỹ thuật riêng cho từng bộ phận xe máy (đèn, gương, phanh…) cần thêm quy chuẩn xe mô tô, xe gắn máy – chưa có trong thư mục văn bản.":
    "原文のまま引用した根拠：法律36/2024/QH15、{nd151}（第26条 — ページ画像から書き写したもので照合待ち）、{qc68}、{sd1}。3Dモデルはイメージで、技術図面ではない。バイクの各部品（ライト、ミラー、ブレーキなど）の個別の技術要件には、オートバイ・原動機付二輪車の基準が必要だが、まだ文書フォルダにない。訳文は参考であり、ベトナム語の原文が正式なものである。",
  "Đèn xe": "車両の灯火",
  "Trời tối": "夜",
  "Đèn pha": "ヘッドライト",
  "Xi nhan trái": "左ウインカー",
  "Xi nhan phải": "右ウインカー",
};
export default dict;
