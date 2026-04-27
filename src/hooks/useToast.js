import { useState, useCallback, useRef } from 'react'

export function useToast() {
  const [toast, setToast] = useState({ visible: false, message: '', icon: '✓' })
  const timerRef = useRef(null)

  const showToast = useCallback((message, icon = '✓', duration = 2400) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setToast({ visible: true, message, icon })
    timerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }))
    }, duration)
  }, [])

  return { toast, showToast }
}
