import { useEffect, useState, useSyncExternalStore } from 'react'

export const asset = (path: string) => import.meta.env.BASE_URL + path

const query = (q: string) => {
  const list = window.matchMedia(q)
  return { subscribe: (f: () => void) => (list.addEventListener('change', f), () => list.removeEventListener('change', f)), get: () => list.matches }
}
const reduced = query('(prefers-reduced-motion: reduce)')
const narrow = query('(max-width: 767px)')
const fine = query('(hover: hover) and (pointer: fine)')
export const useReduced = () => useSyncExternalStore(reduced.subscribe, reduced.get)
export const useNarrow = () => useSyncExternalStore(narrow.subscribe, narrow.get)
export const useFinePointer = () => useSyncExternalStore(fine.subscribe, fine.get)
export const isReduced = () => reduced.get()

let gl: boolean | undefined
/** False when WebGL is missing, or when `?nowebgl` is in the address (used to test the fallbacks). */
export const hasWebGL = () => {
  if (gl !== undefined) return gl
  if (new URLSearchParams(location.search).has('nowebgl')) return (gl = false)
  try {
    const c = document.createElement('canvas').getContext('webgl2')
    c?.getExtension('WEBGL_lose_context')?.loseContext()
    return (gl = !!c)
  } catch { return (gl = false) }
}

/** True on connections where autoplaying video would be unkind. */
export const saveData = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!c && (!!c.saveData || /(^|-)2g|3g/.test(c.effectiveType ?? ''))
}

/** Whether an element is near the viewport. `once` keeps it true after the first time. */
export function useNear<T extends Element>(ref: React.RefObject<T | null>, margin = '0px', once = false) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const o = new IntersectionObserver(([e]) => { setNear((n) => e.isIntersecting || (once && n)) }, { rootMargin: margin })
    o.observe(ref.current)
    return () => o.disconnect()
  }, [ref, margin, once])
  return near
}
