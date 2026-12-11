const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const pad = (n: number) => String(n).padStart(2, '0')

/** Local date -> "YYYY-MM-DD". Dates are stored as plain strings so time zones never shift them. */
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = () => toKey(new Date())

export const addDays = (d: Date, n: number): Date => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  x.setDate(x.getDate() + n)
  return x
}

/** Weeks start on Monday. */
export const startOfWeek = (d: Date): Date => addDays(d, -((d.getDay() + 6) % 7))

export const weekKeys = (d: Date): string[] => {
  const start = startOfWeek(d)
  return Array.from({ length: 7 }, (_, i) => toKey(addDays(start, i)))
}

/** Rows of 7 cells (Mon-Sun); null cells pad the first and last week. */
export const monthMatrix = (year: number, month: number): (string | null)[][] => {
  const first = new Date(year, month, 1)
  const lead = (first.getDay() + 6) % 7
  const total = new Date(year, month + 1, 0).getDate()
  const cells: (string | null)[] = Array(lead).fill(null)
  for (let day = 1; day <= total; day++) cells.push(toKey(new Date(year, month, day)))
  while (cells.length % 7 !== 0) cells.push(null)
  const rows: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))
  return rows
}

export const monthName = (m: number) => MONTHS[m]
export const formatMonthYear = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
export const formatLong = (key: string) => {
  const d = fromKey(key)
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`
}
export const formatShort = (key: string) => {
  const d = fromKey(key)
  return `${DAYS[d.getDay()].slice(0, 3)}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`
}
export const formatMonthKey = (key: string) => {
  const d = fromKey(key)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "14:30" -> "2:30 PM" */
export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${suffix}`
}

export const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export const dayOfYear = (d = new Date()) =>
  Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000)
