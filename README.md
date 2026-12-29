# Trợ Lý Chibi

Các bạn chibi đi lại, trò chuyện và chơi đùa trên màn hình Windows. Chạy trên máy, không cần mạng, không cần tài khoản.

![Linh Nhi, Lunette và nhân vật tự làm](docs/vi-du.png)

## Có gì

- **Ba nhân vật** Linh Nhi, Lunette và Mai, thả thêm được nhân vật tự vẽ.
- Leo cửa sổ, ngồi xem cùng khi bạn làm việc, che ô lúc trời mưa, nặn người tuyết, nhảy theo nhạc.
- **7 mini game:** cho ăn, đuổi bắt, hứng sao, lật thẻ, đấu súng nút bần (4 bản đồ, có đánh 1 chọi 2 và 1 chọi 3), câu cá (7 vùng nước, 42 loài), và game nhịp điệu tự xếp nốt từ file nhạc của bạn.
- **Vườn cây** ngay trên đáy màn hình: 12 loại cây, NPC tự tưới, nhổ cỏ và đi tìm phân bón.
- Túi đồ: đưa đồ ăn tận tay, ném bóng qua lại, chải tóc, lau mặt; NPC biết hỏi rủ bạn chơi.
- Đồ đặt trên thanh taskbar (ghế, xích đu, võng, lều, đèn, hồ cá) cho NPC dùng; bếp lửa nấu 12 món từ nông sản trong vườn.
- Sáu loại thú cưng chạy theo NPC trên thanh taskbar, vuốt ve và cho ăn được.
- Tủ đồ hơn 150 món, 30 bộ trang phục có tiết mục riêng, 11 vở diễn chung (3 vở cho ba nhân vật).
- Chơi với chính bạn: nắm tay dắt đi, đập tay, oẳn tù tì, chọc má, cù lét. Dặn việc thì tới giờ NPC đưa giấy nhớ.
- Nhiệm vụ hằng ngày, thành tựu, ngày lễ, chụp ảnh kỷ niệm, hẹn giờ tập trung.

## Cài đặt (Windows 10, 11, 64-bit)

1. Tải file zip ở mục **Releases** bên phải trang này.
2. Giải nén vào một thư mục bạn ghi được, ví dụ `D:\TroLyChibi`. Đừng để trong `Program Files`.
3. Chạy `TroLyChibi.exe`. Windows có thể hiện cảnh báo vì ứng dụng chưa mua chữ ký số: bấm **More info** → **Run anyway**.

Chuột phải vào nhân vật để mở menu. Hướng dẫn chơi đầy đủ nằm trong [`HUONG-DAN.txt`](HUONG-DAN.txt).

**Cập nhật bản mới:** thoát ứng dụng, chỉ chép đè thư mục `resources`. Dữ liệu chơi nằm trong `than-thiet.json` và `sao-luu` nên được giữ nguyên.

## Tự làm nhân vật và trang phục

Chỉ cần ảnh PNG, không cần lập trình: xem **[TU-LAM-NHAN-VAT.md](TU-LAM-NHAN-VAT.md)**.

## Ứng dụng đọc những gì trên máy

- **Vị trí và kích thước cửa sổ đang mở**, để nhân vật leo lên. Không đọc nội dung hay tên cửa sổ.
- **Có đang gõ phím hay không**, để nhân vật ngồi xem cùng. Không biết bạn gõ phím nào.
- Hai mục trên tắt được trong Cài đặt.

## Khi nào ứng dụng dùng mạng

Mặc định là không bao giờ. Chỉ khi bạn tự chọn thành phố trong Cài đặt → Thời tiết, ứng dụng mới hỏi thời tiết từ [Open-Meteo](https://open-meteo.com/) (dữ liệu CC BY 4.0), 30 phút một lần. Thứ gửi đi là tên thành phố bạn gõ và toạ độ đã làm tròn tới 0,1 độ. Bấm “Bỏ” để ngừng. Toàn bộ phần này nằm trong `thoitiet.js`.

## Chạy từ mã nguồn

Cần Node.js 22 trở lên.

```
npm install
npm start
```

Đóng gói bản Windows vào `ban-phat-hanh/TroLyChibi`: `npm run dong-goi`
