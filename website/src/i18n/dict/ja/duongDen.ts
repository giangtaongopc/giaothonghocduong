// Từ điển Con đường đến trường (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Tuyến thành phố": "都市ルート",
  "Tuyến đồng bằng, sông nước": "平野・水辺ルート",
  "Tuyến miền núi": "山間部ルート",
  "Ngõ, hẻm khu dân cư": "住宅街の路地",
  "Ra khỏi nhà: ngõ hẹp, nhà sát đường, xe ra vào cổng bất ngờ.": "家を出ると：狭い路地、道路ぎわの家、門から急に出入りする車。",
  "Ngõ, hẻm hẹp, nhà cửa sát mép đường, nhiều chỗ không có vỉa hè.": "狭い路地で、家が道路の端に接していて、歩道がない所も多い。",
  "Xe máy, xe đạp ra vào cổng nhà bất ngờ; em nhỏ hay chơi trước cửa.": "バイクや自転車が門から急に出入りし、小さな子が家の前でよく遊んでいる。",
  "Theo Luật Đường bộ, ngõ, ngách, kiệt, hẻm trong đô thị là một phần của đường đô thị.": "道路法では、都市の路地・小路は都市道路の一部とされている。",
  "Ngõ không có vỉa hè: đi sát mép đường bên phải theo chiều đi của mình.": "歩道のない路地では、自分の進む方向に向かって右端に寄って歩く。",
  "Đạp xe ra đầu ngõ, chỗ tầm nhìn bị che khuất: quan sát, giảm tốc độ hoặc dừng lại rồi mới ra đường lớn.":
    "自転車で見通しの悪い路地の出口に来たら、よく見て減速するか止まってから大通りに出る。",
  "Trong khu đông dân cư, người điều khiển xe phải quan sát, giảm tốc độ.": "人口密集地域では、運転者はよく見て減速しなければならない。",
  "Đường làng, đường thôn": "村の道",
  "Đường nhỏ giữa đồng: không vỉa hè, trâu bò, ổ gà.": "田んぼの中の細い道：歩道なし、水牛や牛、穴ぼこ。",
  "Đường nhỏ nối các xóm, hai bên là ruộng, vườn; thường không có vỉa hè, có khi không có cả lề.":
    "集落を結ぶ細い道で、両側は田畑や庭。たいてい歩道がなく、路肩さえないこともある。",
  "Hay gặp trâu bò, xe công nông, xe chở nông sản; mặt đường có thể gồ ghề, ổ gà.":
    "水牛や牛、農耕車、農産物を運ぶ車によく出会い、路面はでこぼこで穴があることもある。",
  "Luật Đường bộ gọi đây là đường thôn.": "道路法ではこれを村道という。",
  "Không có vỉa hè, lề đường: đi sát mép đường bên phải theo chiều đi của mình.": "歩道も路肩もないときは、自分の進む方向に向かって右端に寄って歩く。",
  "Luật cấm thả vật nuôi trên đường – nhưng em vẫn có thể gặp trâu bò: đi chậm, quan sát, chờ chúng qua hết.":
    "法律は道路に家畜を放すことを禁じているが、それでも水牛や牛に出会うことがある。ゆっくり進み、よく見て、全部通り過ぎるまで待とう。",
  "Gặp biển cảnh báo hay chướng ngại vật trên đường: quan sát, giảm tốc độ.": "警戒標識や路上の障害物を見たら、よく見て減速する。",
  "Cầu hẹp, đường ngầm": "狭い橋・洗い越し",
  "Qua suối, qua sông: cầu chỉ đủ một xe, đường tràn nước lũ.": "沢や川を渡る：車1台分しかない橋、洪水であふれる道。",
  "Cầu hẹp: phần xe chạy chỉ đủ cho một xe, xe hai đầu cầu phải nhường nhau.": "狭い橋：車道は1台分しかなく、両端の車は互いに譲り合わなければならない。",
  "Đường ngầm (đường tràn): đoạn đường vượt qua suối, mùa mưa nước có thể chảy tràn qua mặt đường.":
    "洗い越し（越流道路）：沢を横切る区間で、雨季には水が路面を越えて流れることがある。",
  "Qua cầu hẹp, đường ngầm: quan sát, giảm tốc độ hoặc dừng lại.": "狭い橋や洗い越しを通るときは、よく見て減速するか停止する。",
  "Gặp cầu hẹp: đi chậm, nhường nhau, dừng lại chờ ở đầu cầu khi có xe đang qua.":
    "狭い橋では、ゆっくり進み、譲り合い、他の車が渡っているときは橋のたもとで止まって待つ。",
  "Nước đang chảy tràn qua đường ngầm: không lội, không cố đi xe qua – chờ nước rút hoặc đi đường khác.":
    "洗い越しに水が流れているときは、歩いて渡ったり無理に車で渡ったりしない。水が引くのを待つか、別の道を通ろう。",
  "Chỗ cắt đường sắt": "踏切",
  "Đường ngang: rào chắn, đèn đỏ nhấp nháy, chuông kêu.": "踏切：遮断機、点滅する赤色灯、鳴る警報機。",
  "Chỗ đường bộ cắt ngang đường sắt gọi là đường ngang.": "道路が鉄道を横切る場所を踏切という。",
  "Có nơi có rào chắn, đèn đỏ nhấp nháy, chuông và người gác; có nơi không có gì cả – phải tự quan sát.":
    "遮断機・赤色点滅灯・警報機・警手がある踏切もあれば、何もない踏切もある。自分でよく確かめなければならない。",
  "Tàu hoả rất nặng, không thể dừng gấp hay đánh lái tránh người.": "列車はとても重く、急に止まったり人をよけたりできない。",
  "Có hiệu lệnh của người gác, đèn đỏ nhấp nháy, chuông kêu hoặc rào chắn đang hạ: dừng lại bên phải đường, trước vạch dừng.":
    "警手の合図、赤色灯の点滅、警報音、または遮断機が下りてきたら、道路の右側、停止線の手前で止まる。",
  "Đường ngang không có người gác, rào chắn, chuông, đèn: dừng trước vạch, nhìn hai phía, không có tàu mới đi qua.":
    "警手・遮断機・警報機・信号灯のない踏切では、停止線の手前で止まり、両側を見て、列車が来ないときだけ渡る。",
  "Không tự mở lối đi tắt qua đường sắt.": "線路を横切る近道を勝手に作らない。",
  "Đường phố lớn": "大通り",
  "Nhiều làn, xe tải, xe buýt, có làn và đường riêng cho từng loại xe.": "車線が多く、トラックやバスが走り、車種ごとの専用車線・道路がある。",
  "Đường phố là một loại đường đô thị.": "街路は都市道路の一種である。",
  "Nhiều làn xe, có vỉa hè, dải phân cách; xe tải, xe buýt, ô tô chạy nhanh.": "車線が多く、歩道と中央分離帯がある。トラック、バス、乗用車が速く走る。",
  "Có đường dành riêng cho người đi bộ, có đoạn cấm một số loại xe.": "歩行者専用道路があり、一部の車種が通行禁止の区間もある。",
  "Đi xe đạp: đi hàng một, nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.": "自転車は一列で走り、軽車両用の通行帯がある所ではそこを走る。",
  "Đi bộ: không vượt qua dải phân cách, không đu bám vào xe đang chạy.": "歩くとき：中央分離帯を乗り越えたり、走っている車にぶら下がったりしない。",
  "Tránh xa đầu xe và hông phải xe tải, xe buýt – đó là vùng tài xế khó nhìn thấy (xem chuyên đề Điểm mù).":
    "トラックやバスの前と右側から離れよう。そこは運転手から見えにくい場所だ（テーマ「死角」を見てね）。",
  "Ngã tư": "交差点",
  "Đèn tín hiệu, vạch dừng, xe rẽ cắt ngang.": "信号機、停止線、横切って曲がる車。",
  "Hai hay nhiều đường cắt nhau. Có nơi có đèn xanh – vàng – đỏ, có nơi không có đèn.": "2本以上の道路が交わる。青・黄・赤の信号がある所もない所もある。",
  "Có vạch dừng, vạch qua đường cho người đi bộ; xe rẽ phải, rẽ trái cắt ngang đường em đi.":
    "停止線や横断歩道があり、右折・左折する車があなたの進路を横切る。",
  "Đèn đỏ là cấm đi.": "赤信号は進んではいけない。",
  "Đèn vàng phải dừng lại trước vạch dừng (trừ khi đã đi trên hoặc qua vạch dừng).":
    "黄信号では停止線の手前で止まる（すでに停止線上にいるか越えている場合を除く）。",
  "Đi bộ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường và làm theo tín hiệu.": "歩いて渡るときは、信号機と横断歩道のある場所で、信号に従って渡る。",
  "Vòng xuyến": "ラウンドアバウト",
  "Đảo tròn giữa nút giao, xe chạy vòng quanh.": "交差点の中央に円形の島があり、車はその周りを回る。",
  "Nơi giao nhau có đảo tròn ở giữa; xe muốn rẽ phải chạy vòng quanh đảo theo chiều mũi tên.":
    "中央に円形の島がある交差点で、曲がりたい車は矢印の向きに島を回らなければならない。",
  "Nơi có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên trái.": "ラウンドアバウトの標識がある所では、左から来る車に道を譲る。",
  "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên phải.":
    "ラウンドアバウトの標識がない交差点では、右から来る車に道を譲る。",
  "Đoạn đường thi công": "工事区間",
  "Rào chắn, máy xúc, công nhân, đường thu hẹp.": "柵、ショベルカー、作業員、狭くなった道路。",
  "Đoạn đường đang đào, sửa, làm mới: có rào chắn, cọc tiêu, máy xúc, công nhân mặc áo phản quang.":
    "掘削・修理・新設中の区間：柵、標識柱、ショベルカー、反射ベストを着た作業員がいる。",
  "Mặt đường bị thu hẹp, có đất đá, hố đào.": "路面が狭くなり、土砂や掘った穴がある。",
  "Nơi thi công phải có người cảnh báo, hướng dẫn, báo hiệu và rào chắn – em đi theo hướng dẫn, không vào trong rào.":
    "工事現場には警告・誘導する人、標識、柵がなければならない。誘導に従い、柵の中に入らない。",
  "Khu vực đang thi công: quan sát, giảm tốc độ.": "工事中の区域では、よく見て減速する。",
  "Bến xe buýt": "バス停",
  "Đi học bằng xe buýt: chờ, lên, xuống, qua đường.": "バスで通学：待つ、乗る、降りる、道路を渡る。",
  "Chỗ xe buýt dừng đón trả khách, thường có mái chờ và biển ghi số tuyến.": "バスが乗客を乗せ降ろしする場所で、ふつう屋根付きの待合所と路線番号の標識がある。",
  "Không đu, bám vào xe đang chạy.": "走っている車にぶら下がったりつかまったりしない。",
  "Gần điểm dừng có khách đang lên, xuống xe, người điều khiển xe phải quan sát, giảm tốc độ.":
    "乗客が乗り降りしている停留所の近くでは、運転者はよく見て減速しなければならない。",
  "Xuống xe buýt: đợi xe đi khỏi, rồi mới qua đường ở nơi có vạch kẻ đường – không băng qua ngay trước đầu xe.":
    "バスを降りたら、バスが発車するのを待ってから横断歩道で渡る。バスのすぐ前を横切らない。",
  "Qua đường": "道路の横断",
  "Vạch kẻ đường, cầu vượt, hầm chui cho người đi bộ.": "横断歩道、歩道橋、地下横断歩道。",
  "Chỗ qua đường có thể là vạch kẻ đường, đèn tín hiệu cho người đi bộ, cầu vượt hoặc hầm chui.":
    "横断できる場所は、横断歩道、歩行者用信号、歩道橋、地下道などがある。",
  "Biển cho tài xế (tam giác vàng) đặt TRƯỚC chỗ qua đường; biển chỉ dẫn (xanh) đặt NGAY TẠI chỗ qua đường.":
    "運転手向けの標識（黄色の三角）は横断場所の手前に、案内標識（青）は横断場所そのものに設置される。",
  "Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm. Không có thì quan sát xe tới, qua khi an toàn và giơ tay ra hiệu.":
    "信号機、横断歩道、歩道橋、地下道のある場所でだけ渡る。ないときは、来る車をよく見て、安全なときに手を挙げて合図しながら渡る。",
  "Tại vạch kẻ đường dành cho người đi bộ, người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.":
    "横断歩道では、運転者はよく見て減速するか停止しなければならない。",
  "Không trèo qua dải phân cách giữa đường.": "道路中央の分離帯を乗り越えない。",
  "Cổng trường": "校門",
  "Giờ tan học: đông học sinh, xe đón đứng lộn xộn.": "下校時間：生徒が多く、迎えの車が乱雑に止まっている。",
  "Trước cổng trường giờ vào học, tan học rất đông học sinh, phụ huynh đứng đón, xe dừng đỗ hai bên đường.":
    "登校・下校時の校門前は生徒がとても多く、保護者が迎えに立ち、道路の両側に車が止まっている。",
  "Khu vực có trường học: người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.":
    "学校のある区域では、運転者はよく見て減速するか停止しなければならない。",
  "Đi trên vỉa hè, lề đường; không chạy ùa ra lòng đường.": "歩道や路肩を歩き、車道に飛び出さない。",
  "Qua đường ở vạch kẻ đường, nơi có người hướng dẫn.": "誘導する人がいる横断歩道で渡る。",
  "Đường đèo núi": "山の峠道",
  "Cua gấp, dốc dài, vực sâu, đá lở, đường trơn.": "急カーブ、長い坂、深い谷、落石、滑りやすい道。",
  "Đường men theo sườn núi: một bên vách đá, một bên vực sâu.": "山腹に沿った道：片側は岩壁、もう片側は深い谷。",
  "Nhiều khúc cua gấp, khuất tầm nhìn; dốc lên, dốc xuống dài.": "見通しの悪い急カーブが多く、長い上り坂・下り坂がある。",
  "Trời mưa: đường trơn, có thể có đá lở, sương mù.": "雨のとき：道が滑りやすく、落石や霧のこともある。",
  "Đường hẹp, đường vòng, đường đèo, dốc: quan sát, giảm tốc độ hoặc dừng lại.": "狭い道、カーブ、峠道、坂道では、よく見て減速するか停止する。",
  "Trời mưa, sương, đường trơn, nhiều đất đá: quan sát, giảm tốc độ.": "雨、霧、滑りやすい道、土砂が多いときは、よく見て減速する。",
  "Khu vực đá lở sau mưa lớn: không dừng, không đỗ xe.": "大雨の後の落石区域では、止まったり駐車したりしない。",
  "Bến phà, bến đò": "フェリー・渡し船の乗り場",
  "Qua sông: xếp hàng, xuống xe, lên xuống theo hướng dẫn.": "川を渡る：並ぶ、車から降りる、誘導に従って乗り降りする。",
  "Nơi người và xe lên phà, lên đò để sang sông; có cầu dẫn, người hướng dẫn.": "人や車がフェリーや渡し船に乗って川を渡る場所で、桟橋と誘導員がいる。",
  "Bến đò chở khách từ bờ này sang bờ kia có tên trong luật là bến khách ngang sông – một loại bến thủy nội địa.":
    "客を対岸へ運ぶ渡し船の乗り場は、法律では「川を横断する旅客乗り場」と呼ばれ、内陸水路の乗り場の一種である。",
  "Mỗi chiếc đò, chiếc phà được chở một số người tối đa (sức chở người). Chỉ người lái, thuyền viên và em bé dưới một tuổi không tính vào số đó – em là học sinh thì em được tính là một người.":
    "渡し船やフェリーには、乗せられる最大人数（定員）がある。数に入らないのは操縦者、乗組員、1歳未満の赤ちゃんだけで、生徒のあなたは1人と数えられる。",
  "Mặt nước sâu, đò có thể chòng chành khi sóng to hoặc khi người trên đò đứng dậy, dồn về một bên.":
    "水は深く、波が高いときや、乗っている人が立ち上がったり片側に寄ったりすると、船は揺れる。",
  "Đến bến phà: xếp hàng theo quy định, không làm cản trở giao thông.": "フェリー乗り場では、決まりどおりに並び、交通の妨げにならないようにする。",
  "Khi xe xuống phà, ở trên phà và khi lên bến, mọi người phải rời khỏi xe – trừ người lái xe và những người luật cho ở lại: trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh…":
    "車がフェリーに乗るとき、フェリー上、上陸するときは、全員車から降りなければならない。例外は運転者と、法律で乗ったままでよいとされる人（子ども、妊婦、高齢者や体の弱い人、障害者、病人など）だけ。",
  "Khi lên bến: người đi bộ lên trước, xe lên sau, theo hướng dẫn của người điều khiển giao thông.":
    "上陸するときは、歩行者が先、車が後で、交通誘導員の指示に従う。",
  "Trên đò, trên phà: làm đúng theo hướng dẫn của người lái đò, thuyền trưởng – lên, xuống, ngồi chỗ nào, để xe ở đâu.":
    "渡し船やフェリーでは、船頭や船長の指示どおりにする。乗り降りの仕方、座る場所、自転車を置く場所。",
  "Đò chở người phải có đủ áo phao hoặc dụng cụ cứu sinh cho số người được chở, và không được chở quá số người cho phép. Thấy đò đã đông kín người hoặc không có áo phao: đừng lên, chờ chuyến sau.":
    "人を乗せる船には、定員分の救命胴衣または救命器具がなければならず、定員を超えて乗せてはならない。船が満員だったり救命胴衣がなかったりしたら、乗らずに次の便を待とう。",
  "Đò chỉ được rời bến khi mọi người đã ngồi ổn định, xe đạp, xe máy đã xếp gọn: dắt xe lên đò thì để xe đúng chỗ người lái chỉ, rồi ngồi xuống.":
    "船は全員が落ち着いて座り、自転車やバイクがきちんと並べられてから出発できる。自転車を押して乗ったら、船頭が示す場所に置いて座ろう。",
  "Có giông, bão: đò không được rời bến. Em đừng nài người lái chở đi cho kịp giờ học – chờ trời yên hoặc báo thầy cô, bố mẹ.":
    "雷雨や嵐のときは船は出発できない。授業に間に合うようにと船頭に頼み込まず、天気が落ち着くのを待つか、先生や親に知らせよう。",
  "Mặc áo phao, cài chặt khóa suốt chuyến đi, kể cả khi em biết bơi. Ngồi yên giữa đò: không đứng dậy, không đùa nghịch, không ngồi lên mép đò, không thò tay chân xuống nước.":
    "泳げても、乗っている間ずっと救命胴衣を着てバックルをしっかり留めよう。船の真ん中に静かに座り、立ち上がらない、ふざけない、船べりに座らない、手足を水に入れない。",
  "Đường từ cánh đồng đi vào xóm đông nhà. Biển nào báo cho người đi đường: từ đây bắt đầu khu đông dân cư?":
    "田んぼから家の多い集落に入る道。「ここから市街地が始まる」と道路利用者に知らせる標識はどれ？",
  "Biển R.420 có hình nhà cửa, cao ốc màu trắng trên nền xanh. Biển R.421 cũng hình đó nhưng có vạch chéo – là HẾT khu đông dân cư.":
    "標識R.420は青地に白い家やビルの絵。R.421も同じ絵だが斜線があり、市街地の「終わり」を表す。",
  "Ra khỏi xóm, phía trước là đồng ruộng. Biển nào báo: hết khu đông dân cư?": "集落を出ると前は田んぼ。「市街地の終わり」を知らせる標識はどれ？",
  "Vạch chéo trên biển R.421 cho biết các quy định đi đường của khu đông dân cư đã hết hiệu lực.":
    "標識R.421の斜線は、市街地の通行規則が適用されなくなったことを示す。",
  "Đoạn đường làng hay có trâu bò được lùa qua đường. Biển nào báo trước cho người đi đường?":
    "この村の道では水牛や牛がよく追われて横切る。道路利用者に前もって知らせる標識はどれ？",
  'Biển tam giác có hình con bò là W.230 "Gia súc": đi chậm, quan sát, dừng lại để gia súc qua đường an toàn.':
    "牛の絵の三角標識はW.230「家畜に注意」。ゆっくり進み、よく見て、家畜が安全に渡れるよう止まる。",
  "Phía trước, mặt đường đang tốt bỗng gập ghềnh, nhiều ổ gà. Biển nào báo trước?":
    "前方で、よかった路面が急にでこぼこになり穴だらけになる。前もって知らせる標識はどれ？",
  "W.221a vẽ hai mô lồi trên mặt đường. Đừng nhầm với W.216a: mặt đường trũng xuống – đó là đường ngầm qua suối.":
    "W.221aは路面の2つのこぶを描いている。W.216a（路面がへこんでいる＝沢を渡る洗い越し）と間違えないように。",
  "Phía trước là cây cầu chỉ đủ cho một xe đi. Biển nào báo trước?": "前方に車1台分しか幅のない橋がある。前もって知らせる標識はどれ？",
  'W.212 "Cầu hẹp" vẽ hai mép cầu thắt lại. W.203b "Đường bị thu hẹp" chỉ báo một bên đường hẹp lại, không phải cầu.':
    "W.212「狭い橋」は橋の両端が狭まる絵。W.203b「幅員減少」は道路の片側が狭くなることを示すだけで、橋ではない。",
  "Đường vượt qua một con suối cạn, mùa mưa nước tràn qua mặt đường. Biển nào báo trước?":
    "道が浅い沢を横切り、雨季には水が路面を越えて流れる。前もって知らせる標識はどれ？",
  'W.216a "Đường ngầm" vẽ mặt đường trũng xuống chỗ nước chảy qua.': "W.216a「洗い越し」は、水が流れる所で路面がへこんでいる絵。",
  "Đường ngầm này thường xuyên có lũ quét. Biển nào phải đặt?": "この洗い越しではたびたび鉄砲水が起こる。設置しなければならない標識はどれ？",
  "W.216b giống W.216a nhưng có thêm dấu chấm than – báo nguy cơ lũ quét.": "W.216bはW.216aに似ているが、感嘆符が加わり、鉄砲水の危険を知らせる。",
  "Phía trước, đường cắt qua đường sắt có rào chắn. Biển nào báo trước?": "前方で、道路が遮断機のある線路を横切る。前もって知らせる標識はどれ？",
  "W.210 vẽ hàng rào chắn. W.211 vẽ đầu máy tàu – dùng khi KHÔNG có rào chắn.": "W.210は遮断柵の絵。W.211は機関車の絵で、遮断機が「ない」ときに使う。",
  "Đường cắt qua đường sắt, không có rào chắn, không có người gác. Biển nào báo trước?": "道路が遮断機も警手もない線路を横切る。前もって知らせる標識はどれ？",
  "W.211 vẽ đầu máy tàu hoả: không có rào chắn, em phải tự dừng lại nhìn hai phía.":
    "W.211は機関車の絵。遮断機がないので、自分で止まって両側を確かめなければならない。",
  "Con phố này chỉ dành cho người đi bộ, xe cơ giới không được đi vào. Biển nào đặt ở đầu phố?":
    "この通りは歩行者専用で、自動車は入れない。通りの入口に設置する標識はどれ？",
  "R.305 là biển hiệu lệnh tròn nền xanh: đường DÀNH CHO người đi bộ. P.112 cùng hình người nhưng là biển CẤM người đi bộ.":
    "R.305は青地の丸い指示標識で、歩行者「専用」の道。P.112も同じ人の絵だが、歩行者を「禁止」する標識。",
  "Lối lên cầu này không cho xe đạp đi qua. Biển nào đặt ở đầu lối lên?": "この橋への上り口は自転車が通れない。上り口に設置する標識はどれ？",
  "P.110a: vòng đỏ, vạch chéo đỏ, hình xe đạp – cấm xe đạp. Người dắt xe đạp thì không bị cấm.":
    "P.110a：赤い輪、赤い斜線、自転車の絵で自転車通行禁止。自転車を押して歩く人は禁止されない。",
  "Từ ngõ nhỏ bên phải hay có học sinh đạp xe đi ra đường lớn. Biển nào báo trước cho tài xế?":
    "右の細い路地から生徒が自転車で大通りへよく出てくる。運転手に前もって知らせる標識はどれ？",
  "W.226 là biển tam giác cảnh báo có người đi xe đạp cắt ngang – tài xế phải chú ý. P.110a lại là biển cấm xe đạp.":
    "W.226は自転車の横断を警告する三角標識で、運転手は注意しなければならない。P.110aは逆に自転車通行禁止の標識。",
  "Sắp tới ngã tư có đèn tín hiệu, nhưng đèn bị cây che khó nhìn. Biển nào báo trước?":
    "信号機のある交差点が近いが、木に隠れて信号が見にくい。前もって知らせる標識はどれ？",
  'W.209 "Giao nhau có tín hiệu đèn" vẽ cột đèn ba màu.': "W.209「信号機のある交差点」は3色の信号柱の絵。",
  "Ngoài phố, sắp tới ngã tư hai đường cùng cấp, không đường nào ưu tiên, không có đèn. Biển nào báo trước?":
    "街で、優先道路も信号もない同格の2本の道路の交差点が近い。前もって知らせる標識はどれ？",
  "W.205a vẽ dấu cộng – nơi đường giao nhau cùng cấp. I.401 lại báo đường em đang đi được ưu tiên.":
    "W.205aはプラス記号の絵で、同格の道路が交わる場所。I.401は逆に、今いる道路が優先道路であることを示す。",
  "Mọi xe phải dừng hẳn trước vạch rồi mới được đi tiếp. Biển nào?": "すべての車が線の手前で完全に止まってから進まなければならない。どの標識？",
  'R.122 "Dừng lại" hình bát giác đỏ, chữ STOP: buộc mọi xe dừng lại trước biển hoặc trước vạch.':
    "R.122「一時停止」は赤い八角形にSTOPの文字。すべての車は標識または線の手前で止まらなければならない。",
  "Phía trước là nút giao có đảo tròn ở giữa. Biển nào BÁO TRƯỚC cho người đi đường?":
    "前方に中央に円形の島がある交差点がある。道路利用者に「前もって知らせる」標識はどれ？",
  "W.206 là biển tam giác (báo trước). R.303 cùng hình mũi tên vòng nhưng là biển tròn xanh – lệnh bắt buộc chạy vòng, đặt ngay tại nút giao.":
    "W.206は三角の標識（予告）。R.303も同じ回る矢印だが青い丸の標識で、回って走ることを義務づける指示として交差点そのものに設置される。",
  "Ngay tại nút giao: biển nào BẮT BUỘC xe muốn chuyển hướng phải chạy vòng quanh đảo?":
    "交差点そのもので、曲がりたい車に島を回ることを「義務づける」標識はどれ？",
  "Biển tròn nền xanh là biển hiệu lệnh – bắt buộc làm theo. R.303: chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "青地の丸い標識は指示標識で、必ず従わなければならない。R.303：矢印の向きに安全島を回って走る。",
  "Phía trước có người và máy móc đang sửa mặt đường. Biển nào báo trước?": "前方で人と機械が路面を修理している。前もって知らせる標識はどれ？",
  'W.227 "Công trường" vẽ người cầm xẻng bên đống vật liệu: giảm tốc, không gây nguy hiểm cho người và máy đang làm việc.':
    "W.227「工事中」はシャベルを持った人と資材の山の絵。減速し、作業中の人や機械に危険を及ぼさない。",
  "Rào thi công chắn phía bên trái, xe phải đi vòng sang bên phải rào. Biển nào đặt trước rào?":
    "工事の柵が左側をふさいでいて、車は柵の右側を回らなければならない。柵の手前に設置する標識はどれ？",
  "R.302a: mũi tên chéo xuống bên phải – đi vòng chướng ngại vật sang phải. R.301d chỉ được rẽ phải ở nơi giao nhau, không phải đi vòng rào.":
    "R.302a：右下向きの斜めの矢印で、障害物を右側へ回る。R.301dは交差点で右折のみ可という意味で、柵を回ることではない。",
  "Chỗ xe buýt dừng đón trả khách. Biển nào chỉ dẫn chỗ này?": "バスが乗客を乗せ降ろしする場所。この場所を案内する標識はどれ？",
  'I.434a là biển chỉ dẫn (nền xanh, hình chữ nhật), có hình xe buýt và chữ "Bến xe buýt".':
    "I.434aは案内標識（青地の長方形）で、バスの絵と「Bến xe buýt」（バス停）の文字がある。",
  "Biển nào đặt TRƯỚC để báo cho tài xế: sắp tới chỗ người đi bộ cắt ngang?": "運転手に「歩行者の横断場所が近い」と知らせるため「手前に」設置する標識はどれ？",
  "W.224 là biển tam giác cảnh báo: các xe phải giảm tốc độ, nhường người đi bộ. I.423a cùng hình người trên vạch nhưng đặt ngay tại vị trí sang ngang.":
    "W.224は三角の警戒標識で、車は減速して歩行者に道を譲らなければならない。I.423aも同じ横断歩道上の人の絵だが、横断する場所そのものに設置する。",
  "Biển nào đặt NGAY TẠI chỗ người đi bộ sang ngang để chỉ dẫn vị trí này?": "歩行者が横断する場所「そのもの」に設置して、その位置を案内する標識はどれ？",
  "I.423a là biển chỉ dẫn nền xanh, trong có tam giác trắng hình người đi trên vạch: chỉ vị trí người đi bộ sang ngang.":
    "I.423aは青地の案内標識で、中に横断歩道を歩く人の白い三角がある。歩行者が横断する位置を示す。",
  "Đường rộng, xe chạy nhanh, có cầu vượt cho người đi bộ. Biển nào chỉ dẫn em lên cầu vượt?":
    "広い道で車が速く走り、歩道橋がある。歩道橋へ案内する標識はどれ？",
  "I.424a vẽ người đi LÊN bậc thang – cầu vượt. I.424c vẽ người đi XUỐNG – hầm chui.": "I.424aは階段を「上る」人の絵で歩道橋。I.424cは「下る」人の絵で地下道。",
  "Có hầm chui dưới đường cho người đi bộ. Biển nào chỉ dẫn lối xuống hầm?": "道路の下に歩行者用の地下道がある。地下道への降り口を案内する標識はどれ？",
  "I.424c: hầm chui qua đường cho người đi bộ.": "I.424c：地下横断歩道。",
  "Lối lên cầu này chỉ cho xe chạy, cấm người đi bộ qua lại. Biển nào?": "この橋の上り口は車専用で、歩行者は通行禁止。どの標識？",
  'P.112 "Cấm người đi bộ": vòng đỏ, vạch chéo đỏ trên hình người. R.305 cùng hình người nhưng nền xanh – đường DÀNH CHO người đi bộ.':
    "P.112「歩行者通行止め」：人の絵に赤い輪と赤い斜線。R.305も同じ人の絵だが青地で、歩行者「専用」の道。",
  "Sắp tới cổng trường, học sinh hay đi ngang qua đường. Biển nào nhắc tài xế đi chậm, cẩn thận?":
    "校門が近く、生徒がよく道路を横切る。運転手にゆっくり慎重に進むよう注意する標識はどれ？",
  'W.225 "Trẻ em" vẽ hai em nhỏ đang chạy: đi chậm và thận trọng vì trẻ em có thể xuất hiện bất ngờ.':
    "W.225「子どもに注意」は走る2人の子どもの絵。子どもが突然現れることがあるので、ゆっくり慎重に進む。",
  "Phía trước đường ngoặt gấp sang bên trái, khuất tầm nhìn. Biển nào báo trước?": "前方で道が左へ急に曲がり、見通しが悪い。前もって知らせる標識はどれ？",
  "W.201a: chỗ ngoặt nguy hiểm vòng bên TRÁI. W.201b vòng bên phải. P.123a là biển cấm rẽ trái – không liên quan.":
    "W.201a：「左」方屈曲の危険なカーブ。W.201bは右方屈曲。P.123aは左折禁止の標識で関係ない。",
  "Phía trước là đoạn xuống dốc dài, nguy hiểm. Biển nào báo trước?": "前方に長く危険な下り坂がある。前もって知らせる標識はどれ？",
  'W.219 "Dốc xuống nguy hiểm": mặt dốc thấp dần từ trái sang phải. W.220 ngược lại – dốc lên.':
    "W.219「危険な下り坂」：坂が左から右へ下がっていく。W.220はその逆で上り坂。",
  "Phía trước là đoạn lên dốc cao, nguy hiểm. Biển nào báo trước?": "前方に高く危険な上り坂がある。前もって知らせる標識はどれ？",
  'W.220 "Dốc lên nguy hiểm": mặt dốc cao dần về phía trước.': "W.220「危険な上り坂」：坂が前に向かって高くなっていく。",
  "Vách núi bên đường hay sạt lở đất đá sau mưa. Biển nào báo trước?": "道路脇の山肌は雨の後によく土砂が崩れる。前もって知らせる標識はどれ？",
  'W.228a "Đá lở" vẽ đất đá rơi từ vách núi: không dừng, không đỗ xe ở khu vực này sau mưa lớn.':
    "W.228a「落石注意」は山肌から岩が落ちる絵。大雨の後はこの区域で止まったり駐車したりしない。",
  "Trời mưa phùn, đoạn đèo này mặt đường rất trơn. Biển nào báo trước?": "霧雨のとき、この峠道は路面がとても滑りやすい。前もって知らせる標識はどれ？",
  'W.222a "Đường trơn" vẽ xe trượt với hai vệt bánh ngoằn ngoèo: giảm tốc độ, thận trọng.':
    "W.222a「滑りやすい道」は、くねくねした2本のタイヤ跡でスリップする車の絵。減速し、慎重に。",
  "Đường dẫn xuống bến phà sang sông. Biển nào báo trước?": "道が川を渡るフェリー乗り場へ下っていく。前もって知らせる標識はどれ？",
  'W.217 "Bến phà" vẽ ô tô trên phà, dưới là sóng nước: người tham gia giao thông phải tuân theo nội quy bến phà.':
    "W.217「フェリー乗り場」は波の上のフェリーに乗った車の絵。道路利用者は乗り場の規則に従わなければならない。",
  "Đường dẫn xuống bến dốc và dài, xe dễ trôi về phía mép nước. Biển nào báo trước?":
    "乗り場へ下る道は長く急で、車が水際の方へ流れやすい。前もって知らせる標識はどれ？",
  'W.219 "Dốc xuống nguy hiểm" vẽ dốc đi xuống từ trái sang phải. W.220 vẽ ngược lại là dốc LÊN. Xuống dốc ra bến: bóp phanh đều, đi chậm, không thả trôi.':
    "W.219「危険な下り坂」は左から右へ下る坂の絵。W.220は逆で「上り」坂。乗り場へ下るときは、ブレーキを一定にかけ、ゆっくり進み、惰性で走らない。",
  "Cầu dẫn xuống phà hẹp, chỉ một xe đi được. Biển nào bắt em dừng lại nhường xe đang đi ngược chiều lên bến?":
    "フェリーへの桟橋は狭く、車は1台ずつしか通れない。対向して上がってくる車に道を譲って止まるよう命じる標識はどれ？",
  "P.132 là biển tròn viền đỏ, có hai mũi tên ngược chiều: em phải dừng lại nhường xe đi ngược chiều. I.406 cũng hai mũi tên nhưng là biển vuông nền xanh – ngược lại, chiều của em được ưu tiên đi trước.":
    "P.132は赤い縁の丸い標識で、向きが反対の2本の矢印がある。止まって対向車に道を譲らなければならない。I.406も2本の矢印だが青地の四角い標識で、逆にあなたの方向が優先。",
  "Sát bến phà, đường phải luôn thông thoáng cho xe lên xuống phà. Biển nào cấm cả dừng xe lẫn đỗ xe?":
    "フェリー乗り場のすぐそばは、車が乗り降りできるよう常に道を空けておかなければならない。停車も駐車も禁止する標識はどれ？",
  "P.130 có HAI vạch chéo đỏ: cấm cả dừng lẫn đỗ. P.131a chỉ có MỘT vạch chéo: cấm đỗ, nhưng vẫn được dừng chốc lát.":
    "P.130は赤い斜線が「2本」で、停車も駐車も禁止。P.131aは斜線が「1本」だけで、駐車禁止だが短い停車はできる。",
  "Em đang ngồi trên đò giữa sông. Báo hiệu nào trên bờ báo cho tàu thuyền: phía trước có bến khách ngang sông?":
    "あなたは川の真ん中で渡し船に乗っている。岸にあって「前方に渡し船の乗り場あり」と船に知らせる標識はどれ？",
  "Báo hiệu đường thủy C4.6 nền xanh lam, vẽ con phà màu trắng trên dải nước: tàu thuyền đi qua phải thận trọng. Biển này khác biển W.217 tam giác vàng ở đường bộ.":
    "水路標識C4.6は青地に水面の白いフェリーの絵で、通過する船は注意しなければならない。道路の黄色い三角標識W.217とは別物。",
  "Gần bến đò nước sâu, tàu thuyền qua lại liên tục. Báo hiệu nào cấm mọi hình thức bơi lội?":
    "渡し船の乗り場の近くは水が深く、船がひっきりなしに行き来する。あらゆる遊泳を禁止する標識はどれ？",
  "C1.15 vẽ người bơi trên sóng nước, có viền và gạch chéo đỏ: cấm bơi lội. Thấy báo hiệu này, em tuyệt đối không xuống tắm, bơi, kể cả khi đi cùng bạn bè.":
    "C1.15は波の中を泳ぐ人の絵に赤い縁と赤い斜線で、遊泳禁止。この標識を見たら、友だちと一緒でも絶対に水に入って水浴びや水泳をしない。",
  "Đò nhỏ đang đón khách ở bến. Báo hiệu nào bắt tàu thuyền chạy qua phải hạn chế tạo sóng?":
    "小さな渡し船が乗り場で客を乗せている。通過する船に引き波を抑えるよう命じる標識はどれ？",
  "C1.6 vẽ hai làn sóng: người lái tàu phải điều khiển để hạn chế tạo sóng, không gây nguy hiểm cho đò nhỏ và người đang lên xuống bến.":
    "C1.6は2本の波の絵。船の操縦者は引き波を抑えるように操り、小さな船や乗り降りしている人に危険を及ぼしてはならない。",
  "Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15)": "道路法 第35/2024/QH15号（第8条は法律第118/2025/QH15号により改正）",
  "Đường thôn là đường trong khu vực thôn; đường trục nối thôn với khu vực sản xuất nông nghiệp, lâm nghiệp và cơ sở sản xuất, kinh doanh khác trên địa bàn thôn;":
    "村道とは、村の区域内の道路、および村と村内の農業・林業生産区域その他の生産・事業施設とを結ぶ幹線道路をいう；",
  "Đường đô thị là đường trong phạm vi địa giới hành chính nội thành, nội thị, bao gồm: đường cao tốc đô thị, đường phố, đường ngõ, ngách, kiệt, hẻm trong đô thị;":
    "都市道路とは、市街地・町の中心部の行政区域内の道路をいい、都市高速道路、街路、都市内の路地・小路を含む；",
  "Luật Đường bộ số 35/2024/QH15": "道路法 第35/2024/QH15号",
  "Đối với trường hợp quy định tại khoản 2 Điều này, trong quá trình thi công, tổ chức, cá nhân thi công trên đường bộ đang khai thác thực hiện đầy đủ quy định trong giấy phép thi công; phải bố trí người cảnh báo, hướng dẫn giao thông, bố trí báo hiệu, rào chắn tạm thời tại nơi thi công và thực hiện các biện pháp bảo đảm giao thông, bảo vệ môi trường và các nội dung khác; người tham gia các hoạt động thi công, bảo trì trên đường bộ đang khai thác phải mặc trang phục bảo hộ lao động có báo hiệu an toàn; máy móc thi công phải lắp thiết bị cảnh báo trên phương tiện.":
    "本条第2項に定める場合、工事中、供用中の道路で施工する組織・個人は、施工許可書の規定を完全に履行しなければならない。警告・交通誘導を行う人員を配置し、施工場所に仮設の標識・柵を設置し、交通確保・環境保護その他の措置を講じなければならない。供用中の道路で施工・維持管理に従事する者は、安全標示付きの作業用保護服を着用しなければならない。施工機械には警告装置を取り付けなければならない。",
  "Luật Đường sắt số 95/2025/QH15": "鉄道法 第95/2025/QH15号",
  "Lấn, chiếm hành lang an toàn giao thông đường sắt, phạm vi bảo vệ công trình đường sắt; tự mở lối đi qua đường sắt khi chưa được cơ quan có thẩm quyền cho phép.":
    "鉄道交通安全回廊、鉄道施設の保護範囲を侵害・占拠すること；権限ある機関の許可なく線路を横断する通路を勝手に設けること。",
  "Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026)": "内陸水路交通法（2026年3月23日付 統合文書 第56/VBHN-VPQH号）",
  "Sức chở người của phương tiện là số lượng người tối đa được phép chở trên phương tiện, trừ thuyền viên, người lái phương tiện và trẻ em dưới một tuổi.":
    "船舶の定員とは、乗組員、操縦者および1歳未満の子どもを除き、船舶に乗せることが許される最大人数をいう。",
  "Bến thủy nội địa là công trình độc lập có quy mô nhỏ, gồm vùng đất và vùng nước trước bến để phương tiện neo đậu, xếp dỡ hàng hóa, đón trả hành khách và thực hiện dịch vụ hỗ trợ khác. Bến thủy nội địa gồm bến hàng hóa, bến hành khách, bến tổng hợp, bến khách ngang sông, bến chuyên dùng.":
    "内陸水路乗り場とは、船舶が停泊し、貨物を積み降ろし、旅客を乗降させ、その他の支援サービスを行うための、乗り場前の陸域と水域からなる小規模な独立施設をいう。内陸水路乗り場には、貨物乗り場、旅客乗り場、総合乗り場、渡し船の旅客乗り場、専用乗り場がある。",
  "Chở hàng hóa độc hại, dễ cháy, dễ nổ, động vật lớn chung với hành khách; chở quá sức chở người của phương tiện hoặc quá vạch dấu mớn nước an toàn.":
    "有毒・可燃・爆発性の貨物や大型動物を旅客と一緒に運ぶこと；船舶の定員を超えて、または安全喫水標を超えて運ぶこと。",
  "Thân phương tiện phải chắc chắn, không bị rò nước vào bên trong; phương tiện phải thắp một đèn có ánh sáng trắng ở nơi dễ nhìn nếu hoạt động vào ban đêm; phương tiện chở người phải có đủ chỗ cho người ngồi cân bằng trên phương tiện và có đủ áo phao hoặc dụng cụ cứu sinh cho số người được phép chở trên phương tiện;":
    "船体は堅固で、内部に水が漏れ込まないこと；夜間に運航する場合は見やすい場所に白色灯を1つ点灯すること；人を乗せる船舶は、人がバランスよく座れる十分な座席と、定員分の救命胴衣または救命器具を備えること；",
  "Khi có giông, bão không được cho phương tiện rời cảng, bến, nếu phương tiện đang hành trình thì phải tìm nơi trú ẩn an toàn.":
    "雷雨や嵐のときは、船舶を港や乗り場から出してはならない。航行中の船舶は安全な避難場所を探さなければならない。",
  "Có đủ dụng cụ cứu sinh còn hạn sử dụng và bố trí đúng nơi quy định;": "有効期限内の救命器具を十分に備え、所定の場所に配置すること；",
  "Hướng dẫn hành khách lên, xuống; sắp xếp hàng hóa, hành lý; hướng dẫn hành khách ngồi bảo đảm ổn định phương tiện;":
    "旅客の乗り降りを誘導し、貨物・荷物を整理し、船舶の安定を保つよう旅客の座り方を誘導すること；",
  "Chỉ được cho phương tiện rời bến khi hành khách đã ngồi ổn định, hàng hóa, hành lý, xe máy, xe đạp đã xếp gọn gàng và sau khi đã kiểm tra phương tiện không chìm quá vạch dấu mớn nước an toàn;":
    "旅客が落ち着いて座り、貨物・荷物・バイク・自転車がきちんと積まれ、船舶が安全喫水標を超えて沈んでいないことを確認した後でなければ、船舶を出発させてはならない；",
  "Không chở người quá sức chở người của phương tiện, chở hàng hóa quá trọng tải quy định.":
    "船舶の定員を超えて人を乗せたり、規定の積載量を超えて貨物を積んだりしないこと。",
  "Hành khách phải tuyệt đối tuân theo sự hướng dẫn của thuyền trưởng, người lái phương tiện.": "旅客は船長・船舶の操縦者の指示に必ず従わなければならない。",
  "Có mặt tại nơi xuất phát đúng thời gian đã thoả thuận; chấp hành nội quy vận chuyển và hướng dẫn về an toàn của thuyền trưởng hoặc người lái phương tiện;":
    "約束した時刻に出発地点にいること；運送規則と、船長または操縦者の安全に関する指示に従うこと；",
  "Điều {n}": "第{n}条",
  "điều {n}": "第{n}条",
  "khoản {n}": "第{n}項",
  "điểm {x}": "{x}号",
  "Ghép biển báo · {n} loại đường": "標識あわせ · {n}種類の道",
  "Con đường đến trường": "学校への道",
  "Mỗi trạm là một đoạn đường em hay đi qua: nhận ra đó là loại đường gì, biết cách đi an toàn, rồi ghép đúng biển báo vào cảnh.":
    "各ステーションはあなたがよく通る道の一区間。どんな道かを見分け、安全な通り方を知り、場面に正しい標識をあわせよう。",
  "Chọn tuyến giống đường em đi học": "自分の通学路に似たルートを選ぼう",
  "Trạm {n}": "ステーション{n}",
  "Đã hoàn thành": "クリア済み",
  "Tới trường an toàn!": "無事に学校に着いた！",
  "Tất cả {n} loại đường": "全{n}種類の道",
  "Cảnh minh hoạ: {ten}": "イメージ図：{ten}",
  "Nguồn và giới hạn": "出典と限界",
  "Tên, ý nghĩa biển báo theo QCVN 41:2024/BGTVT; cách đi an toàn trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ 2024, Luật Đường bộ 2024 (Điều 8 đã sửa đổi năm 2025) và Luật Đường sắt 2025. Cảnh vẽ là minh hoạ, không theo tỉ lệ thật. Nội dung đang chờ thầy cô đối chiếu.":
    "標識の名称・意味はQCVN 41:2024/BGTVTによる。安全な通り方は2024年道路交通秩序・安全法、2024年道路法（第8条は2025年改正）、2025年鉄道法の原文を引用（訳文は参考）。場面はイメージで、実際の縮尺ではない。内容は先生の確認待ち。",
  "1. Nhận diện": "1. 見分ける",
  "2. Đi an toàn": "2. 安全に通る",
  "3. Ghép biển": "3. 標識あわせ",
  "Lời khuyên an toàn (không trích điều luật)": "安全アドバイス（法令の引用なし）",
  "Báo hiệu số {so} “{ten}”": "標識{so}「{ten}」",
  "Biển số {so} “{ten}”": "標識{so}「{ten}」",
  "Báo hiệu đường thủy nội địa – {nguon}": "内陸水路標識 — {nguon}",
  "Em ghép đúng {dung}/{tong} biển (mức Dễ).": "{dung}/{tong}枚の標識を正しくあわせた（やさしい）。",
  "Em ghép đúng {dung}/{tong} biển (mức Khó).": "{dung}/{tong}枚の標識を正しくあわせた（むずかしい）。",
  "Chơi lại": "もう一度",
  "Thử mức Khó": "むずかしいに挑戦",
  "Mức độ": "レベル",
  Dễ: "やさしい",
  Khó: "むずかしい",
  "Đúng {n} biển": "{n}枚正解",
  "Mức Dễ: các biển cùng hình dạng – nhìn kỹ hình vẽ bên trong.": "やさしい：標識は同じ形。中の絵をよく見よう。",
  "Mức Khó: biển tròn, tam giác, vuông xen kẽ, hình vẽ gần giống – phải hiểu ý nghĩa từng loại biển.":
    "むずかしい：丸・三角・四角の標識が混ざり、絵も似ている。標識の種類ごとの意味を理解しなければならない。",
  "Phương án biển {n}": "標識の選択肢{n}",
  "Xác nhận biển này": "この標識に決定",
  "Bấm một biển để gắn thử lên trụ trong tranh, ưng rồi bấm “Xác nhận”.": "標識をタップして絵の柱に試しにつけてみよう。よければ「決定」をタップ。",
  "Đúng rồi!": "正解！",
  "Chưa đúng.": "ざんねん。",
  "Biển em chọn có nghĩa khác:": "選んだ標識は別の意味：",
  "Câu tiếp": "次の問題",
  "Xem kết quả": "結果を見る",
  "Con đường đến trường · Trạm {so}/{tong}": "学校への道 · ステーション{so}/{tong}",
  "Bản đồ các trạm": "ステーションの地図",
  "Các bước": "ステップ",
  "Đây là đường gì?": "これはどんな道？",
  "Tiếp: Đi an toàn": "次へ：安全に通る",
  "Đi qua đoạn đường này thế nào cho an toàn?": "この区間を安全に通るには？",
  "Còn chờ văn bản": "文書待ち",
  "Tiếp: Ghép biển": "次へ：標識あわせ",
  "Ghép đúng biển vào cột “?”": "「?」の柱に正しい標識をつけよう",
  "Chưa có câu hỏi": "まだ問題がありません",
  "Trạm này đang được thầy cô soạn câu ghép biển – em xem trạm khác nhé.": "このステーションの標識あわせ問題は先生が作成中。ほかのステーションを見てね。",
  "Trạm tiếp:": "次のステーション：",
  "{nguon} – báo hiệu số {so} “{ten}”": "{nguon} — 標識{so}「{ten}」",
  "{nguon} – biển số {so} “{ten}”": "{nguon} — 標識{so}「{ten}」",
};
export default dict;
