import { queryOptions } from '@tanstack/react-query'
import { request } from '@/shared/api/client'
import { accountSchema } from '../model/account'

export const accountQuery = queryOptions({ queryKey: ['account'], queryFn: async () => (await request('GET', '/account', accountSchema)).member })
