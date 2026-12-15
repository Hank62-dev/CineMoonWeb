'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { useState } from 'react'
import { ApiError } from '@/shared/api/problem'
import { Toaster } from '@/shared/ui/sonner'

const isRefusal = (error: unknown) => error instanceof ApiError && error.status < 500

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: (count, error) => !isRefusal(error) && count < 2 } } }))
  return (
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      <Toaster />
    </QueryClientProvider>
  )
}
