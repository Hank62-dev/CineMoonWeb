import { formatMoney } from '@/shared/lib/format'
import { FillingMoon } from '@/shared/ui/filling-moon'
import { offers, tiers } from '../model/offers'

export function OfferList() {
  return (
    <ul className="divide-y border-y">
      {offers.map((o) => (
        <li key={o.name} className="grid gap-x-8 gap-y-2 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,5fr)_auto] md:items-center">
          <h3 className="font-display text-2xl font-bold sm:text-3xl">{o.name}</h3>
          <div><p className="font-medium">{o.when}</p><p className="text-muted-foreground">{o.who}.{o.note ? ` ${o.note}` : ''}</p></div>
          <p className="text-moon tabular-nums md:text-right"><span className="text-2xl font-semibold">{formatMoney(o.price2D)}</span> vé 2D{o.price3D && <><br />{formatMoney(o.price3D)} vé 3D</>}</p>
        </li>
      ))}
    </ul>
  )
}

export function TierCards() {
  return (
    <div className="grid gap-5 md:grid-cols-[2fr_3fr]">
      {tiers.map((tier) => (
        <section key={tier.name} className="relative overflow-hidden rounded-xl bg-plum p-7 sm:p-9">
          <FillingMoon fill={tier.fill} className="absolute -top-14 -right-14 size-52" />
          <h3 className="font-display text-3xl font-bold">{tier.name}</h3>
          <p className="mt-2 max-w-[18ch] text-foreground/85">{tier.condition}</p>
          <ul className="mt-14 grid gap-2">{tier.perks.map((perk) => <li key={perk}>{perk}</li>)}</ul>
        </section>
      ))}
    </div>
  )
}
