import { calendarDay, dateText } from 'rili-mongol'

// Omit the argument for today in Beijing. Pass YYYY-MM-DD for a fixed date.
const { solar, lunar } = calendarDay(process.argv[2])
console.log(solar.text)
console.log(dateText(lunar, { fields: ['month', 'day'] }))
