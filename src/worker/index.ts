import { Hono } from 'hono'
const app = new Hono<{ Bindings: any }>()
const enc = new TextEncoder()
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const hmac = async (s: string, d: string) => b64(new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(d))))
const sign = async (secret: string) => { const p = b64(enc.encode(JSON.stringify({ exp: Date.now() + 864e5 * 7 }))); return p + '.' + await hmac(secret, p) }
const verify = async (secret: string, t: string) => { const [p, s] = (t || '').split('.'); if (!p || s !== await hmac(secret, p)) return false; return JSON.parse(new TextDecoder().decode(unb64(p))).exp > Date.now() }
const pbkdf2 = async (pw: string, salt: Uint8Array) => b64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']), 256)))
const hashPw = async (pw: string) => { const s = crypto.getRandomValues(new Uint8Array(16)); return b64(s) + ':' + await pbkdf2(pw, s) }
const checkPw = async (pw: string, stored: string) => { const [s, h] = stored.split(':'); return h === await pbkdf2(pw, unb64(s)) }
const prod = (r: any) => ({ ...r, images: JSON.parse(r.images || '[]'), featured: !!r.featured, available: !!r.available })
const rows = async (q: D1PreparedStatement) => (await q.all()).results

app.get('/api/settings', async c => c.json(Object.fromEntries((await rows(c.env.DB.prepare('SELECT k,v FROM settings'))).map((x: any) => [x.k, x.v]))))
app.get('/api/categories', async c => c.json(await rows(c.env.DB.prepare('SELECT * FROM categories'))))
app.get('/api/products', async c => c.json((await rows(c.env.DB.prepare('SELECT * FROM products ORDER BY id DESC'))).map(prod)))
app.get('/api/products/:id', async c => { const r = await c.env.DB.prepare('SELECT * FROM products WHERE id=?').bind(c.req.param('id')).first(); return r ? c.json(prod(r)) : c.json({ error: 'not found' }, 404) })
app.get('/api/images/:id', async c => {
  const col = c.req.query('t') ? 'thumb' : 'data'
  const r: any = await c.env.DB.prepare(`SELECT mime, ${col} AS d FROM images WHERE id=?`).bind(c.req.param('id')).first()
  if (!r) return c.notFound()
  return new Response(new Uint8Array(r.d), { headers: { 'Content-Type': r.mime, 'Cache-Control': 'public, max-age=31536000, immutable' } })
})
app.post('/api/contact', async c => {
  const b = await c.req.json()
  if (!b.name || !b.message) return c.json({ error: 'الاسم والرسالة مطلوبان' }, 400)
  await c.env.DB.prepare('INSERT INTO messages(kind,name,phone,email,message) VALUES(?,?,?,?,?)').bind(b.kind === 'wholesale' ? 'wholesale' : 'contact', String(b.name).slice(0, 100), String(b.phone || '').slice(0, 30), String(b.email || '').slice(0, 100), String(b.message).slice(0, 3000)).run()
  return c.json({ ok: true })
})
app.post('/api/login', async c => {
  const { user, password } = await c.req.json()
  const row: any = await c.env.DB.prepare("SELECT v FROM settings WHERE k='admin_hash'").first()
  const ok = user === (c.env.ADMIN_USER || 'admin') && (row ? await checkPw(password, row.v) : password === c.env.ADMIN_PASSWORD)
  return ok ? c.json({ token: await sign(c.env.JWT_SECRET) }) : c.json({ error: 'بيانات الدخول غير صحيحة' }, 401)
})
app.use('/api/admin/*', async (c, next) => {
  if (!(await verify(c.env.JWT_SECRET, (c.req.header('Authorization') || '').slice(7)))) return c.json({ error: 'غير مصرح' }, 401)
  await next()
})
app.get('/api/admin/stats', async c => {
  const n = async (q: string) => ((await c.env.DB.prepare(q).first()) as any).n
  return c.json({ products: await n('SELECT COUNT(*) n FROM products'), messages: await n("SELECT COUNT(*) n FROM messages WHERE kind='contact'"), wholesale: await n("SELECT COUNT(*) n FROM messages WHERE kind='wholesale' AND status='new'") })
})
const save = async (c: any, id?: string) => {
  const b = await c.req.json()
  const v = [b.name_ar, b.name_en, b.desc_ar, b.desc_en, b.sizes, b.materials, b.price || null, b.category_id || null, b.type || 'clock', b.featured ? 1 : 0, b.available ? 1 : 0, JSON.stringify(b.images || [])]
  if (id) await c.env.DB.prepare('UPDATE products SET name_ar=?,name_en=?,desc_ar=?,desc_en=?,sizes=?,materials=?,price=?,category_id=?,type=?,featured=?,available=?,images=? WHERE id=?').bind(...v, id).run()
  else await c.env.DB.prepare('INSERT INTO products(name_ar,name_en,desc_ar,desc_en,sizes,materials,price,category_id,type,featured,available,images) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(...v).run()
  return c.json({ ok: true })
}
app.post('/api/admin/products', c => save(c))
app.put('/api/admin/products/:id', c => save(c, c.req.param('id')))
app.delete('/api/admin/products/:id', async c => { await c.env.DB.prepare('DELETE FROM products WHERE id=?').bind(c.req.param('id')).run(); return c.json({ ok: true }) })
app.post('/api/admin/images', async c => {
  const f = await c.req.formData()
  const file = f.get('file') as File | null, thumb = f.get('thumb') as File | null
  if (!file || !thumb || !file.type.startsWith('image/') || file.size > 1.5 * 1024 * 1024 || thumb.size > 300 * 1024)
    return c.json({ error: 'تعذر قبول الصورة. يجب أن تكون صورة مضغوطة أقل من 1.5MB.' }, 400)
  const r = await c.env.DB.prepare('INSERT INTO images(mime,data,thumb) VALUES(?,?,?)').bind(file.type || 'image/webp', await file.arrayBuffer(), await thumb.arrayBuffer()).run()
  return c.json({ id: r.meta.last_row_id })
})
app.post('/api/admin/categories', async c => { const b = await c.req.json(); await c.env.DB.prepare('INSERT INTO categories(name_ar,name_en,type) VALUES(?,?,?)').bind(b.name_ar, b.name_en, b.type || 'clock').run(); return c.json({ ok: true }) })
app.delete('/api/admin/categories/:id', async c => { await c.env.DB.prepare('DELETE FROM categories WHERE id=?').bind(c.req.param('id')).run(); return c.json({ ok: true }) })
app.get('/api/admin/messages', async c => c.json(await rows(c.env.DB.prepare('SELECT * FROM messages ORDER BY id DESC'))))
app.put('/api/admin/messages/:id', async c => { await c.env.DB.prepare("UPDATE messages SET status='done' WHERE id=?").bind(c.req.param('id')).run(); return c.json({ ok: true }) })
app.delete('/api/admin/messages/:id', async c => { await c.env.DB.prepare('DELETE FROM messages WHERE id=?').bind(c.req.param('id')).run(); return c.json({ ok: true }) })
app.put('/api/admin/settings', async c => {
  const b = await c.req.json()
  await c.env.DB.batch(Object.entries(b).filter(([k]) => k !== 'admin_hash').map(([k, v]) => c.env.DB.prepare('INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, String(v))))
  return c.json({ ok: true })
})
app.post('/api/admin/password', async c => {
  const { password } = await c.req.json()
  if (!password || password.length < 8) return c.json({ error: 'كلمة السر 8 أحرف على الأقل' }, 400)
  await c.env.DB.prepare("INSERT INTO settings(k,v) VALUES('admin_hash',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(await hashPw(password)).run()
  return c.json({ ok: true })
})
app.all('/api/*', c => c.json({ error: 'not found' }, 404))
app.get('*', c => c.env.ASSETS.fetch(c.req.raw))
export default app
