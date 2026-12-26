// Từ điển Cấu tạo xe (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe đạp": "Bicycle",
  "Xe đạp thể thao": "Sports bicycle",
  "Xe đạp điện": "Electric bicycle",
  "Xe máy điện": "Electric motorbike",
  "Xe gắn máy": "Moped",
  "Khung xe (khung nữ)": "Frame (step-through)",
  "Khung thấp hai ống cong – dễ lên xuống, kể cả khi mặc váy, áo dài. Xe đạp vận hành do sức người qua bàn đạp.":
    "A low frame with two curved tubes – easy to get on and off, even in a skirt or áo dài. A bicycle is powered by people through the pedals.",
  "Phuộc, cổ phuộc": "Fork and steerer",
  "Giữ bánh trước, xoay theo tay lái.": "Holds the front wheel and turns with the handlebars.",
  "Tay lái (ghi đông)": "Handlebars",
  "Giữ hướng xe – luôn cầm lái bằng hai tay.": "Steers the bike – always hold it with both hands.",
  "Phanh, tay phanh": "Brakes and brake levers",
  "Phanh trước kẹp vành; phanh sau là phanh đùm ở trục bánh sau (có lò xo, dây phanh). Tay phanh phải điều khiển phanh sau, tay trái điều khiển phanh trước. Phanh phải có hiệu lực.":
    "The front brake grips the rim; the rear brake is a hub brake on the rear axle (with a spring and cable). The right lever works the rear brake, the left lever the front brake. Brakes must work.",
  Chuông: "Bell",
  "Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước.": "The warning-sound device – ring the bell to alert people ahead.",
  "Giỏ xe": "Basket",
  "Đựng cặp sách – xếp gọn, không che tầm nhìn, không quá nặng làm lệch tay lái.":
    "Holds your school bag – pack it neatly, don't block your view, and don't make it so heavy it pulls the handlebars.",
  "Yên lò xo, cọc yên": "Sprung saddle and seat post",
  "Lò xo dưới yên giảm xóc. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.":
    "Springs under the saddle absorb bumps. Adjust the saddle height so your feet touch the ground when you stop.",
  "Ba-ga": "Rear rack",
  "Chỗ chở người hoặc đồ phía sau – chỉ được chở một người (trừ chở thêm trẻ em dưới 07 tuổi).":
    "For carrying a person or things at the back – only one person may be carried (except one extra child under 7).",
  "Chắn bùn": "Mudguards",
  "Che nước, bùn bắn lên người khi trời mưa.": "Stops water and mud from splashing you when it rains.",
  "Tấm chắn váy": "Skirt guard",
  "Che phía trên bánh sau để váy, áo dài, vạt áo không cuốn vào nan xe.":
    "Covers the top of the rear wheel so skirts, áo dài and coat tails don't get caught in the spokes.",
  "Bánh trước": "Front wheel",
  "Lốp cao su có gai – bơm đủ hơi. Phản quang cam gắn trên nan giúp người khác thấy xe từ bên hông.":
    "Treaded rubber tyre – keep it properly inflated. Orange reflectors on the spokes help others see the bike from the side.",
  "Bánh sau": "Rear wheel",
  "Nhận lực từ bàn đạp qua xích và líp.": "Gets power from the pedals through the chain and sprocket.",
  "Đùi đĩa, xích, bàn đạp": "Cranks, chain and pedals",
  "Đạp bàn đạp → đùi đĩa quay → xích kéo líp làm bánh sau quay. Bàn đạp có phản quang cam.":
    "Push the pedals → the cranks turn → the chain pulls the sprocket and the rear wheel turns. The pedals have orange reflectors.",
  "Hộp che xích": "Chain guard",
  "Che kín xích để quần áo không bị cuốn vào.": "Fully covers the chain so clothes don't get caught.",
  "Phản quang sau": "Rear reflector",
  "Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ).": "At the back there is a signal light or a (red) reflector.",
  "Chân chống": "Kickstand",
  "Gạt lên trước khi đi để không quệt xuống đường.": "Flip it up before riding so it doesn't scrape the road.",
  "Khung xe": "Frame",
  "Khung nhôm kiểu kim cương, ống dưới to bản. Xe đạp vận hành do sức người qua bàn đạp.":
    "Aluminium diamond frame with a wide down tube. A bicycle is powered by people through the pedals.",
  "Phuộc nhún": "Suspension fork",
  "Lò xo trong phuộc giảm rung khi đi đường xấu; núm xanh để khóa hoặc mở nhún.":
    "The spring in the fork reduces shaking on rough roads; the green knob locks or unlocks the suspension.",
  "Ghi đông, tay phanh – tay đề": "Handlebars, brake and shift levers",
  "Ghi đông thẳng; mỗi bên có tay phanh liền cần bấm đề để đổi số. Luôn cầm lái bằng hai tay.":
    "Flat handlebars; each side has a brake lever combined with a shifter to change gears. Always steer with both hands.",
  "Phản quang trước": "Front reflector",
  "Phía trước có đèn chiếu sáng hoặc tấm phản quang. Xe thể thao thường không có đèn sẵn – đi buổi tối nên lắp thêm đèn.":
    "At the front there is a headlight or a reflector. Sports bikes usually come without lights – fit one if you ride in the evening.",
  "Yên, cọc yên": "Saddle and seat post",
  "Yên thể thao hẹp. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.":
    "A narrow sports saddle. Adjust the saddle height so your feet touch the ground when you stop.",
  "Chắn bùn nhựa rời: trước gắn ở phuộc, sau gắn ở cọc yên – che nước, bùn khi trời mưa.":
    "Detachable plastic mudguards: the front one on the fork, the rear one on the seat post – they stop water and mud when it rains.",
  "Lốp gai to bám đường đất, sỏi – bơm đủ hơi, gai mòn thì thay. Phản quang cam gắn trên nan.":
    "Knobbly tyres grip dirt and gravel – keep them inflated and replace them when worn. Orange reflectors on the spokes.",
  "Nhận lực từ bàn đạp qua xích và líp nhiều tầng.": "Gets power from the pedals through the chain and a multi-speed cassette.",
  "Phanh đĩa trước, sau": "Front and rear disc brakes",
  "Bóp tay phanh → má phanh kẹp chặt đĩa thép gắn ở bánh xe. Phanh phải có hiệu lực.":
    "Squeeze the lever → the brake pads clamp the steel disc on the wheel. Brakes must work.",
  "Giò đĩa, xích, líp, bộ đề": "Chainset, chain, cassette and derailleur",
  "Đạp bàn đạp → giò đĩa kéo xích → líp quay bánh sau. Bộ đề chuyển xích sang đĩa, líp khác để đạp nhẹ hơn khi lên dốc.":
    "Push the pedals → the chainset pulls the chain → the cassette turns the rear wheel. The derailleur moves the chain to other rings so pedalling is easier uphill.",
  "Bình nước": "Water bottle",
  "Giá bình gắn trên ống dưới. Chỉ uống nước khi đã dừng xe ở nơi an toàn.":
    "The bottle cage is on the down tube. Only drink once you have stopped in a safe place.",
  "Thân xe, sàn để chân": "Body and footboard",
  "Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ. Sàn phẳng để đặt chân; sau yếm có ổ khóa và móc treo đồ.":
    "An electric bicycle is a motor-assisted bicycle – a bicycle with power assistance from a motor. A flat floor for your feet; behind the front panel are the lock and a bag hook.",
  "Yên xe, tay dắt": "Seats and grab handle",
  "Yên trước cho người điều khiển, yên sau cho người được chở. Tay dắt giữa hai yên để dắt xe.":
    "The front seat is for the rider, the rear seat for the passenger. The handle between the seats is for walking the bike.",
  "Hộc dưới yên (mũ bảo hiểm)": "Under-seat compartment (helmet)",
  "Hộc đựng đồ dưới yên để cất mũ khi gửi xe. Khi đi xe, người điều khiển và người được chở phải đội mũ bảo hiểm, cài quai đúng quy cách.":
    "A compartment under the seat to store the helmet when parked. When riding, both the rider and passenger must wear helmets with straps fastened properly.",
  "Pin (ắc quy) dưới sàn": "Battery under the floor",
  "Nguồn điện cho động cơ, đặt dưới sàn để chân – tổng điện áp danh định không lớn hơn 48 V.":
    "Powers the motor, placed under the footboard – total rated voltage no more than 48 V.",
  "Bộ điều khiển điện": "Electric controller",
  "Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h.":
    "Power-assisted bike: the assist cuts off automatically when you stop pedalling or go faster than 25 km/h.",
  "Bánh sau – động cơ điện": "Rear wheel – electric motor",
  "Động cơ điện nằm trong may-ơ bánh sau, có phanh cơ. Công suất không lớn hơn 250 W; chạy bằng động cơ không quá 25 km/h.":
    "The electric motor is in the rear hub, with a mechanical brake. Power no more than 250 W; on motor power it goes no faster than 25 km/h.",
  "Bánh trước, phanh tang trống": "Front wheel, drum brake",
  "Bánh trước đổi hướng theo tay lái; phanh tang trống trong may-ơ tác động lên bánh trước.":
    "The front wheel turns with the handlebars; the drum brake in the hub acts on the front wheel.",
  "Giảm xóc trước": "Front suspension",
  "Giảm rung cho tay lái khi đi qua chỗ xóc, ổ gà.": "Reduces shaking in the handlebars over bumps and potholes.",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau.": "Stops water and mud from the wheels splashing the rider and people behind.",
  "Tay lái, hai tay phanh": "Handlebars and two brake levers",
  "Hai tay phanh điều khiển hai hệ thống phanh độc lập: một phanh bánh trước, một phanh bánh sau.":
    "The two levers work two independent brake systems: one for the front wheel, one for the rear wheel.",
  "Gương chiếu hậu": "Rear-view mirrors",
  "Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe.": "Check behind before turning, changing lanes or stopping.",
  "Đồng hồ (mức pin, tốc độ)": "Display (battery level, speed)",
  "Thiết bị hiển thị mức năng lượng điện; màn hình còn báo tốc độ và quãng đường.": "Shows the battery level; the screen also shows speed and distance.",
  "Đèn chiếu sáng, xi nhan trước": "Headlight and front indicators",
  "Bắt buộc có đèn chiếu sáng phía trước. Xi nhan hai bên để báo hiệu khi chuyển hướng.":
    "A front light is required. Indicators on both sides signal when turning.",
  "Đèn hậu, phản quang, xi nhan sau": "Tail light, reflector and rear indicators",
  "Bắt buộc có tấm phản quang phía sau. Đèn hậu sáng khi bóp phanh để xe sau biết.":
    "A rear reflector is required. The tail light lights up when you brake so vehicles behind know.",
  "Càng sau, giảm xóc sau, chân chống": "Swingarm, rear shocks and stand",
  "Càng sau giữ bánh sau, giảm xóc sau làm êm khi đi; chân chống giữa để dựng xe.":
    "The swingarm holds the rear wheel, the rear shocks smooth the ride; the centre stand holds the bike up.",
  "Bàn đạp": "Pedals",
  "Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có thì là mô tô điện / xe máy điện.":
    "How to tell an electric bicycle: it has pedals and can be pedalled. Without them, it's an electric motorcycle / electric motorbike.",
  "Thân xe, yếm, sàn để chân": "Body, front panel and footboard",
  "Xe máy điện chạy hoàn toàn bằng động cơ điện, không có bàn đạp. Tùy công suất động cơ và vận tốc thiết kế, xe là xe gắn máy (không lớn hơn 04 kW, không lớn hơn 50 km/h) hoặc xe mô tô.":
    "An electric motorbike runs entirely on an electric motor, with no pedals. Depending on motor power and design speed, it is a moped (no more than 4 kW, no more than 50 km/h) or a motorcycle.",
  "Yên xe, tay dắt sau": "Seat and rear grab handle",
  "Người lái chỉ được chở một người; được chở tối đa hai người trong một số trường hợp luật cho phép, như chở trẻ em dưới 12 tuổi.":
    "The rider may carry only one person; up to two in some cases allowed by law, such as carrying a child under 12.",
  "Cốp dưới yên (pin, mũ bảo hiểm)": "Under-seat storage (battery, helmet)",
  "Cốp rộng chứa pin và đồ dùng. Khi đi xe, người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "A large compartment for the battery and belongings. When riding, the rider and passenger must wear standard helmets with straps fastened properly.",
  Pin: "Battery",
  "Nguồn điện của xe, đặt trong cốp dưới yên. Sạc ở nơi khô ráo, thoáng mát; không tự ý tháo, sửa pin.":
    "The bike's power source, kept in the under-seat storage. Charge in a dry, cool, well-ventilated place; don't take apart or repair the battery yourself.",
  "Bộ điều khiển động cơ": "Motor controller",
  "Nhận lệnh từ tay ga để điều khiển động cơ. Khi giảm ga, động cơ phát điện sạc lại pin (phanh tái sinh).":
    "Takes commands from the throttle to control the motor. When you ease off the throttle, the motor generates electricity to recharge the battery (regenerative braking).",
  "Động cơ điện nằm ngay trong may-ơ bánh sau. Phanh tái sinh thu hồi năng lượng khi giảm ga, giúp tăng quãng đường và đỡ mòn má phanh. Bánh sau có phanh đùm (tang trống) ở bên trái.":
    "The electric motor sits right in the rear hub. Regenerative braking recovers energy when you ease off the throttle, increasing range and reducing brake-pad wear. The rear wheel has a drum brake on the left.",
  "Bánh trước, phanh đĩa": "Front wheel, disc brake",
  "Vành đúc 5 chấu kép. Phanh đĩa ở bên trái bánh trước, điều khiển bằng tay phanh phải.":
    "Cast rim with 5 double spokes. The disc brake is on the left of the front wheel, worked by the right brake lever.",
  "Ống lồng có giảm chấn thủy lực, giúp xe êm khi đi qua chỗ xóc, ổ gà.":
    "Telescopic forks with hydraulic damping keep the ride smooth over bumps and potholes.",
  "Càng sau, giảm xóc sau": "Swingarm and rear shocks",
  "Hai giảm xóc lò xo có giảm chấn thủy lực; càng sau giữ bánh sau, càng bên trái to bản.":
    "Two spring shocks with hydraulic damping; the swingarm holds the rear wheel, with a wide left arm.",
  "Tay phải: tay ga và phanh trước; tay trái: phanh sau. Khi cần dừng, bóp đều cả hai phanh.":
    "Right hand: throttle and front brake; left hand: rear brake. To stop, squeeze both brakes evenly.",
  "Đồng hồ (tốc độ, mức pin)": "Display (speed, battery level)",
  "Báo tốc độ, mức pin, quãng đường. Nhìn đồng hồ để đi đúng tốc độ cho phép.":
    "Shows speed, battery level and distance. Check it to stay within the speed limit.",
  "Đèn pha LED, xi nhan trước": "LED headlight and front indicators",
  "Đèn pha LED dạng thấu kính chiếu sáng phía trước; dải LED trên yếm là đèn xi nhan báo rẽ.":
    "The LED projector headlight lights the way ahead; the LED strip on the front panel is the turn indicator.",
  "Đèn hậu, xi nhan sau, phản quang": "Tail light, rear indicators and reflector",
  "Đèn hậu LED sáng hơn khi bóp phanh; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "The LED tail light brightens when you brake; the red reflector helps vehicles behind spot you in the dark.",
  "Biển số xe": "Number plate",
  "Xe máy điện là xe cơ giới: phải đăng ký và gắn biển số.": "An electric motorbike is a motor vehicle: it must be registered and carry a number plate.",
  "Chân chống giữa, chân chống nghiêng": "Centre stand and side stand",
  "Dựng xe khi dừng, đỗ. Gạt chân chống lên trước khi cho xe chạy.": "Holds the bike up when stopped or parked. Flip the stand up before moving off.",
  "Thân xe, yếm, ốp sườn": "Body, front panel and side covers",
  "Xe gắn máy có dung tích xi-lanh không lớn hơn 50 cm³; người đủ 16 tuổi được điều khiển. Xe số cùng dáng nhưng dung tích lớn hơn 50 cm³ là xe mô tô: phải đủ 18 tuổi và có giấy phép lái xe hạng A1.":
    "A moped has an engine capacity of no more than 50 cm³; people aged 16 or older may ride it. A manual bike of the same shape but over 50 cm³ is a motorcycle: you must be 18 or older and hold a class A1 licence.",
  "Hộc đồ dưới yên": "Under-seat compartment",
  "Hộc nhỏ để giấy tờ xe và bộ dụng cụ. Người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "A small compartment for vehicle papers and the tool kit. The rider and passenger must wear standard helmets with straps fastened properly.",
  "Bình xăng": "Fuel tank",
  "Nằm dưới yên, nắp xăng mở khi lật yên. Chỉ đổ xăng khi đã tắt máy; không hút thuốc, không dùng lửa gần nơi đổ xăng.":
    "Under the seat; the fuel cap is reached by lifting the seat. Only refuel with the engine off; no smoking or flames near the pump.",
  "Động cơ": "Engine",
  "Động cơ xăng, xi-lanh nằm ngang chĩa ra trước. Nắp tròn to bên phải che bộ ly hợp, nắp nhỏ bên trái che bộ phát điện.":
    "Petrol engine with a horizontal cylinder pointing forward. The big round cover on the right hides the clutch; the small cover on the left hides the generator.",
  "Ống xả": "Exhaust pipe",
  "Bên phải xe, dẫn khí thải ra phía sau. Ống xả rất nóng khi xe vừa chạy: không chạm tay, chân vào; lên xuống xe ở bên trái.":
    "On the right side, carrying exhaust gas to the back. It is very hot after riding: don't touch it with hands or legs; get on and off from the left.",
  "Hộp xích": "Chain case",
  "Bên trái xe, che xích tải truyền lực từ động cơ tới bánh sau; giữ xích sạch, tránh quấn quần áo.":
    "On the left side, covering the drive chain that carries power from the engine to the rear wheel; keeps the chain clean and stops clothes getting caught.",
  "Bánh trước, phanh đùm": "Front wheel, drum brake",
  "Vành nan hoa 17 inch. Phanh đùm (tang trống) bánh trước điều khiển bằng tay phanh phải.":
    "17-inch spoked rim. The front drum brake is worked by the right brake lever.",
  "Bánh sau, phanh đùm": "Rear wheel, drum brake",
  "Nhận lực từ động cơ qua xích. Phanh đùm bánh sau điều khiển bằng bàn đạp phanh bên phải.":
    "Gets power from the engine through the chain. The rear drum brake is worked by the right brake pedal.",
  "Ống lồng có lò xo và dầu giảm chấn, giúp xe êm khi đi qua chỗ xóc, ổ gà.":
    "Telescopic forks with springs and damping oil keep the ride smooth over bumps and potholes.",
  "Hai giảm xóc lò xo đỡ phần sau xe; càng sau giữ trục bánh sau.": "Two spring shocks support the rear of the bike; the swingarm holds the rear axle.",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau. Biển số gắn trên chắn bùn sau.":
    "Stops water and mud from the wheels splashing the rider and people behind. The number plate is mounted on the rear mudguard.",
  "Tay lái, tay ga, tay phanh": "Handlebars, throttle and brake lever",
  "Tay phải: tay ga, tay phanh trước, nút đề. Tay trái: công tắc đèn pha/cốt, xi nhan, còi – không có tay phanh. Khi dừng, bóp phanh trước và đạp phanh sau cùng lúc.":
    "Right hand: throttle, front brake lever, starter button. Left hand: high/low beam switch, indicators, horn – no brake lever. To stop, squeeze the front brake and press the rear brake at the same time.",
  "Đồng hồ (tốc độ, xăng, số)": "Display (speed, fuel, gear)",
  "Báo tốc độ, mức xăng, số đang gài (N, 1–4), đèn xi nhan, đèn pha. Nhìn đồng hồ để đi đúng tốc độ cho phép.":
    "Shows speed, fuel level, current gear (N, 1–4), indicators and headlight. Check it to stay within the speed limit.",
  "Ổ khóa": "Ignition lock",
  "Bật, tắt máy và khóa cổ xe; có nắp che chống bẻ khóa. Rút chìa khóa khi rời xe.":
    "Turns the engine on and off and locks the steering; it has an anti-theft cover. Take the key with you when you leave the bike.",
  "Đèn pha, xi nhan trước": "Headlight and front indicators",
  "Đèn pha chiếu sáng phía trước khi trời tối; hai đèn xi nhan báo rẽ, chuyển làn.":
    "The headlight lights the way ahead in the dark; the two indicators signal turns and lane changes.",
  "Đèn hậu, xi nhan sau": "Tail light and rear indicators",
  "Đèn hậu sáng hơn khi phanh; xi nhan sau báo rẽ; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "The tail light brightens when braking; the rear indicators signal turns; the red reflector helps vehicles behind spot you in the dark.",
  "Xe gắn máy là xe cơ giới: phải đăng ký và gắn biển số.": "A moped is a motor vehicle: it must be registered and carry a number plate.",
  "Cần số": "Gear lever",
  "Bên trái, gạt bằng chân trái để sang số: đạp mũi chân để lên số, đạp gót chân để về số. Đèn N trên đồng hồ sáng khi xe ở số 0.":
    "On the left, shifted with the left foot: press with your toe to shift up, with your heel to shift down. The N light on the display shows neutral.",
  "Bàn đạp phanh sau": "Rear brake pedal",
  "Bên phải, đạp bằng chân phải để phanh bánh sau.": "On the right; press it with your right foot to brake the rear wheel.",
  "Cần đạp khởi động": "Kick-start lever",
  "Bên phải. Dùng để nổ máy khi ắc quy yếu hoặc đề không nổ; gập cần lại sau khi máy đã nổ.":
    "On the right. Used to start the engine when the battery is weak or the electric starter fails; fold it back after the engine starts.",
  "Chân chống, gác chân": "Stands and footrests",
  "Chân chống giữa và chân chống nghiêng (bên trái) dựng xe khi đỗ; gạt chân chống lên trước khi cho xe chạy. Người ngồi sau đặt chân lên gác chân sau.":
    "The centre stand and side stand (left) hold the bike up when parked; flip the stand up before moving off. The passenger rests their feet on the rear footrests.",
  "QCVN 68:2013/BGTVT – Quy chuẩn kỹ thuật quốc gia về xe đạp điện": "QCVN 68:2013/BGTVT – National technical regulation on electric bicycles",
  "QCVN 68:2013/BGTVT": "QCVN 68:2013/BGTVT",
  "Sửa đổi 1:2015 QCVN 68:2013/BGTVT (Thông tư 66/2015/TT-BGTVT)": "Amendment 1:2015 to QCVN 68:2013/BGTVT (Circular 66/2015/TT-BGTVT)",
  "Nghị định 151/2024/NĐ-CP": "Decree 151/2024/NĐ-CP",
  "Nghị định 168/2024/NĐ-CP": "Decree 168/2024/NĐ-CP",
  "Điều 26 khoản 1": "Article 26, clause 1",
  "Điều kiện hoạt động của xe thô sơ quy định tại điểm a, điểm b, điểm c, điểm e khoản 2 Điều 34 Luật Trật tự, an toàn giao thông đường bộ bao gồm:":
    "The operating conditions of non-motorised vehicles specified in points a, b, c and e of clause 2, Article 34 of the Law on Road Traffic Order and Safety include:",
  "a) Hệ thống, bộ phận hãm có hiệu lực;": "a) An effective braking system or device;",
  "b) Có bộ phận phát âm thanh cảnh báo (còi, chuông);": "b) A warning-sound device (horn, bell);",
  "c) Có đèn chiếu sáng hoặc tấm phản quang phía trước; phía sau phải có đèn tín hiệu hoặc tấm phản quang.":
    "c) A front light or reflector; at the back there must be a signal light or reflector.",
  "mục 2.1.1.4": "section 2.1.1.4",
  "Xe phải có: đèn chiếu sáng phía trước, tấm phản quang phía sau, thiết bị cảnh báo bằng âm thanh, thiết bị hiển thị mức năng lượng điện.":
    "The vehicle must have: a front light, a rear reflector, an audible warning device and a battery-level indicator.",
  "mục 2.1.9.4 (bộ điều khiển điện), điểm b": "section 2.1.9.4 (electric controller), point b",
  "b) Phải có tính năng ngắt nguồn năng lượng trợ lực điện khi ngừng đạp chân hoặc khi vận tốc của Xe lớn hơn 25 km/h (chỉ áp dụng đối với Xe trợ lực điện).":
    "b) Must cut off electric assist power when pedalling stops or when the vehicle's speed exceeds 25 km/h (applies only to power-assisted vehicles).",
  "mục 2.1.10.1": "section 2.1.10.1",
  "Xe phải trang bị hai hệ thống phanh có cơ cấu điều khiển và dẫn động độc lập với nhau, trong đó ít nhất một hệ thống phanh tác động lên bánh trước và ít nhất một hệ thống phanh tác động lên bánh sau.":
    "The vehicle must have two brake systems with independent controls and transmissions, at least one acting on the front wheel and at least one on the rear wheel.",
  "mục 1.4 Dấu hiệu phân loại": "section 1.4 Classification features",
  "a) Có bàn đạp;": "a) Has pedals;",
  "b) Xe phải vận hành được bằng cách sử dụng cơ cấu đạp chân (có hệ thống, cơ cấu dẫn động lực từ bàn đạp đến bánh xe).":
    "b) The vehicle must be operable using the pedal mechanism (having a system transmitting power from the pedals to the wheel).",
  "Các loại xe điện hai bánh không có các đặc điểm nêu tại điểm a, b nói trên sẽ thuộc loại mô tô điện hoặc xe máy điện.":
    "Two-wheeled electric vehicles without the features in points a and b above are electric motorcycles or electric motorbikes.",
  "mục 2.1.3.2": "section 2.1.3.2",
  "Công suất động cơ điện của Xe phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 250 W.":
    "The vehicle's electric motor power must match the technical documents and must not exceed 250 W.",
  "mục 2.1.4": "section 2.1.4",
  "Vận tốc lớn nhất của Xe khi vận hành bằng động cơ điện phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 25 km/h.":
    "The vehicle's maximum speed on electric motor power must match the technical documents and must not exceed 25 km/h.",
  "mục 2.1.8.2": "section 2.1.8.2",
  "Tổng điện áp danh định của ắc quy không lớn hơn 48 V. Điện áp của ắc quy không được nhỏ hơn điện áp danh định và không vượt quá 15% so với điện áp danh định.":
    "The total rated battery voltage must not exceed 48 V. The battery voltage must not be lower than the rated voltage nor more than 15% above it.",
  "Điều 14 khoản 1 điểm a": "Article 14, clause 1, point a",
  "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông":
    "Article 14. Penalties and licence point deductions for riders of motorcycles, mopeds and similar vehicles violating regulations on vehicle conditions in traffic",
  "a) Điều khiển xe không có còi; đèn soi biển số; đèn báo hãm; gương chiếu hậu bên trái người điều khiển hoặc có nhưng không có tác dụng;":
    "a) Riding a vehicle without a horn, number-plate light, brake light or left rear-view mirror, or with ones that don't work;",
  "Điều 14 khoản 1 điểm b": "Article 14, clause 1, point b",
  "b) Điều khiển xe không có đèn tín hiệu hoặc có nhưng không có tác dụng;": "b) Riding a vehicle without signal lights, or with ones that don't work;",
  "Điều 14 khoản 1 điểm c": "Article 14, clause 1, point c",
  "c) Điều khiển xe không có đèn chiếu sáng gần, xa hoặc có nhưng không có tác dụng, không đúng tiêu chuẩn thiết kế;":
    "c) Riding a vehicle without low or high beam lights, or with ones that don't work or don't meet design standards;",
  "Điều 14 khoản 1 điểm d": "Article 14, clause 1, point d",
  "d) Điều khiển xe không có hệ thống hãm hoặc có nhưng không có tác dụng, không bảo đảm tiêu chuẩn kỹ thuật;":
    "d) Riding a vehicle without a braking system, or with one that doesn't work or doesn't meet technical standards;",
  "Điều 14 khoản 3 điểm b": "Article 14, clause 3, point b",
  "b) Điều khiển xe gắn biển số không đúng vị trí, không đúng quy cách theo quy định; gắn biển số không rõ chữ, số hoặc sơn, dán lên chữ, số của biển số xe; gắn biển số bị bẻ cong, che lấp, làm thay đổi chữ, số, màu sắc (của chữ, số, nền biển số xe), hình dạng, kích thước của biển số xe; sử dụng chất liệu, vật liệu, thiết bị làm thay đổi khả năng nhận diện thông tin biển số xe của phương tiện, thiết bị kỹ thuật nghiệp vụ.":
    "b) Riding a vehicle whose number plate is mounted in the wrong position or not to specification; has unclear letters or numbers, or is painted or stuck over; is bent, covered, or has altered letters, numbers, colours (of the letters, numbers or background), shape or size; or using substances, materials or devices that change how well enforcement equipment can read the plate.",
  "Máy chưa hiển thị được 3D. Các bộ phận của {xe}: {ds}.": "This device can't show 3D yet. Parts of the {xe}: {ds}.",
  "Chọn xe": "Choose a vehicle",
  "{xe} 3D – đã bóc tách": "{xe} 3D – taken apart",
  "{xe} 3D – nguyên chiếc": "{xe} 3D – whole",
  "Ghép lại": "Put back together",
  "Bóc tách": "Take apart",
  "Kéo để xoay · cuộn / chụm hai ngón để phóng to · bấm vào bộ phận để làm nổi bật và xem · bấm ra chỗ trống để bỏ chọn":
    "Drag to rotate · scroll / pinch to zoom · tap a part to highlight and view it · tap an empty spot to deselect",
  "Tên gọi minh hoạ – các văn bản đang có chưa quy định riêng về bộ phận này.":
    "Illustrative name – the documents we have don't specifically regulate this part.",
  "Bấm “Bóc tách”, rồi bấm vào một bộ phận (trên xe hoặc trên nhãn) để xem.": "Tap “Take apart”, then tap a part (on the vehicle or its label) to view it.",
  "có căn cứ": "has a legal basis",
  "Xe đạp điện hay xe máy điện?": "Electric bicycle or electric motorbike?",
  "Nhìn bàn đạp: xe đạp điện phải có bàn đạp và đạp chạy được. Xe điện hai bánh không có các đặc điểm đó thuộc loại mô tô điện hoặc xe máy điện.":
    "Look at the pedals: an electric bicycle must have pedals and be rideable by pedalling. Two-wheeled electric vehicles without those features are electric motorcycles or electric motorbikes.",
  "Chuyên đề · Bóc tách 3D": "Topic · 3D take-apart",
  "Cấu tạo xe đạp, xe đạp điện, xe máy": "Inside bicycles, e-bikes and motorbikes",
  "Bấm “Bóc tách” để các bộ phận tách ra, bấm vào từng bộ phận để biết nó dùng để làm gì và luật, quy chuẩn yêu cầu gì.":
    "Tap “Take apart” to separate the parts, then tap each part to learn what it does and what the law and technical regulations require.",
  "Bóc tách mũ bảo hiểm": "Take apart a helmet",
  "Trò chơi: Kiểm tra xe trước khi đi": "Game: Check your bike before riding",
  "Nguồn và giới hạn": "Sources and limitations",
  "Căn cứ trích nguyên văn: Luật 36/2024/QH15; {nd151} (Điều 26 – chép từ ảnh trang, chờ đối chiếu); {qc68}; {sd1}. Hình 3D là minh hoạ, không theo bản vẽ kỹ thuật. Yêu cầu kỹ thuật riêng cho từng bộ phận xe máy (đèn, gương, phanh…) cần thêm quy chuẩn xe mô tô, xe gắn máy – chưa có trong thư mục văn bản.":
    "Legal bases quoted verbatim: Law 36/2024/QH15; {nd151} (Article 26 – copied from page images, awaiting cross-check); {qc68}; {sd1}. The 3D models are illustrations, not technical drawings. Specific technical requirements for each motorbike part (lights, mirrors, brakes…) need the motorcycle and moped regulations, which are not yet in our document folder. Translations are for reference; the Vietnamese original is authoritative.",
  "Đèn xe": "Vehicle lights",
  "Trời tối": "Night",
  "Đèn pha": "Headlight",
  "Xi nhan trái": "Left signal",
  "Xi nhan phải": "Right signal",
};
export default dict;
