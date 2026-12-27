# Tự làm nhân vật và trang phục

Không cần biết lập trình. Bạn chỉ cần vẽ (hoặc nhờ AI vẽ) vài tấm ảnh PNG, đặt đúng tên, thả đúng thư mục.

Thư mục **`vi-du`** có sẵn mẫu chạy được: nhân vật Bánh Bao, mũ ếch, cặp mèo, bong bóng. Muốn thử nhanh thì chép hai thư mục `nhan-vat` và `trang-phuc` trong `vi-du` ra cạnh `TroLyChibi.exe`.

![Bánh Bao và trang phục tự làm](docs/vi-du.png)

---

## Phần 1. Nhân vật mới

### Làm trong 3 bước

1. Trong thư mục `nhan-vat`, tạo một thư mục mang **tên nhân vật**, ví dụ `nhan-vat\Banh-Bao`.
2. Bỏ vào đó một ảnh tên **`dung.png`** (nhân vật đang đứng).
3. Trong ứng dụng: chuột phải vào nhân vật → **Cài đặt** → **Nạp lại**. Sang thẻ **NPC** là thấy nhân vật mới.

Vậy là chạy được rồi. Có thêm ảnh nào thì nhân vật sinh động thêm chừng đó.

### Các ảnh nên có

Xếp theo thứ tự nên vẽ trước:

| Tên file | Lúc nào hiện |
|---|---|
| `dung.png` | Đứng yên. **Bắt buộc có** |
| `di1.png`, `di2.png` | Đi bộ. Hai khung là đủ, muốn mượt thì thêm `di3`, `di4` |
| `vui.png` | Được bấm vào, thắng trò chơi |
| `ngoi.png` | Ngồi nghỉ |
| `ngu.png` | Ngủ |
| `keo.png` | Bị nhấc lên |
| `xoa.png` | Được xoa đầu |
| `mua1.png`, `mua2.png` | Nhảy múa |
| `an.png`, `ngon.png`, `do.png` | Nhai, ăn ngon, ăn dở |
| `nem.png`, `te.png` | Bị ném, té |

Còn nữa: `nhay` nhảy lên, `vuon` vươn vai, `roi` đang rơi, `quy` quỳ ngồi, `lung` ngồi quay lưng, `doc` đọc sách, `cay` ăn cay, `doi` dỗi, `met` mệt, `cho` há miệng chờ, `noi` nói chuyện.

Thiếu ảnh nào thì ứng dụng tự lấy ảnh gần nhất, không báo lỗi.

### Ảnh thế nào là đẹp

- **PNG nền trong suốt**, cao khoảng 600 tới 1000 điểm ảnh. Nền một màu trơn (trắng, xanh lá) thì ứng dụng tự xoá, nhưng dễ mất chi tiết cùng màu.
- **Nhìn sang phải**, hoặc nhìn thẳng. Ảnh gốc nhìn sang trái thì bật **Ảnh gốc nhìn sang trái** trong Cài đặt.
- **Chân chạm mép dưới của ảnh.** Chừa khoảng trống dưới chân thì nhân vật trông như lơ lửng.
- **Mọi ảnh cùng một cỡ khung**, nhân vật to bằng nhau, đứng cùng chỗ. Nếu không, nhân vật sẽ giật khi đổi động tác.
- Viền đậm, ít chi tiết nhỏ, vì trên màn hình nhân vật chỉ cao chừng 200 điểm ảnh.

### Nhờ AI vẽ

Gửi AI vẽ hình câu lệnh này, thay phần trong ngoặc vuông:

> Vẽ một nhân vật chibi, đầu to thân nhỏ (tỉ lệ đầu bằng nửa người), viền đậm màu xanh tím than, tô màu phẳng, ít chi tiết. Nhân vật: [mô tả tóc, mắt, quần áo, màu chủ đạo]. Đứng thẳng, thấy trọn từ đầu tới chân, hơi nhìn sang phải. Nền trong suốt, không bóng đổ, không chữ. Khung vuông 1024x1024, bàn chân sát mép dưới.

Có hình đầu tiên ưng ý rồi, gửi **chính hình đó** lại cho AI và xin từng động tác:

> Giữ nguyên nhân vật này: cùng nét vẽ, màu, quần áo, kích thước và vị trí trong khung. Chỉ đổi tư thế: [đang bước chân trái lên trước / ngồi bệt nhắm mắt ngủ / giơ hai tay cười].

Nên dùng nhân vật do bạn tự nghĩ ra. Nhân vật trong game hay phim có bản quyền thì đừng đem chia sẻ.

### Giọng và lời thoại riêng

- **Lời thoại:** mở `loi-thoai.json`, thêm dòng theo mẫu `"anh:Banh-Bao:cham": ["Nóng hổi vừa thổi vừa ăn!", "Đừng cắn tui!"],`. `Banh-Bao` là tên thư mục, `cham` là lúc được bấm vào. Tên các tình huống khác nằm ngay trong file đó.
- **Giọng:** thả mp3 vào `giong-noi`. Cách đặt tên xem trong `HUONG-DAN.txt`.
- Xong thì bấm **Nạp lại**.

