'use client'

import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Menu, UserRound } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { accountQuery } from '@/entities/account'
import { navigation } from '@/shared/config/navigation'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/ui/sheet'

export function SiteHeader() {
  const pathname = usePathname()
  const { data: member } = useQuery(accountQuery)
  const [open, setOpen] = useState(false)
  const current = (href: string) => (pathname.startsWith(href) ? 'page' : undefined)
  const account = <><UserRound aria-hidden />{member ? <span className="max-w-32 truncate">{member.name}</span> : 'Đăng nhập'}</>

  return (
    <header className={cn('top-0 z-40 w-full', pathname === '/' ? 'absolute' : 'sticky bg-background/90 backdrop-blur-md')}>
      <div className="shell flex h-18 items-center gap-8">
        <Link href="/" aria-label="CineMoon, trang chủ"><Image src="/logo.webp" alt="" width={356} height={168} priority className="h-11 w-auto" /></Link>
        <nav aria-label="Chính" className="hidden gap-7 md:flex">
          {navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)} className="rounded-sm py-2 font-medium hover:text-moon aria-[current=page]:text-moon">{label}</Link>)}
        </nav>
        <Button asChild variant="ghost" className="ml-auto hidden md:inline-flex"><Link href="/tai-khoan">{account}</Link></Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Mở menu" className="ml-auto md:hidden"><Menu className="size-6" /></Button></SheetTrigger>
          <SheetContent className="bg-velvet">
            <SheetHeader><SheetTitle className="font-display">Menu</SheetTitle><SheetDescription className="sr-only">Các trang của CineMoon</SheetDescription></SheetHeader>
            <nav aria-label="Di động" className="grid gap-1 px-4">
              {navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpen(false)} className="rounded-md py-3 text-lg font-medium aria-[current=page]:text-moon">{label}</Link>)}
              <Button asChild size="lg" className="mt-4"><Link href="/tai-khoan" onClick={() => setOpen(false)}>{account}</Link></Button>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
