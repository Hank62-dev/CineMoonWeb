export const rowLetter = (row: number) => String.fromCharCode(65 + row)
/** Row letter then number, such as "E7". */
export const seatId = (row: number, column: number) => `${rowLetter(row)}${column + 1}`
