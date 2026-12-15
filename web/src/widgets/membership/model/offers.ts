export interface TicketOffer { name: string; when: string; who: string; price2D: number; price3D?: number; note?: string }

export const offers: TicketOffer[] = [
  { name: "M'Monday", when: 'Thứ hai hằng tuần', who: 'Mọi khách', price2D: 45_000, price3D: 55_000, note: 'Không áp dụng ngày lễ.' },
  { name: "M'Ten", when: 'Trước 10 giờ sáng và từ 22 giờ', who: 'Mọi khách', price2D: 45_000, price3D: 55_000 },
  { name: "M'Member", when: 'Thứ tư hằng tuần', who: 'Thành viên CineMoon', price2D: 45_000, price3D: 55_000 },
  { name: "M'Student", when: 'Cả tuần', who: 'Học sinh, sinh viên, giáo viên và U22', price2D: 45_000, note: 'Mua tại quầy và mang theo thẻ.' },
]

/** `fill` is how much of the moon is lit on the card, from 0 to 1. */
export const tiers = [
  { name: "M'Friend", condition: 'Có sau khi mua từ 2 vé', fill: 0.45, perks: ['Giảm 10% bắp nước', "Giá M'Member vào thứ tư", 'Một vé 2D trong tuần sinh nhật khi có từ 500 điểm'] },
  { name: "M'VIP", condition: 'Từ 10.000 điểm', fill: 1, perks: ['Giảm 15% bắp nước', "Giá M'Member vào thứ tư", 'Hai vé và một combo trong tuần sinh nhật', 'Thư mời các buổi ra mắt phim'] },
]
