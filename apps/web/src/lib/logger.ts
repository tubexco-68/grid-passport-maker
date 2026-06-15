const LOG_KEY = 'grid-passport-maker-logs'

interface LogEntry {
  timestamp: string
  level: 'info' | 'warn' | 'error'
  message: string
  data?: unknown
}

function getLogs(): LogEntry[] {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persistLogs(logs: LogEntry[]): void {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(-500)))
  } catch {
    // localStorage full - clear old logs
    localStorage.removeItem(LOG_KEY)
  }
}

export function log(level: LogEntry['level'], message: string, data?: unknown): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    data,
  }
  const logs = getLogs()
  logs.push(entry)
  persistLogs(logs)

  if (level === 'error') {
    console.error(`[GridPassport] ${message}`, data)
  } else if (level === 'warn') {
    console.warn(`[GridPassport] ${message}`, data)
  } else {
    console.log(`[GridPassport] ${message}`, data)
  }
}

export function getLogHistory(): LogEntry[] {
  return getLogs()
}

export function clearLogs(): void {
  localStorage.removeItem(LOG_KEY)
}
