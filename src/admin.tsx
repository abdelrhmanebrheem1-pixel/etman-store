import { useEffect, useState } from 'react'
import { api } from './lib'

async function shrink(file: File, maxWidth: number, quality: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxWidth / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(x => x ? resolve(x) : reject(new Error('تعذر ضغط الصورة')), 'image/webp', quality))
  bitmap.close()
  return blob
}
async function compressForUpload(file: File): Promise<Blob> {
  const limit = 1.45 * 1024 * 1024
  for (const width of [1800, 1600, 1400, 1200, 1050, 900]) {
    for (const quality of [0.84, 0.78, 0.72, 0.66, 0.60]) {
      const blob = await shrink(file, width, quality)
      if (blob.size <= limit) return blob
    }
  }
  throw new Error('تعذر ضغط الصورة للحجم المسموح. جرّب صورة أصغر.')
}
export async function uploadImage(file: File): Promise<number> {
  if (!file.type.startsWith('image/')) throw new Error('اختر ملف صورة صالح')
  const full = await compressForUpload(file)
  const thumb = await shrink(file, 420, 0.72)
  const fd = new FormData()
  fd.append('file', full, 'image.webp')
  fd.append('thumb', thumb, 'thumb.webp')
  return (await api('/admin/images', { method: 'POST', body: fd })).id
}
const empty = { name_ar: '', name_en: '', desc_ar: '', desc_en: '', sizes: '', materials: '', price: '', category_id: '', type: 'clock', featured: false, available: true, images: [] }

