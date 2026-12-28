import { useEffect, useRef } from 'react'

/**
 * حرکت خودکار و بی‌پایان. فرزندان باید دو بار تکرار شده باشند (count = تعداد اصلی).
 * با لمس، موس یا فوکوس متوقف می‌شود.
 */
export function useAutoScroll(speed: number, count: number) {
  const ref = useRef<HTMLDivElement>(null)
  const hold = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el || !count || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const sign = getComputedStyle(el).direction === 'rtl' ? -1 : 1
    let frame = 0
    let last = performance.now()
    let pos = -1
    let hovering = false
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50)
      last = now
      const first = el.children[0] as HTMLElement | undefined
      const copy = el.children[count] as HTMLElement | undefined
      const loop = first && copy ? Math.abs(copy.offsetLeft - first.offsetLeft) : 0
      if (loop && !hovering && now > hold.current) {
        if (pos < 0) pos = Math.abs(el.scrollLeft)
        pos = (pos + (speed * dt) / 1000) % loop
        el.scrollLeft = sign * pos
      } else pos = -1
      frame = requestAnimationFrame(tick)
    }
    const stop = () => { hold.current = Infinity }
    const resume = () => { hold.current = performance.now() + 2500 }
    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') hovering = true }
    const leave = () => { hovering = false }
    const events: [string, EventListener][] = [
      ['touchstart', stop], ['touchend', resume], ['touchcancel', resume], ['wheel', resume],
      ['pointerenter', enter as EventListener], ['pointerleave', leave], ['focusin', stop], ['focusout', resume],
    ]
    events.forEach(([name, fn]) => el.addEventListener(name, fn, { passive: true }))
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      events.forEach(([name, fn]) => el.removeEventListener(name, fn))
    }
  }, [speed, count])

  const pause = (ms: number) => { hold.current = performance.now() + ms }
  return Object.assign(ref, { pause })
}