Nhân vật bằng ảnh chơi được mini game, đi dạo, trò chuyện, chụp ảnh, nhưng **chưa mặc được trang phục**. Trang phục chỉ dành cho Linh Nhi, Lunette và Mai.

---

## Phần 2. Trang phục mới

### Làm trong 3 bước

1. Mở thư mục `trang-phuc`, chọn ô muốn thêm:

| Thư mục | Món gì |
|---|---|
| `dau` | Mũ, tai, kẹp tóc |
| `mat` | Kính, mặt nạ |
| `co` | Khăn, vòng cổ |
| `tay` | Đồ cầm tay |
| `chan` | Giày. Chỉ vẽ **một chiếc**, mũi giày hướng sang phải |
| `ao` | Áo khoác ngoài, áo choàng phủ trước người |
| `lung` | Cánh, ba lô, đuôi |

2. Thả ảnh PNG nền trong suốt vào. **Tên file chính là tên món đồ**, ví dụ `trang-phuc\dau\Mũ ếch.png`.
3. Chuột phải → **Cài đặt** → **Nạp lại**, rồi vào **Tủ đồ** mặc thử.

### Thêm góc nhìn ngang và sau lưng

| Tên file | Góc nhìn |
|---|---|
| `Mũ ếch.png` | Từ trước. **Bắt buộc có** |
| `Mũ ếch-ngang.png` | Từ bên cạnh, mặt quay **sang phải** |
| `Mũ ếch-sau.png` | Từ sau lưng |

Không có hai ảnh sau thì ứng dụng tự ép ảnh trước cho hợp. Món hình mặt mũi như mũ ếch thì nên có ảnh sau, kẻo sau gáy cũng có mặt.

Đồ cầm tay và giày chỉ cần một ảnh.

### Vẽ cho khớp ngay: dùng khung mẫu

Trong `vi-du\khung-mau` có ba ảnh nhân vật mờ: trước, ngang, sau.

![Khung mẫu](docs/khung-mau.png)

1. Mở khung mẫu bằng phần mềm vẽ có lớp (Krita, Photoshop, ibisPaint...).
2. Tạo **lớp mới** ở trên, vẽ món đồ đè lên nhân vật.
3. **Ẩn lớp khung mẫu**, xuất PNG và **giữ nguyên cỡ 1200x1400**.

Ảnh đúng cỡ đó sẽ nằm khớp từng nét như lúc vẽ. Cách này dùng cho `dau`, `mat`, `co`, `ao`, `lung`. Đồ cầm tay và giày thì cứ vẽ riêng, ứng dụng tự đặt vào tay và chân.

Ảnh cỡ khác cũng được: ứng dụng đặt vừa vào ô, lệch thì chỉnh như bên dưới.

### Chỉnh vị trí, giá, lấp lánh

Tạo file cùng tên, đuôi `.json`, ví dụ `Mũ ếch.json`:

```json
{ "gia": 60, "x": 0, "y": 5, "co": 0.9, "lapLanh": true }
```

| Mục | Ý nghĩa |
|---|---|
| `gia` | Giá bằng sao. Bỏ trống hoặc 0 là mặc miễn phí |
| `x` | Dời ngang. Số dương sang phải, số âm sang trái |
| `y` | Dời dọc. Số dương **xuống dưới**, số âm lên trên |
| `co` | Cỡ. 1 là giữ nguyên, 0.8 nhỏ hơn, 1.2 to hơn |
| `lapLanh` | `true` thì món đồ thỉnh thoảng lấp lánh |

Cả nhân vật cao khoảng 300 đơn vị, nên `"y": 5` là nhích một chút xíu. Mục nào không cần thì bỏ đi.

---

## Chia sẻ với bạn bè

Nén thư mục nhân vật (`nhan-vat\Ten`) hoặc các file trang phục rồi gửi. Người nhận giải nén vào đúng chỗ đó và bấm **Nạp lại**.

**Đừng gửi nguyên thư mục ứng dụng của mình**, vì trong đó có dữ liệu chơi, ảnh và nhạc riêng của bạn.

## Không thấy hiện ra?

| Hiện tượng | Kiểm tra |
|---|---|
| Không thấy nhân vật mới | Ảnh phải nằm **trong thư mục con** của `nhan-vat`. Đã bấm **Nạp lại** chưa? |
| Không thấy món đồ | Đúng thư mục ô chưa? Kéo xuống cuối **Tủ đồ** xem có dòng báo lỗi không |
| Báo gõ sai chỗ nào đó | File `.json` thiếu dấu phẩy, dấu ngoặc kép, hoặc thừa dấu phẩy ở cuối |
| Tên file thành `Mũ.png.png` | Windows đang giấu đuôi file. Bật **File name extensions** trong menu View của File Explorer |
| Nhân vật bị mất mảng màu | Ảnh có nền màu bị xoá nhầm. Dùng PNG nền trong suốt, hoặc đặt `"xoaNen": false` trong `cai-dat.json` |
| Ảnh không nhận | Mỗi ảnh trang phục tối đa 3 MB. Nhận png, webp, jpg, gif, svg |