export default function Admin() {
  const [auth, setAuth] = useState(!!localStorage.getItem('tk')), [tab, setTab] = useState('dash')
  if (!auth) return <Login done={() => setAuth(true)} />
  const tabs = [['dash', 'الرئيسية'], ['products', 'المنتجات'], ['cats', 'التصنيفات'], ['msgs', 'الرسائل والجملة'], ['settings', 'الإعدادات'], ['pw', 'كلمة السر']]
  return <div dir="rtl" className="min-h-screen bg-ink text-cream font-sans md:flex">
    <aside className="md:w-56 bg-ink2 border-l border-gold/30 p-4"><img src="/logo.svg" className="h-16 mx-auto mb-4" alt="" />
      <nav className="flex md:flex-col gap-2 overflow-x-auto">{tabs.map(x => <button key={x[0]} onClick={() => setTab(x[0])} className={`px-3 py-2 rounded text-start whitespace-nowrap ${tab === x[0] ? 'btn' : 'hover:text-gold3'}`}>{x[1]}</button>)}
        <button className="px-3 py-2 text-red-400 text-start" onClick={() => { localStorage.removeItem('tk'); setAuth(false) }}>خروج</button></nav></aside>
    <main className="flex-1 p-4 md:p-8 overflow-x-auto">{tab === 'dash' && <Dash onNavigate={setTab} />}{tab === 'products' && <Prods />}{tab === 'cats' && <Cats />}{tab === 'msgs' && <Msgs />}{tab === 'settings' && <Sets />}{tab === 'pw' && <Pw />}</main></div>
}
function Login({ done }: any) {
  const [u, setU] = useState('admin'), [p, setP] = useState(''), [e, setE] = useState('')
  const go = async (ev: any) => { ev.preventDefault(); try { localStorage.setItem('tk', (await api('/login', { method: 'POST', body: { user: u, password: p } })).token); done() } catch (x: any) { setE(x.message) } }
  return <div dir="rtl" className="min-h-screen bg-ink grid place-items-center p-4"><form onSubmit={go} className="bg-ink2 border border-gold/40 rounded-xl p-8 w-full max-w-sm grid gap-3 text-cream"><img src="/logo.svg" className="h-20 mx-auto" alt="" />
    <input className="inp" value={u} onChange={x => setU(x.target.value)} placeholder="المستخدم" /><input className="inp" type="password" value={p} onChange={x => setP(x.target.value)} placeholder="كلمة السر" /><button className="btn">دخول</button>{e && <p className="text-red-400 text-sm">{e}</p>}</form></div>
}
function Dash({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [s, setS] = useState<any>({}), [products, setProducts] = useState<any[]>([]), [messages, setMessages] = useState<any[]>([]), [cats, setCats] = useState<any[]>([])
  const [busy, setBusy] = useState(true), [err, setErr] = useState('')
  const load = async () => {
    setBusy(true); setErr('')
    try {
      const [stats, ps, ms, cs] = await Promise.all([api('/admin/stats'), api('/products'), api('/admin/messages'), api('/categories')])
      setS(stats); setProducts(ps); setMessages(ms); setCats(cs)
    } catch (e: any) { setErr(e.message || 'تعذر تحميل بيانات لوحة التحكم') }
    finally { setBusy(false) }
  }
  useEffect(() => { load() }, [])
  const newMessages = messages.filter(m => m.status === 'new')
  const available = products.filter(p => p.available)
  const featured = products.filter(p => p.featured)
  const clocks = products.filter(p => p.type === 'clock')
  const paintings = products.filter(p => p.type === 'painting')
  const cards = [
    ['إجمالي المنتجات', products.length, '🛍️', 'products'],
    ['المنتجات المتاحة', available.length, '✓', 'products'],
    ['ساعات الحائط', clocks.length, '◷', 'products'],
    ['التابلوهات', paintings.length, '▧', 'products'],
    ['رسائل تحتاج متابعة', newMessages.length, '✉', 'msgs'],
    ['طلبات جملة جديدة', s.wholesale ?? 0, '▤', 'msgs']
  ]
  return <div className="grid gap-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-gold3 text-sm mb-1">نظرة عامة على المصنع</p><h1 className="text-2xl md:text-3xl font-bold">لوحة التحكم</h1><p className="text-cream/60 text-sm mt-1">تابع منتجاتك ورسائل العملاء من مكان واحد</p></div>
      <button className="btn btn-o" onClick={load} disabled={busy}>{busy ? 'جاري التحديث…' : '↻ تحديث البيانات'}</button>
    </div>
    {err && <p className="text-red-400 bg-red-400/10 border border-red-400/30 rounded-lg p-3">{err}</p>}
    <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
      {cards.map(([label, value, icon, target]) => <button key={String(label)} onClick={() => onNavigate(String(target))} className="text-right bg-ink2 border border-gold/25 hover:border-gold/70 rounded-2xl p-4 md:p-5 transition">
        <div className="flex items-center justify-between gap-2"><span className="text-cream/65 text-xs md:text-sm">{label}</span><span className="text-gold3 text-xl">{icon}</span></div>
        <p className="text-3xl md:text-4xl font-bold shine mt-3 tabular-nums">{busy ? '…' : value}</p>
      </button>)}
    </div>
    <div className="grid lg:grid-cols-3 gap-4">
      <section className="lg:col-span-2 bg-ink2 border border-gold/25 rounded-2xl p-4 md:p-5">
        <div className="flex justify-between items-center gap-2 mb-4"><h2 className="font-bold text-lg">أحدث رسائل العملاء</h2><button className="text-gold3 text-sm" onClick={() => onNavigate('msgs')}>عرض كل الرسائل ←</button></div>
        {messages.slice(0, 5).map(m => <div key={m.id} className="py-3 border-b border-gold/15 last:border-0">
          <div className="flex flex-wrap justify-between gap-2"><p className="font-semibold">{m.name || 'عميل'}</p><span className={m.status === 'new' ? 'text-green-400 text-xs' : 'text-cream/45 text-xs'}>{m.status === 'new' ? '● جديدة' : 'تمت المعالجة'}</span></div>
          <p className="text-sm text-cream/65 mt-1">{m.kind === 'wholesale' ? 'طلب تعامل بالجملة' : 'رسالة تواصل'} · <span dir="ltr">{m.phone || 'بدون رقم'}</span></p>
          <p className="text-sm text-cream/80 mt-1 line-clamp-2">{m.message}</p>
        </div>)}
        {!busy && !messages.length && <p className="text-cream/55 py-6 text-center">لسه مفيش رسائل من العملاء</p>}
      </section>
      <section className="bg-ink2 border border-gold/25 rounded-2xl p-4 md:p-5">
        <h2 className="font-bold text-lg mb-4">إجراءات سريعة</h2>
        <div className="grid gap-3">
          <button className="btn text-right" onClick={() => onNavigate('products')}>＋ إضافة منتج جديد</button>
          <button className="btn btn-o text-right" onClick={() => onNavigate('cats')}>▦ إدارة التصنيفات</button>
          <button className="btn btn-o text-right" onClick={() => onNavigate('settings')}>⚙ إعدادات المتجر</button>
          <button className="btn btn-o text-right" onClick={() => onNavigate('msgs')}>✉ متابعة رسائل العملاء</button>
        </div>
        <div className="border-t border-gold/20 mt-5 pt-4">
          <h3 className="font-semibold mb-3">حالة الكتالوج</h3>
          <div className="flex justify-between text-sm mb-2"><span className="text-cream/65">منتجات مميزة</span><b>{featured.length}</b></div>
          <div className="flex justify-between text-sm mb-2"><span className="text-cream/65">منتجات غير متاحة</span><b>{products.length - available.length}</b></div>
          <div className="flex justify-between text-sm"><span className="text-cream/65">التصنيفات</span><b>{cats.length}</b></div>
        </div>
      </section>
    </div>
    <p className="text-center text-xs text-cream/40">بيانات لوحة التحكم مرتبطة مباشرة بقاعدة بيانات المتجر</p>
  </div>
}
function Prods() {
  const [list, setList] = useState<any[]>([]), [cats, setCats] = useState<any[]>([]), [f, setF] = useState<any>(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const load = () => { api('/products').then(setList); api('/categories').then(setCats) }; useEffect(load, [])
  const up = async (files: FileList | null) => { if (!files) return; setBusy(true); setErr(''); try { const ids = []; for (const x of Array.from(files)) ids.push(await uploadImage(x)); setF((o: any) => ({ ...o, images: [...o.images, ...ids] })) } catch (x: any) { setErr(x.message) } setBusy(false) }
  const save = async () => { try { await api('/admin/products' + (f.id ? '/' + f.id : ''), { method: f.id ? 'PUT' : 'POST', body: f }); setF(null); load() } catch (x: any) { setErr(x.message) } }
  const mv = (k: number) => setF((o: any) => { const a = [...o.images]; if (k > 0) [a[k - 1], a[k]] = [a[k], a[k - 1]]; return { ...o, images: a } })
  const fld = (k: string, l: string, ar = false) => <label className="grid gap-1 text-sm">{l}<input className="inp" dir={ar ? 'rtl' : 'auto'} value={f[k] ?? ''} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>
  if (f) return <div className="grid gap-3 max-w-2xl">
    {fld('name_ar', 'الاسم عربي', true)}{fld('name_en', 'الاسم إنجليزي')}{fld('desc_ar', 'الوصف عربي', true)}{fld('desc_en', 'الوصف إنجليزي')}{fld('sizes', 'المقاسات')}{fld('materials', 'الخامات')}{fld('price', 'السعر (اختياري)')}
    <select className="inp" value={f.type} onChange={e => setF({ ...f, type: e.target.value })}><option value="clock">ساعة حائط</option><option value="painting">تابلوه</option></select>
    <select className="inp" value={f.category_id || ''} onChange={e => setF({ ...f, category_id: +e.target.value })}><option value="">بدون تصنيف</option>{cats.filter(c => c.type === f.type).map(c => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select>
    <label><input type="checkbox" checked={f.featured} onChange={e => setF({ ...f, featured: e.target.checked })} /> مميز</label><label><input type="checkbox" checked={f.available} onChange={e => setF({ ...f, available: e.target.checked })} /> متاح</label>
    <div className="flex gap-2 flex-wrap">{f.images.map((id: number, k: number) => <div key={id} className="relative w-24"><img src={`/api/images/${id}?t=1`} className="w-24 h-24 object-cover rounded" alt="" /><button className="text-xs text-gold3" onClick={() => mv(k)}>◀ ترتيب</button><button className="text-xs text-red-400 ms-2" onClick={() => setF({ ...f, images: f.images.filter((x: number) => x !== id) })}>حذف</button></div>)}</div>
    <input type="file" accept="image/*" multiple onChange={e => up(e.target.files)} />{busy && <p>جاري الضغط والرفع…</p>}{err && <p className="text-red-400">{err}</p>}
    <div className="flex gap-2"><button className="btn" onClick={save}>حفظ</button><button className="btn btn-o" onClick={() => setF(null)}>إلغاء</button></div></div>
  return <div><button className="btn mb-4" onClick={() => setF({ ...empty })}>إضافة منتج</button>
    <table className="w-full text-sm"><tbody>{list.map(p => <tr key={p.id} className="border-b border-gold/20"><td className="py-2">{p.name_ar}</td><td>{p.type === 'clock' ? 'ساعة' : 'تابلوه'}</td><td><button className="text-gold3 me-3" onClick={() => setF({ ...p, price: p.price || '' })}>تعديل</button><button className="text-red-400" onClick={async () => { if (confirm('حذف المنتج؟')) { await api('/admin/products/' + p.id, { method: 'DELETE' }); load() } }}>حذف</button></td></tr>)}</tbody></table>
    {!list.length && <p>لا توجد منتجات. أضف أول منتج.</p>}</div>
}
function Cats() {
  const [l, setL] = useState<any[]>([]), [n, setN] = useState<any>({ name_ar: '', name_en: '', type: 'clock' }), load = () => api('/categories').then(setL); useEffect(() => { load() }, [])
  return <div className="max-w-xl"><div className="grid gap-2 mb-4"><input className="inp" placeholder="الاسم عربي" value={n.name_ar} onChange={e => setN({ ...n, name_ar: e.target.value })} /><input className="inp" placeholder="English name" value={n.name_en} onChange={e => setN({ ...n, name_en: e.target.value })} />
    <select className="inp" value={n.type} onChange={e => setN({ ...n, type: e.target.value })}><option value="clock">ساعات</option><option value="painting">تابلوهات</option></select><button className="btn" onClick={async () => { await api('/admin/categories', { method: 'POST', body: n }); setN({ ...n, name_ar: '', name_en: '' }); load() }}>إضافة تصنيف</button></div>
    {l.map(c => <div key={c.id} className="flex justify-between border-b border-gold/20 py-2"><span>{c.name_ar} / {c.name_en}</span><button className="text-red-400" onClick={async () => { await api('/admin/categories/' + c.id, { method: 'DELETE' }); load() }}>حذف</button></div>)}</div>
}
function Msgs() {
  const [l, setL] = useState<any[]>([]), load = () => api('/admin/messages').then(setL); useEffect(() => { load() }, [])
  return <div className="grid gap-3">{l.map(m => <div key={m.id} className="bg-ink2 border border-gold/30 rounded-xl p-4"><p className="text-gold3">{m.kind === 'wholesale' ? '[جملة] ' : ''}{m.name} · <span dir="ltr">{m.phone}</span> · {m.email}</p><p className="my-2 whitespace-pre-wrap">{m.message}</p>
    <span className={m.status === 'new' ? 'text-green-400' : 'text-cream/50'}>{m.status === 'new' ? 'جديد' : 'تمت المعالجة'}</span>{m.status === 'new' && <button className="text-gold3 ms-4" onClick={async () => { await api('/admin/messages/' + m.id, { method: 'PUT' }); load() }}>تمت المعالجة</button>}<button className="text-red-400 ms-4" onClick={async () => { await api('/admin/messages/' + m.id, { method: 'DELETE' }); load() }}>حذف</button></div>)}{!l.length && <p>لا توجد رسائل بعد.</p>}</div>
}
function Sets() {
  const [s, setS] = useState<any>({}), [ok, setOk] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  useEffect(() => { api('/settings').then(setS) }, [])
  const keys: [string, string][] = [['whatsapp', 'رقم واتساب (بالكود الدولي بدون +)'], ['phone', 'رقم الهاتف'], ['address', 'العنوان'], ['facebook', 'فيسبوك'], ['instagram', 'إنستجرام'], ['hero_ar', 'عنوان Hero عربي'], ['hero_en', 'Hero title EN'], ['about_ar', 'قصة المصنع عربي'], ['about_en', 'Factory story EN'], ['seo_title', 'عنوان SEO'], ['seo_desc', 'وصف SEO']]
  const uploadBanner = async (file?: File) => {
    if (!file) return
    setBusy(true); setErr(''); setOk(false)
    try { const id = await uploadImage(file); setS((v: any) => ({ ...v, hero_image_id: String(id) })) }
    catch (e: any) { setErr(e.message || 'تعذر رفع الصورة') }
    setBusy(false)
  }
  return <div className="grid gap-3 max-w-2xl">
    <div className="grid gap-2 rounded-xl border border-gold/30 p-4">
      <h3 className="font-bold text-gold3">صورة كبيرة أسفل الساعة في الصفحة الرئيسية</h3>
      <p className="text-sm text-cream/70">ارفع صورة البانر التي ستظهر بعرض كبير أسفل الساعة مباشرة.</p>
      {s.hero_image_id && <img src={`/api/images/${s.hero_image_id}`} className="w-full max-h-80 object-cover rounded-lg" alt="معاينة صورة الصفحة الرئيسية" />}
      <input type="file" accept="image/*" disabled={busy} onChange={e => uploadBanner(e.target.files?.[0])} />
      {busy && <p className="text-sm text-gold3">جاري ضغط ورفع الصورة...</p>}
      {s.hero_image_id && <button type="button" className="text-sm text-red-400 text-start" onClick={() => setS((v: any) => ({ ...v, hero_image_id: '' }))}>إزالة الصورة</button>}
      {err && <p className="text-sm text-red-400">{err}</p>}
    </div>
    {keys.map(([k, l]) => <label key={k} className="grid gap-1 text-sm">{l}<input className="inp" value={s[k] || ''} onChange={e => setS({ ...s, [k]: e.target.value })} /></label>)}
    <button className="btn" onClick={async () => { await api('/admin/settings', { method: 'PUT', body: s }); setOk(true) }}>حفظ الإعدادات</button>{ok && <p className="text-green-400">تم الحفظ</p>}
  </div>
}
function Pw() {
  const [p, setP] = useState(''), [m, setM] = useState('')
  return <div className="grid gap-3 max-w-sm"><input className="inp" type="password" placeholder="كلمة السر الجديدة (8 أحرف+)" value={p} onChange={e => setP(e.target.value)} /><button className="btn" onClick={async () => { try { await api('/admin/password', { method: 'POST', body: { password: p } }); setM('تم تغيير كلمة السر'); setP('') } catch (x: any) { setM(x.message) } }}>تغيير كلمة السر</button><p>{m}</p></div>
}
