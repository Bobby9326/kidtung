/**
 * Format number as Thai currency string
 */
export const fmt = (n) =>
  Number(n).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

/**
 * Generate a short unique ID
 */
export const genId = () => Math.random().toString(36).slice(2, 9)

/**
 * Create a new empty item
 */
export const newItem = () => ({
  id: genId(),
  name: '',
  amount: '',
  paidBy: '',
  assignments: {},
})

/**
 * Compute how much each member owes for a given item.
 *
 * Rules:
 * - assignments = {} → equal split among ALL members
 * - member in assignments with null → equal share of remaining
 * - member in assignments with number → fixed amount
 * - member NOT in assignments → equal share of remaining (when others are fixed)
 *
 * Returns { memberName: amount } for all members
 */
export function computeAssignments(item, members) {
  const total = parseFloat(item.amount) || 0
  const { assignments } = item
  const result = {}

  const fixedEntries = Object.entries(assignments).filter(
    ([, v]) => v !== null && v !== '' && !isNaN(parseFloat(v))
  )
  const fixedTotal = fixedEntries.reduce((s, [, v]) => s + parseFloat(v), 0)
  const fixedNames = new Set(fixedEntries.map(([k]) => k))

  // Selected members with null (equal share of remaining)
  const nullSelected = Object.entries(assignments)
    .filter(([, v]) => v === null)
    .map(([k]) => k)

  // ถ้ายังไม่มีใครเลือกเลย → หารทุกคนเท่ากัน
  const noOneSelected = Object.keys(assignments).length === 0
  const equalSharePool = noOneSelected
    ? members.filter((m) => !fixedNames.has(m))
    : nullSelected
  const remaining = Math.max(0, total - fixedTotal) // clamp at 0

  // Assign fixed amounts
  for (const [name, val] of fixedEntries) {
    result[name] = Math.round(parseFloat(val) * 100) / 100
  }

  // Assign equal shares
  if (equalSharePool.length > 0) {
    const rawShare = remaining / equalSharePool.length
    const share = Math.floor(rawShare * 100) / 100
    let poolTotal = 0
    for (let i = 0; i < equalSharePool.length; i++) {
      const m = equalSharePool[i]
      if (i === equalSharePool.length - 1) {
        // Last person absorbs rounding remainder
        result[m] = Math.round((remaining - poolTotal) * 100) / 100
      } else {
        result[m] = share
        poolTotal += share
      }
    }
  }

  // Members with no result get 0
  for (const m of members) {
    if (!(m in result)) result[m] = 0
  }

  return result
}

/**
 * Validate item assignments.
 * Returns { type: 'over'|'under', diff: number } or null if OK.
 *
 * Only errors when fixed amounts already exceed the total
 * (remaining would go negative).
 */
export function validateItem(item, members) {
  const total = parseFloat(item.amount) || 0
  const { assignments } = item

  const fixedEntries = Object.entries(assignments).filter(
    ([, v]) => v !== null && v !== '' && !isNaN(parseFloat(v))
  )
  const fixedTotal = fixedEntries.reduce((s, [, v]) => s + parseFloat(v), 0)

  if (fixedTotal > total + 0.005) {
    return { type: 'over', diff: Math.round((fixedTotal - total) * 100) / 100 }
  }

  // ถ้าทุกคนที่เลือกมี fixed amount หมด (ไม่มี null) ต้องเช็คว่าครบหรือเปล่า
  const hasNullAssignment = Object.values(assignments).some((v) => v === null)
  const allFixed = !hasNullAssignment && Object.keys(assignments).length > 0

  if (allFixed && fixedTotal < total - 0.005) {
    return { type: 'under', diff: Math.round((total - fixedTotal) * 100) / 100 }
  }

  return null
}

/**
 * Build receipt summaries grouped by payer.
 *
 * Returns array of:
 *   { payer: string, debtors: [{ member, amount }], total: number }
 */
export function buildReceipts(bill) {
  const { members, items } = bill

  // Accumulate debts: payer → { debtor → totalAmount }
  const debtMap = {}

  for (const item of items) {
    if (!item.paidBy || !item.amount) continue
    const computed = computeAssignments(item, members)
    const payer = item.paidBy

    if (!debtMap[payer]) debtMap[payer] = {}

    for (const [member, amount] of Object.entries(computed)) {
      if (member === payer) continue // payer doesn't owe themselves
      if (amount <= 0.005) continue
      debtMap[payer][member] = (debtMap[payer][member] || 0) + amount
    }
  }

  return Object.entries(debtMap)
    .map(([payer, debtors]) => {
      const rows = Object.entries(debtors)
        .map(([member, amount]) => ({
          member,
          amount: Math.round(amount * 100) / 100,
        }))
        .filter((d) => d.amount > 0.005)
        .sort((a, b) => b.amount - a.amount)

      const total = Math.round(rows.reduce((s, d) => s + d.amount, 0) * 100) / 100

      return { payer, debtors: rows, total }
    })
    .filter((r) => r.debtors.length > 0)
}