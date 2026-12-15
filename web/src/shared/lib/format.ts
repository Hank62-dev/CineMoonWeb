const TIME_ZONE = 'Asia/Ho_Chi_Minh'
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
const clock = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE })
const day = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE })
const weekday = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: TIME_ZONE })
const dayMonth = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', timeZone: TIME_ZONE })
const fullDate = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TIME_ZONE })

export const formatMoney = (dong: number) => money.format(dong)
export const formatClock = (iso: string) => clock.format(new Date(iso))
export const formatDate = (iso: string) => fullDate.format(new Date(iso))
/** The calendar day in Vietnam, as YYYY-MM-DD. */
export const dayKey = (iso: string) => day.format(new Date(iso))
export const formatDay = (iso: string) => ({ weekday: weekday.format(new Date(iso)), date: dayMonth.format(new Date(iso)) })
export const formatRuntime = (minutes: number) => (minutes < 60 ? `${minutes} phút` : `${Math.floor(minutes / 60)} giờ ${minutes % 60 || ''}`.trim() + (minutes % 60 ? ' phút' : ''))
/** The time of day in Vietnam as hours, so 20:30 is 20.5. */
export const hourOf = (iso: string) => { const [hours, minutes] = formatClock(iso).split(':'); return Number(hours) + Number(minutes) / 60 }
