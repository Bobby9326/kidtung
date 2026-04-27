import { useState, useRef } from 'react'
import { newItem } from '../../utils/billUtils'
import { extractAmountFromSlip } from '../../utils/qrUtils'
import { useToast } from '../../hooks/useToast'
import Toast from '../ui/Toast'
import '../../styles/steps.css'

/* ── Ghost = last item with no data filled ── */
const isGhostItem = (it) => !it.amount && !it.paidBy && !it.name.trim()

export default function Step2({ bill, setBill, onNext, onBack }) {
  // Always keep exactly one ghost at the end; never recreate existing IDs
  const [items, setItems] = useState(() => {
    if (bill.items.length > 0) {
      const copy = bill.items.map((it) => ({ ...it }))
      const last = copy[copy.length - 1]
      if (!isGhostItem(last)) copy.push(newItem())
      return copy
    }
    return [newItem()]
  })
  const [slipLoading, setSlipLoading] = useState(false)
  const fileRef = useRef(null)
  const { toast, showToast } = useToast()

  /* ── Item update: stable IDs, add ghost only when needed ── */
  const updateItem = (id, field, value) => {
    setItems((prev) => {
      const updated = prev.map((it) => (it.id === id ? { ...it, [field]: value } : it))
      // If the last item is no longer a ghost (user filled something), append a new ghost
      const last = updated[updated.length - 1]
      if (!isGhostItem(last)) return [...updated, newItem()]
      return updated
    })
  }

  const removeItem = (id) => {
    setItems((prev) => {
      const filtered = prev.filter((it) => it.id !== id)
      if (filtered.length === 0) return [newItem()]
      const last = filtered[filtered.length - 1]
      if (!isGhostItem(last)) return [...filtered, newItem()]
      return filtered
    })
  }

  /* ── Slip upload: each file → insert before ghost ── */
  const handleSlipFiles = async (files) => {
    if (!files || files.length === 0) return
    setSlipLoading(true)
    const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/'))
    const results = await Promise.all(fileArr.map(extractAmountFromSlip))

    const foundAmounts = results.filter((a) => a !== null)
    const notFound = results.length - foundAmounts.length

    if (foundAmounts.length > 0) {
      const newItems = foundAmounts.map((amount) => ({
        ...newItem(),
        amount: String(amount),
      }))
      setItems((prev) => {
        const ghost = prev[prev.length - 1]
        const base = isGhostItem(ghost) ? prev.slice(0, -1) : prev
        return [...base, ...newItems, newItem()]
      })
    }

    if (foundAmounts.length > 0 && notFound > 0) {
      showToast(`เพิ่ม ${foundAmounts.length} รายการแล้ว · อ่านไม่ได้ ${notFound} สลิป`, '⚠️', 3500)
    } else if (foundAmounts.length > 0) {
      showToast(`เพิ่ม ${foundAmounts.length} รายการจากสลิปแล้ว`, '🧾')
    } else if (notFound > 0) {
      showToast(`อ่านไม่ได้ ${notFound} สลิป – กรอกยอดเองได้เลย`, '⚠️', 3500)
    }
    setSlipLoading(false)
    fileRef.current.value = ''
  }

  /* ── Validate & next ── */
  const validItems = items.filter(
    (it) => it.amount && parseFloat(it.amount) > 0 && it.paidBy
  )

  const handleNext = () => {
    if (validItems.length === 0) return
    const cleaned = validItems.map((it) => ({
      ...it,
      name: it.name.trim() || '',
      amount: parseFloat(it.amount),
      assignments: it.assignments || {},
    }))
    setBill((prev) => ({ ...prev, items: cleaned }))
    onNext()
  }

  /* ── Render: use items directly, last item is always ghost ── */
  const allItems = items

  return (
    <div className="step-page anim-up">
      <Toast toast={toast} />

      <div className="step-header">
        <h2 className="step-title">เพิ่มรายการ</h2>
        <p className="step-sub">ระบุจำนวนเงินและคนที่ออกเงิน</p>
      </div>

      {/* Slip upload bar */}
      <label className="slip-bar">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => handleSlipFiles(e.target.files)}
        />
        <svg className="slip-bar-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M3 9h18M9 21V9"/>
        </svg>
        <div>
          <div className="slip-bar-text">
            {slipLoading ? 'กำลังอ่าน QR จากสลิป...' : 'อัปโหลดสลิปธนาคาร (เลือกได้หลายรูป)'}
          </div>
          <div className="slip-bar-sub">แต่ละสลิปจะถูกเพิ่มเป็นรายการใหม่พร้อมยอดเงินอัตโนมัติ</div>
        </div>
      </label>

      {/* Item list */}
      <div className="item-list">
        {allItems.map((item, idx) => {
          const isGhost = isGhostItem(item) && idx === allItems.length - 1
          return (
            <ItemCard
              key={item.id}
              item={item}
              idx={idx}
              isGhost={isGhost}
              members={bill.members}
              total={allItems.length}
              onChange={updateItem}
              onRemove={removeItem}
            />
          )
        })}
      </div>

      {/* Nav */}
      <div className="step-nav">
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft />
          ย้อนกลับ
        </button>
        <button
          className="btn btn-primary btn-lg"
          onClick={handleNext}
          disabled={validItems.length === 0}
        >
          ถัดไป – ระบุผู้จ่าย
          <ArrowRight />
        </button>
      </div>
    </div>
  )
}

/* ── Sub-component: single item card ── */
function ItemCard({ item, idx, isGhost, members, total, onChange, onRemove }) {
  return (
    <div className={`item-card anim-fade ${isGhost ? 'ghost-card' : ''}`}>
      <div className="item-card-top">
        <span className="item-label">
          {isGhost ? 'รายการถัดไป' : `รายการ ${idx + 1}`}
        </span>
        {!isGhost && (
          <button
            className="btn btn-icon btn-danger-ghost"
            onClick={() => onRemove(item.id)}
            aria-label="ลบรายการ"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="item-fields">
        <input
          className="input"
          type="text"
          placeholder="ชื่อรายการ (ไม่จำเป็น)"
          value={item.name}
          onChange={(e) => onChange(item.id, 'name', e.target.value)}
        />
        <div className="item-row-2">
          <div className="amount-wrap">
            <span className="amount-prefix">฿</span>
            <input
              className="input"
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={item.amount}
              onChange={(e) => onChange(item.id, 'amount', e.target.value)}
            />
          </div>
          <select
            className="input"
            value={item.paidBy}
            onChange={(e) => onChange(item.id, 'paidBy', e.target.value)}
          >
            <option value="">— คนออกเงิน —</option>
            {members.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

function ArrowLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  )
}
function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  )
}