/** CineMoon's own icons: solid shapes, cut with the same soft curves. */
const icon = (shape: React.ReactNode) => function Icon(props: React.ComponentProps<'svg'>) {
  return <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden {...props}>{shape}</svg>
}
export const IconPlay = icon(<path d="M4.5 4c0-1.9 2-3 3.6-2.1l13 8a2.5 2.5 0 0 1 0 4.2l-13 8C6.5 23 4.5 21.9 4.5 20c1.3-5.3 1.3-10.7 0-16Z" />)
export const IconTicket = icon(<path d="M4 4.5h16A2.5 2.5 0 0 1 22.5 7v2.2a2.9 2.9 0 0 0 0 5.6V17a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 17v-2.2a2.9 2.9 0 0 0 0-5.6V7A2.5 2.5 0 0 1 4 4.5Zm5.700 3.600v7.800l6.900-3.900Z" />)
export const IconSeat = icon(<path d="M7 2h10a3 3 0 0 1 3 3v5.2a3 3 0 0 0-2.5 3v.8h-11v-.8a3 3 0 0 0-2.5-3V5a3 3 0 0 1 3-3ZM3.5 11.5A1.8 1.8 0 0 1 5.2 13.3V16h13.6v-2.7a1.8 1.8 0 1 1 3.5 0V18a2.6 2.6 0 0 1-2.6 2.6h-.5V22h-2.7v-1.4h-9V22H4.8v-1.4h-.5A2.6 2.6 0 0 1 1.7 18v-4.7a1.8 1.8 0 0 1 1.8-1.8Z" />)
export const IconRoom = icon(<path d="M2.5 4.5c6.3 1.6 12.7 1.6 19 0v9c-6.3-1.6-12.7-1.6-19 0v-9ZM6 17.5h3v3H6v-3Zm4.5-.7h3v3h-3v-3Zm4.5.7h3v3h-3v-3Z" />)
export const IconPerson = icon(<><path d="M12 1.8a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" /><path d="M12 13.5c5 0 9 3 9.5 7.3.1.8-.6 1.4-1.4 1.4H17c-.4-3.3-2.4-5.4-5-5.4s-4.6 2.1-5 5.4H3.9c-.8 0-1.5-.6-1.4-1.4.5-4.3 4.5-7.3 9.5-7.3Z" /></>)
export const IconMenu = icon(<path d="M2.5 6.5c6.3-1.8 12.7-1.8 19 0v3c-6.3-1.8-12.7-1.8-19 0v-3Zm0 8c6.3 1.8 12.7 1.8 19 0v3c-6.3 1.8-12.7 1.8-19 0v-3Z" />)
export const IconClose = icon(<path d="M5.6 3.2 12 8.6l6.4-5.4 2.4 2.4L15.4 12l5.4 6.4-2.4 2.4L12 15.4l-6.4 5.4-2.4-2.4L8.6 12 3.2 5.6l2.4-2.4Z" />)
export const IconNext = icon(<path d="M12.5 3.5 22 12l-9.5 8.5c.9-2.2 1.3-4.3 1.5-6.5H2.5v-4H14c-.2-2.2-.6-4.3-1.5-6.5Z" />)
export const IconBack = icon(<path d="M11.5 3.5 2 12l9.5 8.5c-.9-2.2-1.3-4.3-1.5-6.5h11.5v-4H10c.2-2.2.6-4.3 1.5-6.5Z" />)
export const IconDown = icon(<path d="M3 7.5c3 1.3 6 1.8 9 1.8s6-.5 9-1.8L12 18 3 7.5Z" />)
export const IconUp = icon(<path d="M3 16.5c3-1.3 6-1.8 9-1.8s6 .5 9 1.8L12 6 3 16.5Z" />)
export const IconPlus = icon(<path d="M10 2.5c1.3.6 2.7.6 4 0V10h7.5c-.6 1.3-.6 2.7 0 4H14v7.5c-1.3-.6-2.7-.6-4 0V14H2.5c.6-1.3.6-2.7 0-4H10V2.5Z" />)
export const IconMinus = icon(<path d="M2.5 10h19c-.6 1.3-.6 2.7 0 4h-19c.6-1.3.6-2.7 0-4Z" />)
export const IconPause = icon(<path d="M5 3h5.5c-.8 6-.8 12 0 18H5c-.8-6-.8-12 0-18Zm8.5 0H19c.8 6 .8 12 0 18h-5.5c.8-6 .8-12 0-18Z" />)
const horn = 'M2 9h4l6.5-5.5v17L6 15H2c.6-2 .6-4 0-6Z'
export const IconSound = icon(<><path d={horn} /><path d="M15 7.5a6 6 0 0 1 0 9V14a4 4 0 0 0 0-4V7.5Zm0-4.5a9.5 9.5 0 0 1 0 18v-2.6a7 7 0 0 0 0-12.8V3Z" /></>)
export const IconQuiet = icon(<><path d={horn} /><path d="m16 8 2.5 2.2L21 8l1.5 1.5L20.3 12l2.2 2.5L21 16l-2.5-2.2L16 16l-1.5-1.5 2.2-2.5-2.2-2.5L16 8Z" /></>)
export const IconCheck = icon(<path d="M2.5 12.5 6 9l4 4.500C13 9.500 16.500 6 20 3.500l2 3C17.500 10.500 14 15.500 11 21 8.500 17.500 5.500 14.800 2.500 12.500Z" />)
