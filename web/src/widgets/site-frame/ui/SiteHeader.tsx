'use client'

import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { useMotionValueEvent, useScroll } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { accountQuery } from '@/entities/account'
import { navigation } from '@/shared/config/navigation'
import { Button } from '@/shared/ui/button'
import { IconMenu, IconPerson } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/shared/ui/sheet'

const HIDE_AFTER = 160

/** Floats over the page, leaves while reading down and comes back on the way up. */
export function SiteHeader() {
  const pathname = usePathname()
  const { data: member } = useQuery(accountQuery)
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => { const before = scrollY.getPrevious() ?? 0; if (Math.abs(y - before) > 2) setHidden(y > HIDE_AFTER && y > before) })
  const current = (href: string) => (pathname.startsWith(href) ? 'page' : undefined)
  const account = <><IconPerson />{member ? <span className="max-w-32 truncate">{member.name}</span> : 'Đăng nhập'}</>

  return (
    <header className={cn('pointer-events-none sticky top-0 z-40 -mb-22 w-full transition-transform duration-700 ease-out focus-within:translate-y-0', hidden && '-translate-y-full')}>
      <div className="shell flex h-22 items-center justify-between gap-6 *:pointer-events-auto">
        <Link href="/" aria-label="CineMoon, trang chủ" className="rounded-full transition-transform duration-500 ease-out hover:scale-105 hover:-rotate-6"><Image src="/logo.webp" alt="" width={356} height={168} priority className="site-logo h-13 w-auto" /></Link>
        <nav aria-label="Chính" className="hidden gap-1 glass rounded-full p-1.5 md:flex">
          {navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)} className="flood flex h-11 items-center rounded-full px-6 font-semibold aria-[current=page]:bg-ink aria-[current=page]:text-white">{label}</Link>)}
        </nav>
        <Button asChild className="hidden md:inline-flex"><Link href="/tai-khoan">{account}</Link></Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><Button size="icon" aria-label="Mở menu" className="size-13 md:hidden"><IconMenu className="size-6" /></Button></SheetTrigger>
          <SheetContent className="menu-drop w-full! max-w-none! justify-between border-0 bg-sun p-7 text-ink [&>button]:top-6 [&>button]:right-6 [&>button]:opacity-100 [&>button_svg]:size-8">
            <SheetTitle className="pt-1 text-lg text-inherit">CineMoon</SheetTitle><SheetDescription className="sr-only">Các trang của CineMoon</SheetDescription>
            <nav aria-label="Di động" className="grid gap-3">
              {[{ href: '/', label: 'Trang chủ' }, ...navigation].map(({ href, label }) => <Link key={href} href={href} onClick={() => setOpen(false)} className="poster text-[clamp(2.75rem,14vw,5rem)]">{label}</Link>)}
            </nav>
            <Button asChild size="lg" className="bg-ink text-white"><Link href="/tai-khoan" onClick={() => setOpen(false)}>{account}</Link></Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
