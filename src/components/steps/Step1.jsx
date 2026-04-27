import { useState, useRef } from 'react'
import { genId } from '../../utils/billUtils'
import '../../styles/steps.css'

export default function Step1({ bill, setBill, onNext }) {
  const [billName, setBillName] = useState(bill.billName)
  const [members, setMembers] = useState(
    bill.members.length > 0
      ? bill.members.map((n) => ({ id: genId(), name: n }))
      : []
  )
  const ghostRef = useRef(null)

  /* ── Helpers ── */
  const commitGhost = (value) => {
    const trimmed = value.trim()
    if (!trimmed) return
    setMembers((prev) => [...prev, { id: genId(), name: trimmed }])
    if (ghostRef.current) {
      ghostRef.current.value = ''
      ghostRef.current.focus()
    }
  }

  const updateMember = (id, name) =>
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, name } : m)))

  const removeMember = (id) =>
    setMembers((prev) => prev.filter((m) => m.id !== id))

  const validMembers = members.filter((m) => m.name.trim())

  /* ── Submit ── */
  const handleNext = () => {
    if (validMembers.length < 2) return
    setBill((prev) => ({
      ...prev,
      billName: billName.trim(),
      members: validMembers.map((m) => m.name.trim()),
    }))
    onNext()
  }

  return (
    <div className="step-page anim-up">
      {/* Header */}
      <div className="step-header">
        <h2 className="step-title">ตั้งค่าบิล</h2>
        <p className="step-sub">ระบุชื่อบิลและเพิ่มสมาชิกที่ร่วมหาร</p>
      </div>

      {/* Bill name */}
      <div className="card section-card">
        <label className="label">
          ชื่อบิล <span className="optional">(ไม่จำเป็น)</span>
        </label>
        <input
          className="input"
          type="text"
          placeholder="เช่น ปาร์ตี้วันเกิด, เที่ยวทะเล..."
          value={billName}
          onChange={(e) => setBillName(e.target.value)}
          maxLength={60}
        />
      </div>

      {/* Members */}
      <div className="card section-card">
        <div className="section-head">
          <label className="label" style={{ marginBottom: 0 }}>สมาชิก</label>
          {validMembers.length >= 2 && (
            <span className="chip chip-accent">{validMembers.length} คน</span>
          )}
        </div>

        <div className="member-list">
          {/* Existing members */}
          {members.map((m, idx) => (
            <div key={m.id} className="member-row anim-fade">
              <span className="member-idx">{idx + 1}</span>
              <input
                className="input"
                type="text"
                placeholder={`ชื่อสมาชิก ${idx + 1}`}
                value={m.name}
                onChange={(e) => updateMember(m.id, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && m.name.trim()) ghostRef.current?.focus()
                }}
              />
              <button
                className="btn btn-icon btn-danger-ghost"
                onClick={() => removeMember(m.id)}
                aria-label="ลบสมาชิก"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}

          {/* Ghost input */}
          <div className="member-row member-ghost">
            <span className="member-idx">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.2" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <input
              ref={ghostRef}
              className="input"
              type="text"
              placeholder={members.length === 0 ? 'พิมพ์ชื่อสมาชิกคนแรก...' : 'เพิ่มสมาชิกอีกคน...'}
              onBlur={(e) => commitGhost(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitGhost(e.currentTarget.value)
              }}
            />
          </div>
        </div>

        {validMembers.length < 2 && (
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 12, fontStyle: 'italic' }}>
            ต้องมีสมาชิกอย่างน้อย 2 คน
          </p>
        )}
      </div>

      {/* Preview chips */}
      {validMembers.length >= 2 && (
        <div className="member-preview anim-fade">
          {validMembers.map((m) => (
            <span key={m.id} className="chip chip-muted">{m.name}</span>
          ))}
        </div>
      )}

      {/* Nav */}
      <div className="step-nav step-nav-end">
        <button
          className="btn btn-primary btn-lg"
          onClick={handleNext}
          disabled={validMembers.length < 2}
        >
          ถัดไป – เพิ่มรายการ
          <ArrowRight />
        </button>
      </div>
    </div>
  )
}

function ArrowRight() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  )
}
