// Từ điển Thoát Điểm Mù – nhóm 12 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh.":
    "強い雨、大型車の車輪がはね上げる水、ぬれたヘルメットのシールドが、二輪車の人の視界を悪くします。",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ ướt làm người đi xe hai bánh chỉ nhìn được rất gần. Xe phía trước có thể phanh hay dừng mà người phía sau không kịp nhận ra. Giảm tốc, giãn khoảng cách và bật đèn giúp có thêm thời gian phản ứng và để người khác thấy mình.":
    "強い雨、大きな車輪の水しぶき、ぬれたシールドで、二輪車の人はごく近くしか見えません。前の車がブレーキをかけたり止まったりしても、後ろの人は気づくのが間に合わないことがあります。減速し、間隔をあけ、ライトをつければ、反応する時間が増え、ほかの人からも見えます。",
  "Đi nhanh dưới mưa lớn, bám đuôi xe trước.": "強い雨の中を速く走り、前の車のすぐ後ろにつく。",
  "Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "雨と路面に合わせて減速し、間隔を広げ、適切なライトをつける。よく見えなくなったら安全な場所で止まる。",
  "Mưa lớn, kính mũ ướt nhòe mà bạn vẫn chạy ≈ 40 km/h, bám đuôi xe tải chỉ 8 m, không bật đèn. Bụi nước từ bánh xe tải trắng xóa nên bạn không thấy đèn phanh. Xe tải dừng nhường người đi bộ, bạn nhận ra thì đã quá gần, đường ướt phanh không kịp.":
    "強い雨でシールドがにじんでいるのに、あなたは ≈ 40 km/hのまま、トラックのわずか8 m後ろを走り、ライトもつけていない。トラックの車輪の水しぶきで真っ白になり、ブレーキランプが見えない。トラックが歩行者に譲って止まり、気づいたときには近すぎて、ぬれた道でブレーキが間に合わない。",
  "Bạn bật đèn chiếu gần, giảm còn ≈ 25 km/h và lùi ra xa khỏi đám bụi nước sau xe tải nên nhìn được xa hơn. Thấy xe tải dừng, bạn phanh êm, dừng cách một khoảng rồi mới đi tiếp. Mưa to tới mức không còn nhìn rõ thì tìm chỗ an toàn dừng lại.":
    "あなたはロービームをつけ、≈ 25 km/hに落とし、トラックの後ろの水しぶきから離れたので、もっと遠くが見える。トラックが止まるのを見て、なめらかにブレーキをかけ、間をあけて止まり、それから進む。よく見えないほどの大雨なら、安全な場所を探して止まる。",
  "Mưa dày, nước bắn từ bánh xe lớn và kính mũ bảo hiểm ướt làm giảm tầm nhìn của người đi xe hai bánh. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh dưới mưa lớn, bám đuôi xe trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "強い雨、大型車の車輪がはね上げる水、ぬれたヘルメットのシールドが、二輪車の人の視界を悪くします。危険の仕組みは天候や明るさによる見えにくさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「強い雨の中を速く走り、前の車のすぐ後ろにつく」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp điện lưu thông dưới mưa, ô tô lớn bắn nước.": "雨の中を走るバイクや電動自転車、水をはね上げる大型車。",
  "Đường đô thị hoặc quốc lộ dưới mưa nặng hạt, mặt đường có nước.": "強い雨の市街地の道や国道で、路面に水があります。",
  "Xe máy người chơi; xe tải phía trước bắn nước; phương tiện đi cùng chiều.": "プレーヤーのバイク、前で水をはね上げるトラック、同じ方向に走る車。",
  "Giả định: Có thể thưa vì mưa nhưng các xe bị giảm khoảng cách phát hiện và khoảng phanh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：雨で車は少ないかもしれませんが、気づく距離もブレーキの距離も悪くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: P.127 theo đoạn đường; W.222a nếu nơi có nguy cơ trơn trượt; không cần biển mưa.":
    "合いそうな標識：P.127は区間によります。すべりやすい場所ならW.222a。雨の標識は必要ありません。",
  "Nước trên kính mũ và bụi nước sau xe tải cùng gây mất hình ảnh; giảm tốc, tăng khoảng cách, dừng chỗ an toàn nếu không thấy rõ. Phương án an toàn đề xuất: Giảm tốc phù hợp mưa và mặt đường, tăng khoảng cách, bật đèn phù hợp và dừng tại nơi an toàn nếu không còn nhìn rõ.":
    "シールドの水とトラックの後ろの水しぶきが、いっしょに視界を奪います。減速し、間隔を広げ、よく見えないなら安全な場所で止まります。提案する安全な方法：雨と路面に合わせて減速し、間隔を広げ、適切なライトをつける。よく見えなくなったら安全な場所で止まる。",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường.":
    "朝や夕方に正面から差す日光で運転者の目がくらみ、道路の歩行者や自転車に気づきにくくなります。",
  "Nắng thấp chiếu thẳng vào mắt làm tài xế gần như không thấy người đi bộ và xe đạp trong vùng chói. Người đi đường thì tưởng tài xế đã thấy mình. Giảm tốc, hạ tấm chắn nắng và giữ kính sạch giúp tài xế có thời gian phát hiện người phía trước.":
    "低い日光が目に直接入り、まぶしい範囲の歩行者や自転車が運転者からほとんど見えません。道路の人は、運転者がもう自分に気づいたと思っています。減速し、サンバイザーを下ろし、ガラスをきれいに保てば、前の人に気づく時間ができます。",
  "Tiếp tục tăng tốc khi nắng thấp làm chói mắt.": "低い日光で目がくらんでいるのに加速を続ける。",
  "Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "減速し、サンバイザーを正しく使い、ガラスをきれいに保つ。十分に見えないときは安全な場所で止まる。",
  "Sáng sớm, bạn lái ô tô về hướng đông, mặt trời thấp chiếu thẳng vào mắt. Bạn vẫn giữ ≈ 40 km/h. Người đi bộ đang qua đường trên vạch kẻ chìm trong vùng chói, còn họ thì tưởng bạn đã thấy mình. Tới khi bạn nhận ra, xe chỉ còn cách hơn chục mét.":
    "早朝、あなたは東へ車を走らせ、低い太陽が目に直接入る。それでも ≈ 40 km/hのままだ。横断歩道を渡る歩行者はまぶしさに隠れ、あなたがもう気づいたと思っている。気づいたときには、車まで十数メートルしかない。",
  "Vừa bị chói, bạn giảm tốc ngay và hạ tấm chắn nắng. Đi chậm ≈ 22 km/h, bạn thấy người đi bộ từ xa, dừng trước vạch chờ họ sang hẳn rồi mới đi. Kính lái sạch cũng giúp đỡ chói hơn.":
    "まぶしいと感じたら、あなたはすぐ減速してサンバイザーを下ろす。≈ 22 km/hでゆっくり走ると、遠くから歩行者が見え、横断歩道の前で止まり、渡りきるのを待ってから進む。きれいなフロントガラスもまぶしさを減らす。",
  "Ánh nắng sớm hoặc chiều đối diện làm tài xế bị chói, khó phát hiện người đi bộ và xe đạp trên đường. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp tục tăng tốc khi nắng thấp làm chói mắt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "朝や夕方に正面から差す日光で運転者の目がくらみ、道路の歩行者や自転車に気づきにくくなります。危険の仕組みは天候や明るさによる見えにくさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「低い日光で目がくらんでいるのに加速を続ける」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô hoặc xe máy đi về hướng nắng thấp; xe đạp và người đi bộ phía trước.": "低い日光に向かって走る車やバイク、前の自転車と歩行者。",
  "Đường đông–tây buổi sáng sớm hoặc chiều, hướng mặt trời ngay đường nhìn.": "早朝や夕方の東西の道で、太陽が視線の正面にあります。",
  "Ô tô đi theo hướng ánh sáng; người đi bộ hoặc xe đạp phía trước.": "光に向かって走る車、前の歩行者や自転車。",
  "Giả định: Giờ đi học/ tan làm có thể đông; góc nắng thấp làm vật nhỏ mất tương phản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：登校や退勤の時間は混むこともあります。低い日差しで小さなものの明暗の差がなくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.224/W.225 tại nơi thích hợp; P.127 tùy tuyến; không có biển nắng chói phổ thông.":
    "合いそうな標識：合う場所にはW.224/W.225。P.127は道によります。日光のまぶしさを知らせる一般的な標識はありません。",
  "Chói do nắng thấp khiến người đi bộ tối thành bóng; giảm tốc và làm sạch kính, không chỉ nhìn vào vùng sáng. Phương án an toàn đề xuất: Giảm tốc, sử dụng tấm chắn nắng hợp lý, giữ kính sạch và dừng nơi an toàn khi không nhìn đủ rõ.":
    "低い日光で歩行者が黒い影になります。減速してガラスをきれいにし、明るい所だけを見ないこと。提案する安全な方法：減速し、サンバイザーを正しく使い、ガラスをきれいに保つ。十分に見えないときは安全な場所で止まる。",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát.":
    "対向車の強いハイビームで、二輪車の人が一瞬見えなくなります。",
  "Đèn pha xe ngược chiều làm người đi xe hai bánh lóa mắt trong vài giây, mọi thứ ngoài luồng sáng như biến mất. Trong lúc đó người đi bộ hay vật cản ven đường hoàn toàn bị che. Chuyển đèn chiếu gần, giảm tốc và nhìn theo vạch hoặc lề phải thay vì nhìn vào luồng sáng.":
    "対向車のハイビームで二輪車の人は数秒間目がくらみ、光の外のものがすべて消えたようになります。その間、道路の端の歩行者や障害物は完全に隠れます。ロービームに切り替え、減速し、光ではなく区画線や右の端を見て進みます。",
  "Bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng.": "対向車にハイビームを当てる、または光を直接見る。",
  "Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "規則どおりロービームに切り替え、減速し、区画線や右の端に沿って向きを保つ。見えなくなったら止まる。",
  "Đêm tối, bạn để đèn chiếu xa rọi vào ô tô ngược chiều, ô tô cũng để đèn pha rọi lại. Bạn nhìn thẳng vào luồng sáng nên lóa mắt, vẫn giữ ≈ 40 km/h và theo phản xạ dạt sang phải. Người đi bộ áo tối đi sát mép đường chỉ hiện ra khi đã ở ngay trước bánh xe.":
    "暗い夜、あなたは対向車にハイビームを当て、相手もハイビームを当て返す。光を直接見て目がくらみ、≈ 40 km/hのまま反射的に右へ寄る。道路の端を歩く暗い服の歩行者は、車輪のすぐ前に来て初めて現れる。",
  "Thấy ô tô ngược chiều từ xa, bạn chuyển sang đèn chiếu gần, tài xế ô tô cũng hạ đèn theo. Bạn giảm tốc, không nhìn vào luồng sáng mà nhìn theo vạch mép đường bên phải nên thấy người đi bộ. Bạn đi chậm phía sau, ô tô qua hẳn mới xi nhan trái đi vòng qua.":
    "遠くから対向車に気づいたあなたはロービームに切り替え、相手の運転者も光を下げる。減速し、光を見ずに右の端の線を見るので、歩行者に気づく。後ろをゆっくり走り、車が完全に通り過ぎてから左のウインカーを出してよけて通る。",
  "Xe ngược chiều dùng đèn pha mạnh làm người điều khiển xe hai bánh mất khả năng quan sát trong chốc lát. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bật đèn chiếu xa vào xe đối diện hoặc nhìn trực diện luồng sáng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "対向車の強いハイビームで、二輪車の人が一瞬見えなくなります。危険の仕組みは天候や明るさによる見えにくさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「対向車にハイビームを当てる、または光を直接見る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/xe đạp điện đi ban đêm gặp ô tô bật đèn pha ngược chiều.": "夜に走り、ハイビームの対向車に出会うバイクや電動自転車。",
  "Đường hai chiều thiếu phân cách, vào tối muộn hoặc sớm tinh mơ.": "中央分離帯のない対面通行の道で、夜遅くや夜明け前。",
  "Xe hai bánh; ô tô ngược chiều sử dụng đèn quá chói; người đi bộ có thể bên lề.":
    "二輪車、まぶしすぎるライトの対向車。道路の端に歩行者がいることもあります。",
  "Giả định: Lưu lượng vừa/thấp ban đêm, thời gian mất tầm nhìn ngắn nhưng đủ gây va chạm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：夜の交通量は中くらいか少なめ。見えない時間は短くても、衝突には十分です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Vạch tim đường, đèn đường nếu có; không thêm biển chiếu sáng giả.":
    "合いそうな標識：道路の中央線、あれば街灯。架空の照明の標識を足さないこと。",
  "Không nhìn trực diện nguồn pha; giảm tốc, giữ phần đường và dừng ở vị trí an toàn khi mất khả năng quan sát. Phương án an toàn đề xuất: Chuyển đèn chiếu gần theo quy định, giảm tốc và giữ hướng theo vạch/lề phải phù hợp, dừng nếu mất khả năng quan sát.":
    "ライトを直接見ないこと。減速し、自分の側を守り、見えなくなったら安全な位置で止まります。提案する安全な方法：規則どおりロービームに切り替え、減速し、区画線や右の端に沿って向きを保つ。見えなくなったら止まる。",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước.":
    "山道や川沿いの道の濃い霧で、前を走る車や止まった車が見える距離が短くなります。",
  "Sương mù dày rút ngắn quãng nhìn, xe đang chạy chậm hay đứng yên phía trước chỉ hiện ra khi đã rất gần. Vượt trong sương thì không thấy xe ngược chiều. Giảm tốc, giãn khoảng cách, bật đèn đúng quy định và không vượt để luôn dừng kịp trong quãng nhìn thấy.":
    "濃い霧は見える距離を短くし、前をゆっくり走る車や止まった車は、とても近くなって初めて現れます。霧の中で追い越すと対向車が見えません。減速し、間隔をあけ、規則どおりライトをつけ、追い越さず、いつも見える距離の中で止まれるようにします。",
  "Đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn.": "霧の中を速く走り、見える距離がとても短いのに追い越す。",
  "Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "減速し、間隔を広げ、規則どおりライトを使う。十分に見えないときは追い越さず、必要なら安全に止まる。",
  "Đường đèo sương mù dày, bạn chỉ nhìn được ≈ 20 m mà không bật đèn. Gặp xe tải lên dốc chậm, bạn xi nhan rồi đè vạch liền vượt luôn. Ô tô ngược chiều hiện ra từ trong sương khi hai xe đã quá gần, một bên là xe tải, một bên là hộ lan, không còn chỗ tránh.":
    "濃い霧の峠道で、あなたは ≈ 20 mしか見えないのにライトをつけていない。坂をゆっくり上がるトラックに追いつき、ウインカーを出して実線を越えて追い越す。対向車が霧の中から現れたときは2台が近すぎ、片側はトラック、片側はガードレールで、よける場所がない。",
  "Bạn bật đèn chiếu gần, giảm tốc để luôn dừng kịp trong quãng nhìn thấy. Gặp xe tải chậm, bạn giữ khoảng cách và không vượt. Ít giây sau ô tô ngược chiều hiện ra từ trong sương và đi qua an toàn. Sương quá dày thì tìm chỗ an toàn dừng lại chờ tan bớt.":
    "あなたはロービームをつけ、見える距離の中でいつも止まれるように減速する。遅いトラックの後ろでは間隔をとり、追い越さない。数秒後、対向車が霧の中から現れ、安全に通り過ぎる。霧が濃すぎるときは安全な場所で止まり、薄くなるのを待つ。",
  "Sương mù dày trên đường núi hoặc ven sông làm giảm cự ly nhìn thấy xe đang đi hoặc dừng phía trước. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh trong sương mù và vượt khi tầm nhìn rất ngắn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "山道や川沿いの道の濃い霧で、前を走る車や止まった車が見える距離が短くなります。危険の仕組みは天候や明るさによる見えにくさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「霧の中を速く走り、見える距離がとても短いのに追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy và ô tô đi trong sương mù, xe dừng khuất ở phía trước.": "霧の中を走るバイクと車、前に隠れて見えない止まった車。",
  "Đường đèo, tuyến ven sông hoặc đồng bằng sáng sớm nhiều sương.": "早朝に霧の多い峠道、川沿いの道、平野。",
  "Xe máy; ô tô phía trước hoặc xe dừng; lớp sương dày làm mất dấu xe.": "バイク、前の車または止まった車、車が見えなくなる濃い霧。",
  "Giả định: Mật độ thấp vì thời tiết xấu, cự ly nhìn hữu dụng rất ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：悪天候で車は少ないが、見える距離はとても短くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.201 tại đoạn cua nguy hiểm, P.127 theo tuyến; không có biển bắt buộc riêng do sương.":
    "合いそうな標識：危険なカーブではW.201、P.127は道によります。霧のために必須の専用標識はありません。",
  "Không tăng tốc theo đèn xe trước; giảm tốc theo tầm nhìn thật, dùng đèn phù hợp và tìm nơi dừng an toàn nếu sương quá dày. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách, sử dụng đèn đúng quy định; không vượt khi không đủ tầm nhìn, dừng an toàn nếu cần.":
    "前の車のライトについて加速しないこと。実際に見える距離に合わせて減速し、適切なライトを使い、霧が濃すぎるなら安全な場所を探して止まります。提案する安全な方法：減速し、間隔を広げ、規則どおりライトを使う。十分に見えないときは追い越さず、必要なら安全に止まる。",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa.":
    "照明のない区間では、暗い色の服の歩行者は遠くから運転者に気づかれにくくなります。",
  "Đường không có đèn, người đi bộ mặc đồ tối gần như lẫn vào bóng đêm. Người lái chỉ thấy họ khi đèn xe chiếu tới gần. Bật đèn đúng quy định, giảm tốc ở đoạn có người qua lại và chủ động nhìn vùng tối hai bên đường.":
    "照明のない道では、暗い服の歩行者は夜の闇にほとんどとけこみます。運転者は、ライトが近くで当たって初めて気づきます。規則どおりライトをつけ、人が通る区間では減速し、両側の暗い所を進んで確認します。",
  "Đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ.": "暗い中を適切なライトを使わず、歩行者にも注意せずに走る。",
  "Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "規則どおりライトをつけ、人が渡る場所では減速し、暗い所を進んで確認する。",
  "Đường ngoại ô không có đèn, bạn chạy ≈ 50 km/h và chỉ bật đèn chiếu gần. Người đi bộ mặc đồ tối lẫn vào bóng đêm, chỉ hiện ra khi lọt vào vùng đèn, lúc đó xe không còn đủ quãng để dừng.":
    "照明のない郊外の道で、あなたは ≈ 50 km/h、ロービームだけで走る。暗い服の歩行者は闇にとけこみ、ライトの範囲に入って初めて現れる。そのときには止まる距離が足りない。",
  "Đường tối, vắng xe, bạn bật đèn chiếu xa, chạy chậm ≈ 30 km/h và để ý hai bên đường. Thấy người đi bộ từ xa, bạn giảm tốc, chuyển sang đèn chiếu gần cho người ta khỏi lóa rồi dừng lại nhường. Người đi bộ ban đêm nên mặc đồ sáng màu hoặc mang vật phản quang.":
    "暗く車の少ない道で、あなたはハイビームをつけ、≈ 30 km/hでゆっくり走り、両側に気を配る。遠くから歩行者に気づいて減速し、まぶしくないようロービームに切り替え、止まって譲る。夜の歩行者は明るい色の服を着るか、反射材を身につけましょう。",
  "Đoạn đường không có đèn, người đi bộ mặc trang phục tối màu khó được người lái xe phát hiện từ xa. Cơ chế nguy hiểm là giảm khả năng quan sát do thời tiết/ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi trong bóng tối nhưng không dùng đèn phù hợp, không để ý người đi bộ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "照明のない区間では、暗い色の服の歩行者は遠くから運転者に気づかれにくくなります。危険の仕組みは天候や明るさによる見えにくさです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「暗い中を適切なライトを使わず、歩行者にも注意せずに走る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/ô tô gặp người đi bộ mặc tối màu khi thiếu chiếu sáng.": "照明が足りない所で、暗い服の歩行者に出会うバイクや車。",
  "Đường dân sinh ngoại ô không có đèn, hai bên ít nhà dân.": "照明のない郊外の生活道路で、両側に家が少ない所。",
  "Người đi bộ sát mép đường; xe máy đang tới; cây hoặc vật phản quang nếu có.": "道路の端の歩行者、近づくバイク。あれば木や反射する物。",
  "Giả định: Rất ít xe ban đêm, nhưng người đi bộ khó phân biệt khỏi nền tối. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：夜の車はとても少ないが、歩行者は暗い背景と見分けにくくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: P.127 theo tuyến; biển cảnh báo người đi bộ nơi phù hợp; không có biển bắt buộc.":
    "合いそうな標識：P.127は道によります。合う場所には歩行者の警戒標識。必須の標識はありません。",
  "Sự tương phản thấp không phải vật che chắn; người đi bộ cần chọn lối an toàn, vật phản quang giúp tăng khả năng được nhận biết. Phương án an toàn đề xuất: Bật đèn chiếu sáng theo quy định, giảm tốc tại nơi có người qua đường và chủ động quan sát vùng tối.":
    "明暗の差が小さいことは、遮る物ではありません。歩行者は安全な道を選び、反射材を使うと気づかれやすくなります。提案する安全な方法：規則どおりライトをつけ、人が渡る場所では減速し、暗い所を進んで確認する。",
  "Qua kính lấm tấm giọt mưa, thấy hai đèn đỏ và dáng xe tải mờ ngay trước tay lái xe máy.":
    "雨粒のついたシールド越しに、バイクのハンドルのすぐ前、2つの赤いランプとトラックのぼんやりした形が見える。",
  "Mưa và nước bắn làm nhòe đuôi xe tải đang giảm tốc ở phía trước.": "雨と水しぶきで、前で減速するトラックの後部がにじんでいる。",
  "Ánh nắng chói thẳng vào hướng nhìn của tài xế ô tô, làm người đi bộ trên vạch sang đường mờ đi.":
    "まぶしい日光が車の運転者の視線に直接入り、横断歩道の歩行者がかすんで見える。",
  "Người trên vạch sang đường bị chìm trong ánh nắng chói.": "横断歩道の人が、まぶしい日光にとけこんでいる。",
  "Đèn ô tô ngược chiều lóe sáng bên trái, bên phải là xe máy tiến đến người đi bộ áo tối sát lề.":
    "左で対向車のライトが光り、右ではバイクが道路の端の暗い服の歩行者に近づいている。",
  "Đèn xe ngược chiều làm người áo tối khó nhận ra.": "対向車のライトで、暗い服の人に気づきにくくなっている。",
  "Xe máy ở bên trái xe tải trên đèo có sương, ô tô đỏ bật đèn vừa xuất hiện theo hướng ngược lại.":
    "霧の峠道でバイクがトラックの左にいて、ライトをつけた赤い車が反対方向から現れたところ。",
  "Ô tô ngược chiều hiện ra khi xe máy đang bên cạnh xe tải.": "バイクがトラックの横にいるとき、対向車が現れる。",
  "Trên đường tối, đèn xe máy chiếu tới người đi bộ mặc áo tối ngay phía trước trong làn xe.":
    "暗い道で、バイクのライトが車線のすぐ前の暗い服の歩行者を照らしている。",
  "Người mặc áo tối vừa hiện trong vùng đèn xe máy.": "暗い服の人が、バイクのライトの範囲に現れたところ。",
};
export default dict;
