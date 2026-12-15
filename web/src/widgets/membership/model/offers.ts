export const OFFER_PRICE = { '2D': 45_000, '3D': 55_000 }
export const DAYS = ['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy', 'Chủ nhật']
const MONDAY = 0
const WEDNESDAY = 2
const MORNING_ENDS = 10
const NIGHT_STARTS = 22

export interface Offer { name: string; who: string }
/** The offer for a showing at this hour, the widest one first. Null means the usual price. */
export function offerAt(day: number, hour: number): Offer | null {
  if (day === MONDAY) return { name: "M'Monday", who: 'Cả ngày thứ hai, cho mọi khách. Không áp dụng ngày lễ.' }
  if (hour < MORNING_ENDS || hour >= NIGHT_STARTS) return { name: "M'Ten", who: 'Trước 10 giờ sáng và từ 22 giờ, cho mọi khách.' }
  if (day === WEDNESDAY) return { name: "M'Member", who: 'Cả ngày thứ tư, cho thành viên CineMoon.' }
  return null
}

export const tiers = [
  { name: "M'Friend", condition: 'Có sau khi mua từ 2 vé', perks: ['Giảm 10% bắp nước', "Giá M'Member vào thứ tư", 'Một vé 2D trong tuần sinh nhật khi có từ 500 điểm'] },
  { name: "M'VIP", condition: 'Từ 10.000 điểm', perks: ['Giảm 15% bắp nước', "Giá M'Member vào thứ tư", 'Hai vé và một combo trong tuần sinh nhật', 'Thư mời các buổi ra mắt phim'] },
]
