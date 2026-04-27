import { useState } from 'react'
import { fmt, computeAssignments, validateItem } from '../../utils/billUtils'
import '../../styles/steps.css'

export default function Step3({ bill, setBill, onNext, onBack }) {
  const [items, setItems] = useState(
    bill.items.map((it) => ({ ...it, assignments: it.assignments || {} }))
  )
  const [openId, setOpenId] = useState(null)

  /* ── Assignment helpers ── */
  const toggleMember = (itemId, member, checked) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it
        const a = { ...it.assignments }
        if (!checked) {
          delete a[member]
        } else {
          a[member] = null // null = equal share
        }
        return { ...it, assignments: a }
      })
    )
  }

  const setFixedAmount = (itemId, member, value) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it
        return {
          ...it,
          assignments: {
            ...it.assignments,
            [member]: value === '' ? null : value,
          },
        }
      })
    )
  }

  const selectAll = (itemId) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it
        const allSelected = bill.members.every((m) => m in it.assignments)
        if (allSelected) {
          return { ...it, assignments: {} }
        }
        const a = {}
        bill.members.forEach((m) => { a[m] = null })
        return { ...it, assignments: a }
      })
    )
  }

  /* ── Submit ── */
  const handleNext = () => {
    setBill((prev) => ({ ...prev, items }))
    onNext()
  }

  return (
    <div className="step-page anim-up">
      <div className="step-header">
        <h2 className="step-title">ระบุผู้จ่าย</h2>
        <p className="step-sub">กดรายการเพื่อเลือกว่าใครต้องจ่าย</p>
      </div>

      <div className="assign-list">
        {items.map((item, idx) => {
          const isOpen = openId === item.id
          const assigned = Object.keys(item.assignments)
          const allSelected = bill.members.every((m) => assigned.includes(m))
          const computed = computeAssignments(item, bill.members)
          const error = validateItem(item, bill.members)

          /* Status bar text */
          let statusClass = 'status-default'
          let statusText = ''

          if (error) {
            statusClass = 'status-error'
            statusText = error.type === 'over'
              ? `⚠️ เกิน ${fmt(error.diff)} บาท`
              : `⚠️ ขาด ${fmt(error.diff)} บาท`
          } else if (assigned.length === 0) {
            const share = parseFloat(item.amount) / bill.members.length
            statusText = `หารเท่ากัน ${bill.members.length} คน = ฿${fmt(share)}/คน`
          } else {
            statusClass = 'status-ok'
            statusText = '✓ ยอดครบ'
          }

          return (
            <div key={item.id} className={`assign-card ${isOpen ? 'expanded' : ''}`}>
              {/* Collapsed head (always visible) */}
              <div
                className="assign-card-head"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                role="button"
                aria-expanded={isOpen}
              >
                <div className="assign-head-left">
                  <div className="assign-item-name">
                    {item.name || `รายการ ${idx + 1}`}
                  </div>
                  <div className="assign-item-payer">ออกโดย: {item.paidBy}</div>
                </div>
                <div className="assign-head-right">
                  <span className="assign-amount-chip">฿{fmt(item.amount)}</span>
                  <svg
                    className={`assign-chevron ${isOpen ? 'open' : ''}`}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
              </div>

              {/* Expanded dropdown */}
              {isOpen && (
                <div className="assign-body anim-down">
                  <div className="assign-toolbar">
                    <span className="assign-toolbar-label">สมาชิก</span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => selectAll(item.id)}
                    >
                      {allSelected ? 'ยกเลิกทั้งหมด' : 'เลือกทั้งหมด'}
                    </button>
                  </div>

                  <div className="assign-member-list">
                    {bill.members.map((member) => {
                      const isChecked = member in item.assignments
                      const fixedVal = item.assignments[member]
                      const displayAmt = computed[member]

                      return (
                        <div key={member} className="assign-member-row">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => toggleMember(item.id, member, e.target.checked)}
                            id={`${item.id}-${member}`}
                          />
                          <label
                            htmlFor={`${item.id}-${member}`}
                            className="assign-member-name"
                            style={{ cursor: 'pointer' }}
                          >
                            {member}
                          </label>

                          {isChecked ? (
                            <div className="assign-member-amt">
                              <div className="amount-wrap">
                                <span className="amount-prefix" style={{ fontSize: 13 }}>฿</span>
                                <input
                                  className="input"
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder={displayAmt > 0 ? fmt(displayAmt) : '0.00'}
                                  value={fixedVal === null ? '' : fixedVal}
                                  onChange={(e) =>
                                    setFixedAmount(item.id, member, e.target.value)
                                  }
                                />
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                              —
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Status */}
                  <div className={`assign-status-bar ${statusClass}`}>
                    {statusText}
                  </div>
                </div>
              )}

              {/* Always-visible compact status when collapsed */}
              {!isOpen && (
                <div className={`assign-status-bar ${statusClass}`} style={{ borderTop: '1px solid var(--border)' }}>
                  {statusText}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Nav */}
      <div className="step-nav">
        <button className="btn btn-secondary" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          ย้อนกลับ
        </button>
        <button className="btn btn-primary btn-lg" onClick={handleNext}>
          ดูสรุปบิล
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}