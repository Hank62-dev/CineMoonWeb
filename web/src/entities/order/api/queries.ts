import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { request } from '@/shared/api/client'
import { orderSchema, productSchema } from '../model/order'

export const productsQuery = queryOptions({ queryKey: ['products'], queryFn: () => request('GET', '/products', z.array(productSchema)), staleTime: Infinity })
export const orderQuery = (id: string) => queryOptions({ queryKey: ['orders', id], queryFn: () => request('GET', `/orders/${id}`, orderSchema) })
export const ordersQuery = queryOptions({ queryKey: ['orders'], queryFn: () => request('GET', '/orders', z.array(orderSchema)) })
