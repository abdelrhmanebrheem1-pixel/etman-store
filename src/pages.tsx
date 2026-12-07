import { useEffect, useState } from 'react'
import { Link, Outlet, useParams, useLocation } from 'react-router-dom'
import { api, useApp, Img, Reveal, Clock, gsap } from './lib'

export function Layout() {
  const { t, lang, setLang, s } = useApp(), loc = useLocation(), [load, setLoad] = useState(true), [open, setOpen] = useState(false)
  useEffect(() => { const i = setTimeout(() => setLoad(false), 900); return () => clearTimeout(i) }, [])
  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [loc.pathname])
  const nav: [string, string, string][] = [['/', 'الرئيسية', 'Home'], ['/products', 'المنتجات', 'Products'], ['/about', 'من نحن', 'About'], ['/wholesale', 'الجملة', 'Wholesale'], ['/contact', 'تواصل معنا', 'Contact']]
  return <>
    {load && <div className="fixed inset-0 z-[60] bg-ink grid place-items-center"><img src="/logo.svg" className="w-28 animate-pulse" alt="Etman" /></div>}
    <header className="fixed top-0 inset-x-0 z-40 backdrop-blur-md bg-ink/70 border-b border-gold/30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2"><img src="/logo.svg" className="h-10" alt="" /><span className="font-serif text-xl shine">Etman</span></Link>
        <nav className={`${open ? 'flex' : 'hidden'} md:flex absolute md:static top-16 inset-x-0 flex-col md:flex-row gap-4 bg-ink md:bg-transparent p-4 md:p-0 items-center`}>
          {nav.map(n => <Link key={n[0]} to={n[0]} className={`hover:text-gold3 ${loc.pathname === n[0] ? 'text-gold2' : ''}`}>{t(n[1], n[2])}</Link>)}
          <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="border border-gold2 text-gold3 px-3 py-1 rounded">{lang === 'ar' ? 'EN' : 'ع'}</button>
        </nav>
        <button className="md:hidden text-2xl text-gold3" aria-label="menu" onClick={() => setOpen(!open)}>☰</button>
      </div></header>
    <main className="pt-16 min-h-screen"><Outlet /></main>
    <footer className="bg-ink2 border-t border-gold/30 py-10 text-center text-sm text-cream/70"><img src="/logo.svg" className="h-14 mx-auto mb-3" alt="" />
      <p>{s.address}</p><p dir="ltr">{s.phone}</p><p className="mt-2">© {new Date().getFullYear()} Etman</p><Link to="/admin" className="text-xs opacity-30">admin</Link></footer>
    {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" aria-label="WhatsApp" className="fixed bottom-5 start-5 z-40 w-14 h-14 rounded-full bg-[#25D366] grid place-items-center text-white text-2xl shadow-lg">✆</a>}
  </>
}

function Card({ p }: any) {
  const { t } = useApp()
  return <Link to={'/product/' + p.id} className="group block bg-ink2 rounded-xl overflow-hidden border border-gold/30 hover:border-gold2 transition">
    <div className="aspect-square overflow-hidden"><Img id={p.images[0]} thumb className="w-full h-full object-cover group-hover:scale-110 transition duration-700" /></div>
    <div className="p-4"><h3 className="text-gold3 font-semibold">{t(p.name_ar, p.name_en)}</h3>{p.price ? <p className="text-gold2 text-sm">{p.price} {t('ج.م', 'EGP')}</p> : null}{!p.available && <p className="text-xs text-red-400">{t('غير متاح', 'Unavailable')}</p>}</div></Link>
}
const Grid = ({ list }: any) => list === null ? <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="skel aspect-[3/4] rounded-xl" />)}</div> : <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{list.map((p: any) => <Card key={p.id} p={p} />)}</div>

