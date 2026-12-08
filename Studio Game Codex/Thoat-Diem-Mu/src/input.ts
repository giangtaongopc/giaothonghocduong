import { useEffect, useRef } from 'react'

export type Control = 'accelerate' | 'brake' | 'left' | 'right'
const keyControls: Record<string, Control> = {
  KeyW: 'accelerate', ArrowUp: 'accelerate', KeyS: 'brake', ArrowDown: 'brake', Space: 'brake',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
}

export function useDrivingInput(enabled: boolean, onCamera: () => void, onPhone: () => void, onBell: () => void) {
  const keys = useRef(new Set<string>())
  const pointers = useRef(new Map<number, Control>())

  useEffect(() => {
    function clear() { keys.current.clear(); pointers.current.clear() }
    clear()
    if (!enabled) return
    function onDown(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return
      if (keyControls[event.code]) {
        event.preventDefault()
        keys.current.add(event.code)
      }
      if (event.repeat) return
      if (event.code === 'KeyC') onCamera()
      if (event.code === 'KeyP' || event.code === 'Escape') onPhone()
      if (event.code === 'KeyB') onBell()
    }
    function onUp(event: KeyboardEvent) { keys.current.delete(event.code) }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', clear)
    document.addEventListener('visibilitychange', clear)
    return () => {
      clear()
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', clear)
      document.removeEventListener('visibilitychange', clear)
    }
  }, [enabled, onCamera, onPhone, onBell])

  return {
    pointers,
    read() {
      const active = new Set(pointers.current.values())
      for (const key of keys.current) active.add(keyControls[key])
      return {
        throttle: active.has('accelerate') ? 1 : 0,
        brake: active.has('brake'),
        steer: Number(active.has('right')) - Number(active.has('left')),
      }
    },
  }
}
