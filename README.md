# CineMoon

Trang đặt vé xem phim: phim thật đang chiếu, phòng chiếu 3D để ngồi thử ghế trước khi chọn, giữ ghế 10 phút và vé điện tử.

> Dự án demo. Không bán vé thật và không có thanh toán thật.

## Có gì

- Mặt trăng 3D chiếu cảnh phim ngay trên phần khuất sáng của nó.
- Phòng chiếu 3D: bấm ghế trong phòng hoặc trên sơ đồ, rồi xem màn hình từ đúng ghế đó.
- Giữ ghế 10 phút. Hai người cùng chọn một ghế thì chỉ một người giữ được, do khóa chính trong PostgreSQL đảm bảo.
- Giá ưu đãi M'Monday, M'Ten, M'Member tính ở server theo giờ Việt Nam. Điểm và hạng thành viên M'Friend, M'VIP.
- Bắp nước đặt kèm vé hoặc đặt riêng.
- Lịch phim đi cùng pha trăng thật của từng đêm.

## Chạy ở máy

Cần Node 22 trở lên và pnpm.

```bash
pnpm install
cp api/.env.example api/.env
cp web/.env.example web/.env.local
pnpm dev
```

Web ở http://localhost:3000, API ở http://localhost:4100. Lần đầu API mất khoảng nửa phút để tải phim và xếp lịch chiếu.

Không cần cài database để chạy thử: khi `DATABASE_URL` để trống, API dùng PostgreSQL nhúng (PGlite) trong `api/.data`. Muốn dùng PostgreSQL riêng:

```bash
docker compose up -d
# api/.env
DATABASE_URL=postgres://cinemoon:cinemoon@localhost:5432/cinemoon
```

Migration và dữ liệu rạp được áp dụng khi API khởi động.

| Lệnh | Việc |
| --- | --- |
| `pnpm build` | Build cả hai |
| `pnpm test` | Chạy test |
| `pnpm lint`, `pnpm typecheck` | Kiểm tra code |
| `pnpm --filter ./api db:generate` | Tạo migration sau khi sửa schema |

## Cấu trúc

```
api/  NestJS, mỗi mảng nghiệp vụ là một module
  src/modules/{catalog,theaters,identity,booking}/{domain,application,infrastructure,presentation}
web/  Next.js theo Feature-Sliced Design
  src/{app,widgets,features,entities,shared}
```

ESLint chặn import sai tầng ở cả hai bên.

## Deploy lên Vercel

`vercel.json` khai báo web và API là hai [service](https://vercel.com/docs/services) trong cùng một project. Tính năng này đang ở bản beta.

Biến môi trường cần đặt:

| Biến | Giá trị |
| --- | --- |
| `DATABASE_URL` | PostgreSQL có sẵn trên mạng, ví dụ Neon hoặc Supabase. Bắt buộc. |
| `CRON_SECRET` | Chuỗi ngẫu nhiên. Vercel Cron dùng nó để cập nhật phim và lịch chiếu mỗi ngày. |

API được gộp thành một file `api/dist/main.js` (xem `api/bundle.mjs`) và chạy ở Singapore (`regions` trong `vercel.json`). Nên tạo database cùng khu vực.

Sau lần deploy đầu, gọi `/api/maintenance/run` với header `Authorization: Bearer <CRON_SECRET>` để có phim ngay, không phải chờ tới lượt cron.

## Nguồn dữ liệu

- Trailer: [KinoCheck](https://kinocheck.com). Ảnh phim là khung hình của trailer trên YouTube.
- Tên, ngày chiếu, thời lượng: [Wikidata](https://www.wikidata.org) (CC0).
- Giới thiệu phim: [Wikipedia](https://vi.wikipedia.org) (CC BY-SA 4.0). Phim chưa có bài tiếng Việt thì dùng bài tiếng Anh.

Suất chiếu được tạo tự động cho bảy ngày tới. Giá vé thường 75.000đ và 95.000đ là giá minh họa. Ưu đãi không áp dụng vào bốn ngày lễ dương lịch; Tết và Giỗ Tổ theo âm lịch chưa được tính.
