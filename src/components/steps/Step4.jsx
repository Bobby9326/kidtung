import { useRef } from 'react'
import html2canvas from 'html2canvas'
import { fmt, buildReceipts } from '../../utils/billUtils'
import { useToast } from '../../hooks/useToast'
import Toast from '../ui/Toast'
import '../../styles/steps.css'

export default function Step4({ bill, onBack, onReset }) {
  const receipts = buildReceipts(bill)
  const totalAmount = bill.items.reduce((s, it) => s + parseFloat(it.amount || 0), 0)
  const { toast, showToast } = useToast()

  return (
    <div className="step-page anim-up">
      <Toast toast={toast} />

      <div className="step-header">
        <h2 className="step-title">สรุปบิล</h2>
        <p className="step-sub">
          {bill.billName ? `"${bill.billName}" · ` : ''}
          {bill.items.length} รายการ · รวม ฿{fmt(totalAmount)}
        </p>
      </div>

      {/* Summary banner */}
      <div className="summary-banner">
        <div>
          <div className="summary-banner-label">สมาชิก {bill.members.length} คน</div>
          <div className="summary-banner-members">
            {bill.members.map((m) => (
              <span key={m} className="summary-member-tag">{m}</span>
            ))}
          </div>
        </div>
        <div>
          <div className="summary-total-label">ยอดรวม</div>
          <div className="summary-total-amount">฿{fmt(totalAmount)}</div>
        </div>
      </div>

      {receipts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          ไม่มียอดที่ต้องชำระ
        </div>
      ) : (
        <div className="receipt-list">
          {receipts.map((receipt, i) => (
            <ReceiptCard
              key={receipt.payer}
              receipt={receipt}
              billName={bill.billName}
              idx={i}
              onToast={showToast}
            />
          ))}
        </div>
      )}

      {/* Nav */}
      <div className="step-nav">
        <button className="btn btn-secondary" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          แก้ไข
        </button>
        <button className="btn btn-primary" onClick={onReset}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          สร้างบิลใหม่
        </button>
      </div>
    </div>
  )
}

/* ── Single receipt card ── */
function ReceiptCard({ receipt, billName, idx, onToast }) {
  const cardRef = useRef(null)

  const toCanvas = async () => {
    const el = cardRef.current
    if (!el) return null
    return html2canvas(el, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false,
    })
  }

  const download = async () => {
    const canvas = await toCanvas()
    if (!canvas) return
    const a = document.createElement('a')
    a.download = `kidtung-${receipt.payer}-${Date.now()}.png`
    a.href = canvas.toDataURL('image/png')
    a.click()
    onToast('ดาวน์โหลดสำเร็จ', '⬇️')
  }

  const copyImage = async () => {
    const canvas = await toCanvas()
    if (!canvas) return
    canvas.toBlob(async (blob) => {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        onToast('คัดลอกรูปแล้ว – วางลง LINE ได้เลย', '📋')
      } catch {
        onToast('เบราว์เซอร์ไม่รองรับ – ใช้ปุ่มดาวน์โหลดแทน', '⚠️', 3500)
      }
    })
  }

  return (
    <div
      className="receipt-wrap anim-up"
      style={{ animationDelay: `${idx * 0.08}s` }}
    >
      {/* Card snapshot-able area */}
      <div ref={cardRef} className="receipt-card">
        {/* Header */}
        <div className="receipt-header">
          <div>
            <div className="receipt-logo-name">คิดตัง ฿</div>
            <div className="receipt-logo-sub">KidTung · Bill Splitter</div>
          </div>
          <div>
            <div className="receipt-for-label">เรียกเก็บให้</div>
            <div className="receipt-for-name">{receipt.payer}</div>
          </div>
        </div>

        {/* Body */}
        <div className="receipt-body">
          {billName && (
            <>
              <div className="receipt-bill-label">ชื่อบิล</div>
              <div className="receipt-bill-name">{billName}</div>
            </>
          )}

          <table className="receipt-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>สมาชิก</th>
                <th>จำนวน</th>
              </tr>
            </thead>
            <tbody>
              {receipt.debtors.map(({ member, amount }) => (
                <tr key={member}>
                  <td>{member}</td>
                  <td>฿{fmt(amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer total */}
        <div className="receipt-footer">
          <span className="receipt-footer-label">ยอดรวมที่รับได้</span>
          <span className="receipt-footer-amount">฿{fmt(receipt.total)}</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="receipt-actions">
        <button className="btn btn-secondary" onClick={download}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          ดาวน์โหลด
        </button>
        <button className="btn btn-primary" onClick={copyImage}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          คัดลอกรูป
        </button>
      </div>
    </div>
  )
}
