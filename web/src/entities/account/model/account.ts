import { z } from 'zod'

export const memberSchema = z.object({ name: z.string(), email: z.string(), points: z.number(), ticketsBought: z.number(), tier: z.enum(['guest', 'friend', 'vip']) })
export type Member = z.infer<typeof memberSchema>
export const accountSchema = z.object({ member: memberSchema.nullable() })
export const TIER_NAMES: Record<Member['tier'], string> = { guest: 'Khách', friend: "M'Friend", vip: "M'VIP" }
