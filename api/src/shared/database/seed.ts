import type { Database } from './database.js'
import { auditoriums, cinemas, products } from './schema.js'

const CINEMAS = [
  ['thu-duc', 'CineMoon Thủ Đức', 'TP.HCM'], ['quoc-thanh', 'CineMoon Quốc Thanh', 'TP.HCM'], ['quan-6', 'CineMoon Q.6', 'TP.HCM'], ['ba-trung', 'CineMoon Bà Trưng', 'TP.HCM'],
  ['hue', 'CineMoon Huế', 'Huế'], ['da-nang', 'CineMoon Đà Nẵng', 'Đà Nẵng'],
  ['mat-trang', 'CineMoon Mặt Trăng', 'Mặt Trăng'], ['sao-hoa', 'CineMoon Sao Hỏa', 'Sao Hỏa'], ['mat-troi', 'CineMoon Mặt Trời', 'Mặt Trời'], ['sao-kim', 'CineMoon Sao Kim', 'Sao Kim'],
] as const
const SCREENS = [{ rows: 8, seatsPerRow: 12 }, { rows: 10, seatsPerRow: 14 }, { rows: 7, seatsPerRow: 10 }]

const PRODUCTS: (typeof products.$inferInsert)[] = [
  { id: 'combo-gau', kind: 'combo', name: 'Combo Gấu', description: '1 Coke 32oz, 1 bắp 2 ngăn 64oz phô mai và caramel', price: 119_000, popcorn: 1, cups: 1, color: '#7c4dff', position: 1 },
  { id: 'combo-co-gau', kind: 'combo', name: 'Combo Có Gấu', description: '2 Coke 32oz, 1 bắp 2 ngăn 64oz phô mai và caramel', price: 129_000, popcorn: 1, cups: 2, color: '#7c4dff', position: 2 },
  { id: 'combo-nha-gau', kind: 'combo', name: 'Combo Nhà Gấu', description: '4 Coke 22oz, 2 bắp 2 ngăn 64oz phô mai và caramel', price: 259_000, popcorn: 2, cups: 4, color: '#7c4dff', position: 3 },
  { id: 'coca-cola', kind: 'drink', name: 'Coca-Cola', description: null, price: 40_000, popcorn: 0, cups: 1, color: '#d8232f', position: 4 },
  { id: 'coke-zero', kind: 'drink', name: 'Coke Zero', description: null, price: 40_000, popcorn: 0, cups: 1, color: '#2b2b33', position: 5 },
  { id: 'fanta', kind: 'drink', name: 'Fanta', description: null, price: 40_000, popcorn: 0, cups: 1, color: '#f08a1d', position: 6 },
  { id: 'sprite', kind: 'drink', name: 'Sprite', description: null, price: 40_000, popcorn: 0, cups: 1, color: '#1e9e56', position: 7 },
]

/** Adds the chain's own data. Rows that exist are left as they are. */
export async function seed(db: Database): Promise<void> {
  await db.insert(cinemas).values(CINEMAS.map(([id, name, city], position) => ({ id, name, city, position }))).onConflictDoNothing()
  await db.insert(auditoriums).values(CINEMAS.flatMap(([cinemaId]) => SCREENS.map((size, i) => ({ id: `${cinemaId}-${i + 1}`, cinemaId, name: `Phòng ${i + 1}`, ...size })))).onConflictDoNothing()
  await db.insert(products).values(PRODUCTS).onConflictDoNothing()
}
