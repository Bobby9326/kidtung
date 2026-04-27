import { useState } from 'react'
import Header from './components/layout/Header'
import StepBar from './components/layout/StepBar'
import Step1 from './components/steps/Step1'
import Step2 from './components/steps/Step2'
import Step3 from './components/steps/Step3'
import Step4 from './components/steps/Step4'
import './app.css'

const STEPS = [
  { label: 'สมาชิก' },
  { label: 'รายการ' },
  { label: 'ระบุผู้จ่าย' },
  { label: 'สรุป' },
]

const initialBill = {
  billName: '',
  members: [],
  items: [],
}

export default function App() {
  const [step, setStep] = useState(0)
  const [bill, setBill] = useState(initialBill)

  const reset = () => {
    setBill(initialBill)
    setStep(0)
  }

  return (
    <div className="app-root">
      <Header onLogoClick={reset} />
      <StepBar steps={STEPS} current={step} />
      <main className="app-main">
        <div className="container">
          {step === 0 && (
            <Step1 bill={bill} setBill={setBill} onNext={() => setStep(1)} />
          )}
          {step === 1 && (
            <Step2 bill={bill} setBill={setBill} onNext={() => setStep(2)} onBack={() => setStep(0)} />
          )}
          {step === 2 && (
            <Step3 bill={bill} setBill={setBill} onNext={() => setStep(3)} onBack={() => setStep(1)} />
          )}
          {step === 3 && (
            <Step4 bill={bill} onBack={() => setStep(2)} onReset={reset} />
          )}
        </div>
      </main>
    </div>
  )
}
