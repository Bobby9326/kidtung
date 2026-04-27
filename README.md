# คิดตัง ฿ — KidTung Bill Splitter

> แอปหารบิลที่ใช้งานง่าย สร้างสรุปยอดส่งต่อทาง LINE ได้ทันที  
> A no-fuss bill-splitting web app — generate per-person receipts and share them directly on LINE.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

---

## Features

| ฟีเจอร์ | รายละเอียด |
|---|---|
| **4-Step Wizard** | ตั้งสมาชิก → เพิ่มรายการ → ระบุผู้จ่าย → สรุปยอด |
| **OCR อ่านใบเสร็จ** | สแกนรูปใบเสร็จด้วย Tesseract.js เพื่อดึงชื่อและราคาอัตโนมัติ |
| **สแกน QR** | อ่าน QR Code จากรูปภาพด้วย jsQR |
| **Export ใบรับ** | บันทึกยอดของแต่ละคนเป็นรูป PNG ด้วย html2canvas |
| **Copy to LINE** | คัดลอกรูปสรุปยอดไปวางใน LINE ได้ในคลิกเดียว |
| **Responsive** | รองรับทั้งมือถือและ Desktop |

---

## Tech Stack

- **Framework:** React 18 + Vite 5
- **OCR:** [Tesseract.js](https://github.com/naptha/tesseract.js)
- **QR Reader:** [jsQR](https://github.com/cozmo/jsQR)
- **Image Export:** [html2canvas](https://html2canvas.hertzen.com/)

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9 (หรือ yarn / pnpm)

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-username>/kidtung.git
cd kidtung

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```

เปิดเบราว์เซอร์ที่ `http://localhost:5173`

### Build for Production

```bash
npm run build       # สร้างไฟล์ใน dist/
npm run preview     # ทดสอบ build ก่อน deploy
```

---

## Project Structure

```
kidtung/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.jsx       # แถบนำทางพร้อม logo
│   │   │   └── StepBar.jsx      # แสดงขั้นตอน 1–4
│   │   ├── steps/
│   │   │   ├── Step1.jsx        # ตั้งชื่อบิล + เพิ่มสมาชิก
│   │   │   ├── Step2.jsx        # เพิ่มรายการ (OCR / QR / manual)
│   │   │   ├── Step3.jsx        # ระบุว่าใครจ่ายแต่ละรายการ
│   │   │   └── Step4.jsx        # สรุปยอด + export รูป
│   │   └── ui/
│   │       └── Toast.jsx        # Notification component
│   ├── hooks/
│   │   └── useToast.js
│   ├── styles/
│   │   ├── globals.css
│   │   └── steps.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

---

## Usage

1. **สมาชิก** — ใส่ชื่อบิลและชื่อทุกคนที่ร่วมหาร (ขั้นต่ำ 2 คน)
2. **รายการ** — เพิ่มรายการและราคา (พิมพ์เอง / สแกน QR / OCR ใบเสร็จ)
3. **ระบุผู้จ่าย** — เลือกว่าแต่ละรายการใครจ่ายแทน
4. **สรุป** — ดาวน์โหลดหรือคัดลอกรูปสรุปยอดส่งให้แต่ละคนทาง LINE

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first.

---

## License

[MIT](LICENSE)
