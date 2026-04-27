import Tesseract from 'tesseract.js'

// ─── OCR: อ่านตัวเลขจากรูปภาพโดยตรง ─────────────────────────────────────────

async function extractAmountByOCR(file) {
  try {
    const { data } = await Tesseract.recognize(file, 'eng')
    const match = data.text.match(/[1-9]\d{0,2}(,\d{3})*\.\d{2}|[1-9]\d*\.\d{2}/)
    if (!match) return null
    const amount = parseFloat(match[0].replace(',', ''))
    return amount > 0 ? amount : null
  } catch {
    return null
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export async function extractAmountFromSlip(file) {
  return await extractAmountByOCR(file)
}