export function Home() {
  const { t, s } = useApp(), [ps, setPs] = useState<any>(null)
  useEffect(() => { api('/products').then(setPs) }, [])
  useEffect(() => { gsap.fromTo('.hero-in > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.18, duration: 1, delay: 1, ease: 'power3.out' }) }, [])
  const why: [string, string, string, string][] = [['خامات مختارة', 'Selected materials', 'نختار أجود الخامات.', 'Only the finest materials.'], ['تصميمات حصرية', 'Exclusive designs', 'قطع لا تجدها في مكان آخر.', 'Pieces you will not find elsewhere.'], ['دقة في التصنيع', 'Precision', 'ميكانيزم ثابت وتشطيب نظيف.', 'Reliable movement, clean finish.'], ['ضمان وشحن', 'Warranty & shipping', 'ضمان على المنتج وشحن لكل المحافظات.', 'Warranty and nationwide shipping.']]
  return <>
    <section className="min-h-[90vh] grid md:grid-cols-2 gap-8 items-center max-w-6xl mx-auto px-4 py-12">
      <div className="hero-in"><h1 className="text-4xl md:text-6xl font-extrabold leading-tight shine pb-2">{t(s.hero_ar, s.hero_en)}</h1>
        <p className="mt-4 text-cream/80 max-w-md">{t(s.about_ar, s.about_en)}</p>
        <div className="mt-8 flex gap-3 flex-wrap"><Link to="/products" className="btn">{t('تصفح المنتجات', 'Browse products')}</Link><Link to="/contact" className="btn btn-o">{t('تواصل معنا', 'Contact us')}</Link></div></div>
      <div className="grid place-items-center"><Clock size={340} /></div></section>
    {s.hero_image_id && <section className="max-w-6xl mx-auto px-4 pb-12"><Reveal><img src={`/api/images/${s.hero_image_id}`} alt="Etman featured banner" className="w-full max-h-[560px] object-cover rounded-2xl border border-gold/40 shadow-[0_20px_60px_rgba(0,0,0,.35)]" /></Reveal></section>}
    <section className="bg-cream text-ink py-16"><div className="max-w-6xl mx-auto px-4"><Reveal><h2 className="text-3xl font-bold text-gold mb-8">{t('منتجات مميزة', 'Featured')}</h2></Reveal>
      <div className="[&_.group]:bg-white [&_h3]:text-gold"><Grid list={ps && ps.filter((p: any) => p.featured).slice(0, 8)} /></div></div></section>
    <section className="max-w-6xl mx-auto px-4 py-16"><Reveal><h2 className="text-3xl font-bold shine mb-8">{t('لماذا عثمان؟', 'Why Etman?')}</h2></Reveal>
      <div className="grid md:grid-cols-4 gap-4">{why.map(w => <Reveal key={w[0]} className="border-t-2 border-gold2 pt-3"><h3 className="text-gold3 font-semibold">{t(w[0], w[1])}</h3><p className="text-sm text-cream/70">{t(w[2], w[3])}</p></Reveal>)}</div></section>
    <section className="bg-ink2 py-14 text-center px-4"><h2 className="text-2xl font-bold text-gold3">{t('تاجر أو صاحب محل؟ اطلب أسعار الجملة', 'A retailer? Request wholesale prices')}</h2><Link to="/wholesale" className="btn mt-5">{t('اطلب عرض سعر', 'Request a quote')}</Link></section></>
}

export function Products() {
  const { t } = useApp(), [ps, setPs] = useState<any>(null), [cats, setCats] = useState<any[]>([]), [type, setType] = useState('all'), [cat, setCat] = useState(0), [q, setQ] = useState(''), [sort, setSort] = useState('new')
  useEffect(() => { api('/products').then(setPs); api('/categories').then(setCats) }, [])
  let list = ps && ps.filter((p: any) => (type === 'all' || p.type === type) && (!cat || p.category_id === cat) && (p.name_ar + p.name_en).toLowerCase().includes(q.toLowerCase()))
  if (list && sort === 'price') list = [...list].sort((a: any, b: any) => (a.price || 0) - (b.price || 0))
  return <div className="max-w-6xl mx-auto px-4 py-10">
    <div className="flex gap-2 mb-4">{[['all', 'الكل', 'All'], ['clock', 'ساعات حائط', 'Wall clocks'], ['painting', 'تابلوهات', 'Paintings']].map(x => <button key={x[0]} onClick={() => { setType(x[0]); setCat(0) }} className={`px-4 py-2 rounded ${type === x[0] ? 'btn' : 'btn-o border'}`}>{t(x[1], x[2])}</button>)}</div>
    <div className="grid md:grid-cols-3 gap-3 mb-6">
      <input className="inp" placeholder={t('ابحث...', 'Search...')} value={q} onChange={e => setQ(e.target.value)} />
      <select className="inp" value={cat} onChange={e => setCat(+e.target.value)}><option value={0}>{t('كل التصنيفات', 'All categories')}</option>{cats.filter(c => type === 'all' || c.type === type).map(c => <option key={c.id} value={c.id}>{t(c.name_ar, c.name_en)}</option>)}</select>
      <select className="inp" value={sort} onChange={e => setSort(e.target.value)}><option value="new">{t('الأحدث', 'Newest')}</option><option value="price">{t('السعر', 'Price')}</option></select></div>
    <Grid list={list} />{list && !list.length && <p className="text-center py-10 text-cream/60">{t('لا توجد منتجات مطابقة. جرّب تغيير البحث.', 'No matches. Try changing your filters.')}</p>}</div>
}

export function Product() {
  const { id } = useParams(), { t, s } = useApp(), [p, setP] = useState<any>(null), [sim, setSim] = useState<any[]>([]), [i, setI] = useState(0), [zoom, setZoom] = useState(false)
  useEffect(() => { setP(null); setI(0); api('/products/' + id).then(x => { setP(x); api('/products').then(a => setSim(a.filter((y: any) => y.type === x.type && y.id !== x.id).slice(0, 4))) }) }, [id])
  if (!p) return <div className="max-w-5xl mx-auto p-10"><div className="skel h-96 rounded-xl" /></div>
  const name = t(p.name_ar, p.name_en), msg = encodeURIComponent(t(`مرحباً، أريد طلب: ${name}`, `Hello, I would like to order: ${name}`))
  return <div className="max-w-5xl mx-auto px-4 py-10">
    <div className="grid md:grid-cols-2 gap-8">
      <div><div className="aspect-square rounded-xl overflow-hidden border border-gold/40 cursor-zoom-in" onClick={() => setZoom(true)}><Img id={p.images[i]} className="w-full h-full object-cover" /></div>
        <div className="flex gap-2 mt-3 overflow-x-auto">{p.images.map((x: number, k: number) => <button key={x} onClick={() => setI(k)} className={`w-16 h-16 shrink-0 rounded overflow-hidden border ${k === i ? 'border-gold2' : 'border-transparent'}`}><Img id={x} thumb className="w-full h-full object-cover" /></button>)}</div></div>
      <div><h1 className="text-3xl font-bold shine pb-1">{name}</h1>{p.price ? <p className="text-gold2 text-xl mt-2">{p.price} {t('ج.م', 'EGP')}</p> : null}
        <p className="mt-4 text-cream/80">{t(p.desc_ar, p.desc_en)}</p>
        {p.sizes && <p className="mt-4"><b className="text-gold3">{t('المقاسات: ', 'Sizes: ')}</b>{p.sizes}</p>}{p.materials && <p><b className="text-gold3">{t('الخامات: ', 'Materials: ')}</b>{p.materials}</p>}
        <a className="btn mt-6" target="_blank" href={`https://wa.me/${s.whatsapp}?text=${msg}`}>{t('اطلب عبر واتساب', 'Order via WhatsApp')}</a></div></div>
    {zoom && <div className="fixed inset-0 z-50 bg-black/90 grid place-items-center p-4" onClick={() => setZoom(false)}><Img id={p.images[i]} className="max-h-full max-w-full" /></div>}
    {sim.length > 0 && <><h2 className="text-2xl font-bold text-gold3 mt-14 mb-4">{t('منتجات مشابهة', 'Similar products')}</h2><Grid list={sim} /></>}</div>
}

export function About() {
  const { t, s } = useApp()
  return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><h1 className="text-4xl font-bold shine pb-2">{t('من نحن', 'About us')}</h1><p className="mt-6 text-lg leading-loose text-cream/80">{t(s.about_ar, s.about_en)}</p></div>
}

export function Contact({ kind }: { kind: string }) {
  const { t, s } = useApp(), [f, setF] = useState<any>({}), [st, setSt] = useState(''), w = kind === 'wholesale'
  const send = async (e: any) => { e.preventDefault(); try { await api('/contact', { method: 'POST', body: { ...f, kind } }); setSt('ok'); setF({}) } catch (x: any) { setSt(x.message) } }
  return <div className="max-w-2xl mx-auto px-4 py-12"><h1 className="text-3xl font-bold shine pb-2 mb-2">{w ? t('الجملة والتوريد', 'Wholesale') : t('تواصل معنا', 'Contact us')}</h1>
    <p className="text-cream/70 mb-6" dir="ltr">{s.phone} · {s.address}</p>
    <form onSubmit={send} className="grid gap-3">
      <input className="inp" required placeholder={t('الاسم', 'Name')} value={f.name || ''} onChange={e => setF({ ...f, name: e.target.value })} />
      <input className="inp" placeholder={t('الهاتف', 'Phone')} value={f.phone || ''} onChange={e => setF({ ...f, phone: e.target.value })} />
      <input className="inp" type="email" placeholder={t('البريد', 'Email')} value={f.email || ''} onChange={e => setF({ ...f, email: e.target.value })} />
      <textarea className="inp h-32" required placeholder={w ? t('المنتجات والكميات المطلوبة', 'Products and quantities') : t('رسالتك', 'Message')} value={f.message || ''} onChange={e => setF({ ...f, message: e.target.value })} />
      <button className="btn">{w ? t('أرسل طلب السعر', 'Send quote request') : t('أرسل الرسالة', 'Send message')}</button>
      {st === 'ok' ? <p className="text-green-400">{t('تم الإرسال. سنرد عليك قريباً.', 'Sent. We will reply soon.')}</p> : st && <p className="text-red-400">{st}</p>}</form></div>
}
