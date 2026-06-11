// const num = 8

// const toNumber = (value: unknown): number | null => {
// 	if (typeof value === 'number') return Number.isFinite(value) ? value : null
// 	if (typeof value !== 'string') return null

// 	const normalized = value
// 		.replace(/\s/g, '')
// 		.replace(/[^\d,.-]/g, '')
// 		.replace(',', '.')

// 	const parsed = Number(normalized)
// 	return Number.isFinite(parsed) ? parsed : null
// }

// const toInteger = (value: unknown): number | null => {
// 	const parsed = toNumber(value)
// 	return parsed === null ? null : Math.round(parsed)
// }
// console.log(toNumber(num))
// console.log(toInteger(num))

// // <section id='center'></section>
// // <section id='spacer'></section>
