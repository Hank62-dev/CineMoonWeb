import { Controller, Delete, Get, HttpCode, Inject, Post, Put, UseGuards } from '@nestjs/common'
import { z } from 'zod'
import { ValidBody, ValidParam } from '../../../shared/http/validated.js'
import { tierOf, type Member } from '../../identity/domain/member.js'
import { CurrentMember, ReadSession, SignedIn } from '../../identity/presentation/session.js'
import { Booking, type Order } from '../application/booking.js'

const MAX_SEATS = 8
const uuid = z.uuid()
const snacks = z.array(z.object({ productId: z.string().max(40), quantity: z.number().int().min(0).max(20) })).max(30)
const newOrder = z.union([
  z.object({ showtimeId: uuid, seats: z.array(z.string().max(3)).min(1).max(MAX_SEATS) }).strict(),
  z.object({ cinemaId: z.string().max(40), products: snacks.min(1) }).strict(),
])
const toResponse = ({ userId: _userId, ...order }: Order) => (void _userId, order)

@Controller()
export class BookingController {
  constructor(@Inject(Booking) private readonly booking: Booking) {}

  @Get('products')
  products() {
    return this.booking.menu()
  }
  @Get('showtimes/:id/seats')
  @UseGuards(ReadSession)
  seats(@ValidParam('id', uuid) id: string, @CurrentMember() member: Member | null) {
    return this.booking.seatMap(id, member ? tierOf(member) : 'guest')
  }

  @Get('orders')
  @UseGuards(SignedIn)
  async history(@CurrentMember() member: Member) {
    return (await this.booking.history(member)).map(toResponse)
  }
  @Post('orders')
  @UseGuards(SignedIn)
  async open(@CurrentMember() member: Member, @ValidBody(newOrder) body: z.infer<typeof newOrder>) {
    return toResponse('showtimeId' in body ? await this.booking.holdSeats(member, body.showtimeId, body.seats) : await this.booking.orderSnacks(member, body.cinemaId, body.products))
  }
  @Get('orders/:id')
  @UseGuards(SignedIn)
  async find(@CurrentMember() member: Member, @ValidParam('id', uuid) id: string) {
    return toResponse(await this.booking.get(member, id))
  }
  @Put('orders/:id/products')
  @UseGuards(SignedIn)
  async setSnacks(@CurrentMember() member: Member, @ValidParam('id', uuid) id: string, @ValidBody(snacks) body: z.infer<typeof snacks>) {
    return toResponse(await this.booking.setSnacks(member, id, body))
  }
  @Post('orders/:id/payment')
  @HttpCode(200)
  @UseGuards(SignedIn)
  async pay(@CurrentMember() member: Member, @ValidParam('id', uuid) id: string) {
    return toResponse(await this.booking.pay(member, id))
  }
  @Delete('orders/:id')
  @HttpCode(204)
  @UseGuards(SignedIn)
  async cancel(@CurrentMember() member: Member, @ValidParam('id', uuid) id: string) {
    await this.booking.cancel(member, id)
  }
}
