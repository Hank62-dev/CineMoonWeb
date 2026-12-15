import { z } from 'zod'

const email = z.email('Nhập email đúng dạng, ví dụ ban@gmail.com')
export const signInSchema = z.object({ email, password: z.string().min(1, 'Nhập mật khẩu') })
export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Nhập tên của bạn').max(80, 'Tên dài quá 80 ký tự'),
  email,
  password: z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự').max(200, 'Mật khẩu dài quá 200 ký tự'),
})
export type SignIn = z.infer<typeof signInSchema>
export type Register = z.infer<typeof registerSchema>
