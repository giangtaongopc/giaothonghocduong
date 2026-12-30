// Từ điển Thoát Điểm Mù – nhóm 6 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới.":
    "生徒がスクールバスを降り、車の後ろから道路を渡ります。スクールバスが、近づいてくる車の視界を遮ります。",
  "Xe đưa đón đang đỗ che người đi vòng sau đuôi xe khỏi xe đang tới, và che luôn xe đó khỏi người đi bộ. Bước thẳng xuống đường từ sau đuôi xe thì hai bên chỉ thấy nhau khi đã quá gần. Chờ xe đưa đón đi hoặc ra chỗ thông thoáng rồi quan sát thì cả hai thấy nhau từ xa.":
    "止まったスクールバスが、後ろを回って歩く人を近づく車から隠し、その人からも車を隠しています。後ろからそのまま道路に出ると、おたがいに気づいたときにはもう近すぎます。バスが行くのを待つか、見通しのよい所へ行って確認すれば、おたがいに遠くから見えます。",
  "Đi vòng sau xe đưa đón rồi bước thẳng xuống đường.": "スクールバスの後ろを回って、そのまま道路に出る。",
  "Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "安全な待つ場所にとどまる。バスのすぐ後ろを横切らない。見通しのよい横断場所を使い、渡る前によく確認する。",
  "Buổi sáng, xe buýt đưa đón dừng ở trạm bên này đường, cổng trường ở bên kia. Sắp tới giờ vào lớp, bạn xuống xe không ra vạch người đi bộ mà đi dọc hông xe ra sau đuôi rồi chạy vội sang cổng – thân xe buýt che: bạn không thấy ô tô ngược chiều đang tới, ô tô cũng không thấy bạn; hai bên chỉ thấy nhau khi bạn đã ló ra giữa đường.":
    "朝、送迎バスが道路のこちら側の停留所に止まり、校門は向こう側にある。授業が始まりそうなとき、あなたは降りて横断歩道へ行かず、車体に沿って後ろへ回り、校門へ急いで走る。バスが視界を遮り、あなたには対向車が見えず、車からもあなたが見えない。道路の真ん中に出て初めておたがいに気づく。",
  "Xuống xe buýt, bạn đi dọc vỉa hè tới vạch người đi bộ đối diện cổng trường và đứng chờ – xe buýt còn đỗ ở trạm thì che tầm nhìn về phía sau. Xe đi khỏi, bạn nhìn hai phía, chờ ô tô ngược chiều qua hẳn rồi giơ tay qua đường trên vạch, vào cổng trường.":
    "バスを降りたあなたは、歩道を歩いて校門の向かいの横断歩道まで行き、待つ。バスが停留所にいる間は後ろへの視界が遮られる。バスが行ったら左右を見て、対向車が通り過ぎるのを待ち、手を挙げて横断歩道を渡り、校門に入る。",
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi vòng sau xe đưa đón rồi bước thẳng xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "生徒がスクールバスを降り、車の後ろから道路を渡ります。スクールバスが、近づいてくる車の視界を遮ります。危険の仕組みはバスやスクールバスによる視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「スクールバスの後ろを回って、そのまま道路に出る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Học sinh đi bộ sau xe đưa đón; xe máy/ô tô đi qua đoạn đường.": "スクールバスの後ろを歩く生徒、道路を通るバイクや車。",
  "Đường sát trường có xe đưa đón dừng ven lề hoặc điểm đón cố định.": "学校の横の道で、スクールバスが道路の端や決まった乗降場所に止まっています。",
  "Xe đưa đón học sinh; trẻ vừa xuống; xe lưu thông từ hướng sau đuôi xe.": "スクールバス、降りたばかりの子ども、バスの後ろの方向から来る車両。",
  "Giả định: Cao ở khung giờ tan trường, có phụ huynh đứng cạnh xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：下校の時間帯は多く、車の横に保護者が立っています。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.225, W.224, I.423 nếu có vị trí sang đường; biển điểm dừng đón trả theo thực tế.":
    "合いそうな標識：W.225、W.224、横断場所があればI.423。乗り降りの場所の標識は実際に合わせます。",
  "Trẻ bước vòng ra phía đuôi xe, khác BM012 đi trước mũi xe buýt; không sang đường sát sau xe vì xe khác không nhìn thấy. Phương án an toàn đề xuất: Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "子どもは車の後ろを回ります。バスの前を歩くBM012とは違います。ほかの車から見えないので、バスのすぐ後ろを渡らないこと。提案する安全な方法：安全な待つ場所にとどまる。バスのすぐ後ろを横切らない。見通しのよい横断場所を使い、渡る前によく確認する。",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt.":
    "バイクが、乗客が乗り降りしているバスを追い越します。歩行者がバスの前か後ろの端から急に現れます。",
  "Xe buýt đang đón trả khách che những người có thể bước ra từ đầu hoặc đuôi xe. Người vượt nhanh không thấy họ, và họ cũng không thấy xe máy sau thân xe buýt. Giảm tốc và cách xa thân xe buýt giúp có đủ quãng để dừng khi có người xuất hiện.":
    "乗り降り中のバスは、前や後ろから出てくるかもしれない人を隠します。速く追い越す人にはその人たちが見えず、その人たちにもバスの陰のバイクが見えません。減速してバスの車体から離れれば、人が現れたときに止まれる距離があります。",
  "Xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường.": "乗客が渡ることを考えず、止まっているバスをバイクで速く追い越す。",
  "Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "減速してバスとの間隔をとり、バスの前後両方の乗客を見て、通り道が安全なときだけ進む。",
  "Xe buýt xi nhan phải vào bến, dừng trả khách. Bạn xi nhan sang làn ô tô vượt lên nhưng giữ ≈ 40 km/h và đi sát hông xe buýt – hành khách vừa xuống đi vòng ra trước đầu xe để sang đường, hai bên chỉ thấy nhau khi còn vài mét.":
    "バスが右のウインカーを出して停留所に入り、乗客を降ろす。あなたは合図を出して車の車線に移り追い越すが、≈ 40 km/hのままバスのすぐ横を走る。降りたばかりの乗客が前を回って渡り、残り数メートルでおたがいに気づく。",
  "Thấy xe buýt dừng có khách lên xuống, bạn giảm còn ≈ 16 km/h, vượt cách hông xe buýt ≈ 1 m và nhìn cả hai đầu xe; hành khách bước ra trước đầu xe, bạn còn đủ xa để phanh chậm lại, nhường khách qua hết nửa đường rồi mới đi tiếp.":
    "バスが止まって乗り降りしているのを見たあなたは ≈ 16 km/hに落とし、バスから ≈ 1 m離れて追い越しながら前後を見る。乗客が前に出てきても、まだブレーキで減速できる距離があり、道路の半分を渡り終えるまで譲ってから進む。",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが、乗客が乗り降りしているバスを追い越します。歩行者がバスの前か後ろの端から急に現れます。危険の仕組みはバスやスクールバスによる視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「乗客が渡ることを考えず、止まっているバスをバイクで速く追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/ô tô vượt xe buýt dừng trạm; hành khách đi bộ.": "停留所のバスを追い越すバイクや車、歩いている乗客。",
  "Đường phố có trạm xe buýt bên phải và ít nhất một làn còn lưu thông.": "右側にバス停があり、少なくとも1車線が通れる通り。",
  "Xe buýt đang mở cửa; người đi bộ từ đầu hoặc đuôi xe; xe máy muốn vượt.": "ドアの開いたバス、前か後ろから出る歩行者、追い越したいバイク。",
  "Giả định: Giờ hành khách lên xuống đông; lưu lượng xe chạy qua trạm trung bình. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：乗り降りの多い時間帯。停留所を通り過ぎる交通量は中くらい。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch khu vực trạm nếu có; W.224 tại lối qua đường.":
    "合いそうな標識：バス停の標識、あれば停留所の範囲の表示。横断場所にはW.224。",
  "Dù xe buýt không di chuyển, hành khách có thể xuất hiện bất chợt trước xe; giảm tốc và chỉ vượt khi nhìn rõ khoảng trống. Phương án an toàn đề xuất: Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "バスが動いていなくても、乗客が急に前に現れることがあります。減速し、空間がはっきり見えるときだけ追い越します。提案する安全な方法：減速してバスとの間隔をとり、バスの前後両方の乗客を見て、通り道が安全なときだけ進む。",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện.":
    "バスが車線に入ろうとするとき、バイクが左側のすぐ横に入ります。大型車の運転者からは気づきにくくなります。",
  "Khi xe buýt chuẩn bị rời trạm, hông trái xe là chỗ tài xế khó thấy, và xe máy chạy sát ở đó không hiện rõ trong gương. Nhập làn ngay là đưa xe buýt vào đúng chỗ xe máy. Tài xế nhìn gương, bật xi nhan và nhường xe trong làn; người đi xe máy thì không chạy sát hông xe buýt.":
    "バスが停留所を出ようとするとき、左側は運転者から見えにくく、すぐ横を走るバイクはミラーにはっきり映りません。すぐに車線に入ると、バスはバイクのいる場所へ向かいます。運転者はミラーを見てウインカーを出し、車線の車に譲ります。バイクの人はバスのすぐ横を走らないようにします。",
  "Xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông.": "バスが、すぐ横を走るバイクを確認せずに停留所を出る。",
  "Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "バスの運転者はミラーと死角を確認し、車線に入る前に合図を出し、車線を走る車に譲る。バイクはバスのすぐ横を走らない。",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Xong, tài xế bật xi nhan trái rồi một giây sau đã lăn bánh nhập làn, không nhìn gương và vùng hông trái – xe máy đang vượt sát hông bị đầu xe buýt xoay ra kẹp vào.":
    "バスが右のウインカーを出して停留所に寄り、乗客を降ろす。そのあと運転者は左のウインカーを出し、1秒後にはもう車線へ動き出す。ミラーも左側の死角も見ていない。すぐ横を追い越していたバイクは、外へ振れるバスの前部に挟まれる。",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Rời bến: tài xế xi nhan trái sớm, nhìn gương trái thấy xe máy đang tới nên chờ; xe máy thấy xi nhan thì giảm tốc, đi cách hông xe buýt ≈ 1 m. Xe máy qua hẳn đầu xe, xe buýt mới rời bến, giữ xi nhan trái tới khi nhập hẳn làn ô tô.":
    "バスが右のウインカーを出して停留所に寄り、乗客を降ろす。出るとき、運転者は早めに左のウインカーを出し、左のミラーでバイクに気づいて待つ。バイクは合図に気づいて減速し、バスから ≈ 1 m離れて進む。バイクが前を完全に過ぎてからバスは出発し、車の車線に入りきるまで左のウインカーを出し続ける。",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バスが車線に入ろうとするとき、バイクが左側のすぐ横に入ります。大型車の運転者からは気づきにくくなります。危険の仕組みはバスやスクールバスによる視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「バスが、すぐ横を走るバイクを確認せずに停留所を出る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy đi kề bên trái xe buýt đang rời trạm.": "停留所を出るバスの左横を走るバイク。",
  "Làn phố có trạm buýt, xe buýt chuyển từ sát lề nhập làn chính.": "バス停のある通りの車線で、バスが道路の端から本線に入ります。",
  "Xe buýt chuẩn bị ra trạm; xe máy trong vùng hông trái; các xe trên đường.": "停留所を出ようとするバス、左側の死角にいるバイク、道路のほかの車両。",
  "Giả định: Trung bình đến cao ngay khung giờ xe buýt rời bến. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：バスが停留所を出る時間帯は、中くらいから多め。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt và vạch phân làn nếu có; không cần cảnh báo riêng.":
    "合いそうな標識：バス停の標識と、あれば車線の表示。専用の警告は必要ありません。",
  "Vùng mù hông trái khi xe buýt nhập làn; nhận biết xi nhan xe buýt và không cố vượt ở đúng thời điểm xe lớn đang chuyển làn. Phương án an toàn đề xuất: Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "バスが車線に入るときの左側の死角。バスのウインカーに気づき、大型車が車線を移っているときに無理に追い越さないこと。提案する安全な方法：バスの運転者はミラーと死角を確認し、車線に入る前に合図を出し、車線を走る車に譲る。バイクはバスのすぐ横を走らない。",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống.":
    "バスが道路の端に止まっています。バイクが右側の狭いすき間を通ろうとしたとき、ちょうど乗客が降りてきます。",
  "Xe buýt dừng sát lề che hành khách đang bước xuống ở cửa bên phải. Người chen vào khe giữa xe buýt và vỉa hè không thấy cửa đang mở, còn khách xuống xe cũng không thấy xe máy tới. Dừng phía sau và nhường khách lên xuống xong thì không ai gặp nhau ở khe hẹp đó.":
    "道路の端に止まったバスが、右側のドアから降りる乗客を隠しています。バスと歩道の間に入りこむ人にはドアが開くのが見えず、降りる乗客にもバイクが来るのが見えません。後ろで止まり、乗り降りが終わるまで譲れば、その狭いすき間で出会うことはありません。",
  "Chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống.": "ドアが開いて乗客が降りるとき、バイクでバスの右側に入りこむ。",
  "Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.":
    "止まって、乗り降りする人に譲る。バスと歩道の間のすき間に入らない。",
  "Xe buýt xi nhan phải vào bến nhưng cách lề hơn 1 m; bên trái dòng ô tô đang lách qua. Bạn không chờ mà chen vào khe hẹp bên phải xe buýt – đúng lúc hành khách bước xuống từ cửa giữa, thân xe buýt che tới khi khách ló ra.":
    "バスが右のウインカーを出して停留所に入るが、道路の端から1 m以上離れている。左側では車の列がよけて通っている。あなたは待たずにバスの右の狭いすき間に入る。ちょうど中央のドアから乗客が降り、出てくるまで車体に隠れている。",
  "Xe buýt xi nhan phải vào bến, dừng cách lề hơn 1 m. Bạn dừng sau đuôi xe buýt, chờ khách xuống hết lên vỉa hè và dòng ô tô qua, rồi xi nhan trái vượt xe buýt bên trái, cách hông xe ≈ 1 m, qua đầu xe mới xi nhan phải về làn.":
    "バスが右のウインカーを出して停留所に入り、道路の端から1 m以上離れて止まる。あなたはバスの後ろで止まり、乗客が全員歩道に上がって車の列が通り過ぎるのを待つ。それから左のウインカーを出し、≈ 1 m離れて左側から追い越し、前を過ぎてから右のウインカーで車線に戻る。",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バスが道路の端に止まっています。バイクが右側の狭いすき間を通ろうとしたとき、ちょうど乗客が降りてきます。危険の仕組みはバスやスクールバスによる視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「ドアが開いて乗客が降りるとき、バイクでバスの右側に入りこむ」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy đi bên phải xe buýt; hành khách vừa bước xuống.": "バスの右側を走るバイク、降りたばかりの乗客。",
  "Khu vực trạm buýt sát vỉa hè, khoảng hở mép đường rất hẹp.": "歩道のすぐ横のバス停で、道路の端のすき間がとても狭い所。",
  "Xe buýt đã dừng, cửa xuống mở; người đi bộ bước xuống; xe máy chen phải.": "止まって降車ドアが開いたバス、降りる歩行者、右側に入りこむバイク。",
  "Giả định: Đông người vào giờ tan học, tan ca; xe đi chậm nhưng xung đột bất ngờ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：下校や退勤の時間は人が多い。車は遅くても、衝突の危険は急に起こります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt; vạch phạm vi trạm theo tổ chức giao thông thực tế.":
    "合いそうな標識：バス停の標識。停留所の範囲の表示は実際の交通の仕組みに合わせます。",
  "Nguy cơ va chạm trực tiếp với khách vừa xuống xe, không chỉ xung đột đổi làn BM029; cấm tạo đường đi xe máy qua luồng lên xuống. Phương án an toàn đề xuất: Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.":
    "BM029の車線変更の衝突だけでなく、降りたばかりの乗客に直接ぶつかる危険です。乗り降りする人の流れの中にバイクの道を作らないこと。提案する安全な方法：止まって、乗り降りする人に譲る。バスと歩道の間のすき間に入らない。",
  "Học sinh đã bước từ phía sau xe đưa đón vàng ra đường, phía dưới khung có ô tô xanh đi tới.":
    "生徒が黄色いスクールバスの後ろから道路に出ていて、画面の下から青い車が近づいている。",
  "Thân xe đưa đón che học sinh khi em vòng từ đuôi xe để sang đường.": "後ろを回って道路を渡ろうとする生徒を、スクールバスの車体が隠している。",
  "Xe máy màu đỏ đang vượt cạnh xe buýt vàng, ngay trước đầu xe có một người áo xanh.":
    "赤いバイクが黄色いバスの横を追い越している。バスのすぐ前に青い服の人がいる。",
  "Xe buýt đang dừng che hành khách vừa xuống và đi vòng ra trước mũi xe.": "止まったバスが、降りたばかりで前を回る乗客を隠している。",
  "Xe máy đỏ vượt sát sườn trái xe buýt vàng đang ở cạnh nhà chờ có mái xanh.":
    "赤いバイクが、緑の屋根の待合所の横にいる黄色いバスの左側すぐ横を追い越している。",
  "Tài xế xe buýt khó thấy xe máy ở sát hông trái khi chuẩn bị rời bến.": "停留所を出ようとするとき、バスの運転者には左側すぐ横のバイクが見えにくい。",
  "Từ tay lái xe máy nhìn thấy một hành khách trong khe giữa xe buýt vàng và nhà chờ bên vỉa hè.":
    "バイクのハンドル越しに、黄色いバスと歩道の待合所の間のすき間にいる乗客が見える。",
  "Cửa bên xe buýt che hành khách cho tới khi họ bước xuống đúng chỗ xe máy đang luồn qua.":
    "バスの横のドアが、バイクがすり抜けるちょうどその場所に降りてくるまで乗客を隠している。",
};
export default dict;
