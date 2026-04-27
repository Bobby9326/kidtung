import './Header.css'

export default function Header({ onLogoClick }) {
  return (
    <header className="site-header">
      <div className="container">
        <div className="header-inner">
          <button className="logo-btn" onClick={onLogoClick} aria-label="กลับหน้าแรก">
            <span className="logo-icon">฿</span>
            <div className="logo-text">
              <span className="logo-th">คิดตัง</span>
              <span className="logo-en">KidTung</span>
            </div>
          </button>
          <p className="header-tagline">คิดชัด · หารตรง · จ่ายจบ</p>
        </div>
      </div>
    </header>
  )
}
