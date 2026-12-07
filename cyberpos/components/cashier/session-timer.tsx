'use client'

import { useState, useEffect } from 'react'

export function SessionTimer({ 
  startedAt, 
  plannedDurationMinutes 
}: { 
  startedAt: string
  plannedDurationMinutes?: number 
}) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const startTime = new Date(startedAt).getTime()
    
    const updateTimer = () => {
      const now = Date.now()
      const elapsedMs = now - startTime
      setElapsed(Math.floor(elapsedMs / 1000)) // seconds
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [startedAt])

  const hours = Math.floor(elapsed / 3600)
  const minutes = Math.floor((elapsed % 3600) / 60)
  const seconds = elapsed % 60

  if (plannedDurationMinutes) {
    // Countdown for prepaid
    const totalSeconds = plannedDurationMinutes * 60
    const remaining = Math.max(0, totalSeconds - elapsed)
    const remHours = Math.floor(remaining / 3600)
    const remMinutes = Math.floor((remaining % 3600) / 60)
    const remSeconds = remaining % 60

    const isExpiring = remaining < 300 // Last 5 minutes
    const isExpired = remaining === 0

    return (
      <div className={`font-mono text-lg font-bold ${
        isExpired ? 'text-red-600' : isExpiring ? 'text-orange-600' : 'text-blue-600'
      }`}>
        {String(remHours).padStart(2, '0')}:{String(remMinutes).padStart(2, '0')}:{String(remSeconds).padStart(2, '0')}
        <span className="text-xs ml-1 font-normal text-muted-foreground">sisa</span>
      </div>
    )
  }

  // Count up for postpaid
  return (
    <div className="font-mono text-lg font-bold text-green-600">
      {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
    </div>
  )
}
