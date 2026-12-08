# MT-023 · Đi học qua khu vực Quận 1 cũ

## Tuyến và địa chỉ

Tuyến chơi xuất phát trên Pasteur, chờ xe tải tại giao lộ Pasteur – Lý Tự Trọng, rẽ phải vào Lý Tự Trọng, qua Đồng Khởi và dừng trước cổng Trường THCS–THPT Trần Đại Nghĩa. Trò chơi kiểm tra lần lượt các mốc và chỉ hoàn thành khi người chơi dừng hẳn trong vùng điểm đến.

Trang trường dùng địa chỉ liên hệ 53 Nguyễn Du. Một thông báo của trường xác nhận dùng địa điểm 20 Lý Tự Trọng. Bản chơi chọn mặt Lý Tự Trọng theo đề bài. Cổng 3D được đặt tại khoảng giữa cạnh khuôn viên giáp đường. Chưa khảo sát vị trí cửa mở, hình dáng mặt tiền hoặc điều kiện dừng đỗ ngoài đời. [Trang trường](https://www.thcsthpttrandainghia.edu.vn/gioi-thieu) · [Thông báo của trường](https://thcsthpttrandainghia.edu.vn/thong-bao-ve-ket-qua-khao-sat-tuyen-sinh-lop-6-nam-hoc-2025-2026)

## Dữ liệu địa lý

- Dữ liệu lấy ngày 08/12/2026 từ API OpenStreetMap, phạm vi nguồn `106.6935,10.771,106.7085,10.787` theo thứ tự tây, nam, đông, bắc. © OpenStreetMap contributors, giấy phép Open Database License 1.0 (ODbL). [API nguồn](https://api.openstreetmap.org/api/0.6/map?bbox=106.6935,10.771,106.7085,10.787) · [Giấy phép và ghi công](https://www.openstreetmap.org/copyright)
- Bản đồ tổng quan hiển thị vùng trung tâm quanh tuyến, với các mốc Nhà thờ Đức Bà, Bưu điện Thành phố, Dinh Độc Lập, Nhà hát Thành phố và Nguyễn Huệ. Cảnh 3D dựng ngoài tuyến ở mức ngữ cảnh. Vùng người chơi có thể lái tập trung vào đường đi học.
- [Dữ liệu đã chuyển hệ trục](../src/district1.json) được đóng gói cùng ứng dụng và tải được từ bảng bản đồ. [Công cụ trích xuất](../tools/import-district1.py) đọc XML OSM, xoay hệ tọa độ theo Lý Tự Trọng và hiệu chỉnh xiên hệ trục để đoạn tiếp cận Pasteur phù hợp bộ điều khiển. Khuôn viên lấy từ OSM way `801710776`. Bề rộng và chiều cao công trình dùng giá trị theo lớp hoặc theo thẻ có sẵn, có giới hạn để chạy trong game.
- Giao thông, ô dừng, vạch, đèn và kịch bản xe tải là mô phỏng phục vụ bài học. Bản đồ tham chiếu không xác định luật, chiều đi cho các vai ở ngoài tuyến hoặc chỗ dừng xe hợp pháp ngoài đời.

## Âm thanh và luồng nhiệm vụ

Âm thanh xe đạp, ga xe tay ga, xe tải ở gần, phanh, chuông, cảnh báo và các mốc nhiệm vụ được tổng hợp bằng Web Audio. Người chơi bấm Bắt đầu để cấp cử chỉ cho trình duyệt mở âm thanh. Nút loa thay đổi mức âm đầu ra. Tiếng xe dịu xuống khi tạm dừng để xem bản đồ hoặc mở điện thoại. Áp dụng cùng nhãn tiếng Việt trên máy tính và màn hình ngang cảm ứng.

## Kiểm thử và ảnh bàn giao

- Playwright desktop đi hết hành trình bằng xe đạp. Lượt an toàn dừng trước cổng trong 68,3 giây mô phỏng. Lượt riêng kiểm tra va chạm và mở chế độ phát lại.
- Kiểm tra thanh âm lượng bằng bộ phân tích Web Audio trong trình duyệt. Tín hiệu chuông xuất hiện sau khi người chơi bắt đầu và đầu ra về 0 khi tắt tiếng.
- 10 bài kiểm thử mô phỏng bao gồm hành trình đầy đủ cho cả hai phương tiện, dừng ở đèn đỏ, tua lại và từ chối hoàn thành khi bỏ qua mốc.
- Chrome giả lập màn hình ngang 844×390 mở được bản đồ, chọn xe tay ga, giữ ga và rẽ đồng thời, phanh rồi đổi góc nhìn. Không có lỗi console trong lượt kiểm tra. Chưa đo hiệu năng trên điện thoại thật.

[Bản đồ khu vực](../evidence/quan-1/02-ban-do-quan-1.png) · [Nhiệm vụ tại Đồng Khởi](../evidence/quan-1/07-dong-khoi.png) · [Đã dừng trước cổng trường](../evidence/quan-1/08-den-truong.png) · [Va chạm và replay](../evidence/quan-1/10-va-cham.png)

[Video chuyến đi và phát lại](../evidence/quan-1/hanh-trinh.mp4) · [Bản đồ trên màn hình ngang](../evidence/quan-1/12-ban-do-ngang.png) · [Xe tay ga trên màn hình ngang](../evidence/quan-1/13-xe-tay-ga-ngang.png). Video chỉ ghi hình. Tín hiệu âm thanh được kiểm tra trực tiếp trong Web Audio.
