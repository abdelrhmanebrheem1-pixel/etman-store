import { createContext, useContext, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
export { gsap }
export const api = async (p: string, o: any = {}) => {
  const t = localStorage.getItem('tk'), fd = o.body instanceof FormData
  const r = await fetch('/api' + p, { ...o, headers: { ...(o.body && !fd ? { 'Content-Type': 'application/json' } : {}), ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: o.body && !fd ? JSON.stringify(o.body) : o.body })
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'خطأ'); return j
}
const Ctx = createContext<any>(null)
export const useApp = () => useContext(Ctx)
export function Provider({ children }: any) {
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'ar'), [s, setS] = useState<any>({})
  useEffect(() => { api('/settings').then(setS).catch(() => {}) }, [])
  useEffect(() => { localStorage.setItem('lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  const t = (ar: any, en?: any) => (lang === 'ar' ? ar : en || ar)
  return <Ctx.Provider value={{ lang, setLang, s, t, setS }}>{children}</Ctx.Provider>
}
export function Img({ id, thumb, className = '' }: any) {
  if (!id) return <div className={className + ' bg-gradient-to-br from-gold/40 to-ink2 grid place-items-center'}><img src="/logo.svg" className="w-1/3 opacity-60" alt="" /></div>
  return <img loading="lazy" className={className} alt="" src={`/api/images/${id}${thumb ? '?t=1' : ''}`} />
}
export function Reveal({ children, className = '' }: any) {
  const r = useRef<HTMLDivElement>(null)
  useEffect(() => { const a = gsap.from(r.current, { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: r.current, start: 'top 90%' } }); return () => { a.scrollTrigger?.kill(); a.kill() } }, [])
  return <div ref={r} className={className}>{children}</div>
}
export function Clock({ size = 320 }: { size?: number }) {
  const [d, setD] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setD(new Date()), 1000); return () => clearInterval(i) }, [])
  const sc = d.getSeconds() * 6, mn = d.getMinutes() * 6 + d.getSeconds() / 10, hr = (d.getHours() % 12) * 30 + d.getMinutes() / 2
  const hand = (a: number, l: number, w: number, c: string) => <line x1="100" y1="100" x2="100" y2={100 - l} stroke={c} strokeWidth={w} strokeLinecap="round" transform={`rotate(${a} 100 100)`} />
  return <svg width={size} height={size} viewBox="0 0 200 200" className="max-w-full drop-shadow-[0_0_40px_rgba(201,162,77,.35)]">
    <defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E8CF8F" /><stop offset="1" stopColor="#8B6524" /></linearGradient></defs>
    <circle cx="100" cy="100" r="96" fill="#1A140D" stroke="url(#cg)" strokeWidth="5" />
    {[...Array(12)].map((_, i) => <line key={i} x1="100" y1="12" x2="100" y2={i % 3 ? 20 : 26} stroke="#C9A24D" strokeWidth={i % 3 ? 2 : 3.5} transform={`rotate(${i * 30} 100 100)`} />)}
    {hand(hr, 50, 5, '#E8CF8F')}{hand(mn, 72, 3.5, '#C9A24D')}{hand(sc, 80, 1.2, '#F6F0E4')}<circle cx="100" cy="100" r="5" fill="#C9A24D" /></svg>
}
