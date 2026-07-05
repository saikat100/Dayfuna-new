import { useState } from 'react'

export function useLocalStorage<T>(key: string, initialValue: T): [T, (v: T) => void, () => void] {
  const [value, setValue] = useState<T>(() => {
    try { const item = localStorage.getItem(key); return item ? JSON.parse(item) : initialValue } catch { return initialValue }
  })
  const set = (v: T) => { setValue(v); localStorage.setItem(key, JSON.stringify(v)) }
  const remove = () => { setValue(initialValue); localStorage.removeItem(key) }
  return [value, set, remove]
}
