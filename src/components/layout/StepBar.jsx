import './StepBar.css'

export default function StepBar({ steps, current }) {
  return (
    <div className="stepbar-wrap">
      <div className="container">
        <nav className="stepbar" aria-label="ขั้นตอน">
          {steps.map((s, i) => (
            <div key={i} className={`step-item ${i === current ? 'is-active' : i < current ? 'is-done' : ''}`}>
              <div className="step-dot" aria-label={`ขั้นตอน ${i + 1}: ${s.label}`}>
                {i < current ? (
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M2 6.5L5 9.5L11 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <span>{i + 1}</span>
                )}
              </div>
              <span className="step-label">{s.label}</span>
              {i < steps.length - 1 && <div className={`step-connector ${i < current ? 'is-done' : ''}`} />}
            </div>
          ))}
        </nav>
      </div>
    </div>
  )
}
