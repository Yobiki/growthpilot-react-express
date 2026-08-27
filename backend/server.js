require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.set('trust proxy', 1);

const PORT = Math.max(1, Number(process.env.PORT || 3000));
const DATABASE_URL = String(process.env.DATABASE_URL || '');
const ADMIN_EMAIL = clean(process.env.ADMIN_EMAIL, 160).toLowerCase();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || '');
const COOKIE_SECRET = String(process.env.COOKIE_SECRET || '');
const FRONTEND_ORIGIN = String(process.env.FRONTEND_ORIGIN || '').replace(/\/$/, '');
const IS_PROD = process.env.NODE_ENV === 'production';
const COOKIE_SAME_SITE = String(process.env.COOKIE_SAME_SITE || 'strict').toLowerCase();

if (!DATABASE_URL) console.error('[SETUP] DATABASE_URL is missing.');
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || COOKIE_SECRET.length < 32) {
  console.error('[SETUP] ADMIN_EMAIL, ADMIN_PASSWORD and COOKIE_SECRET (32+ chars) are required.');
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 8,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: DATABASE_URL.includes('localhost') || DATABASE_URL.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
});

const requestRate = new Map();
const loginRate = new Map();
const ALLOWED_STATUS = new Set(['new','contacted','won','closed']);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
if (FRONTEND_ORIGIN) {
  app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
}

function clean(value, max = 500) { return String(value ?? '').trim().replace(/\u0000/g, '').slice(0, max); }
function emailOk(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function validUrl(value) { if (!value) return true; try { const u = new URL(value); return u.protocol === 'http:' || u.protocol === 'https:'; } catch { return false; } }
function safeEqual(a, b) { const aa=Buffer.from(String(a)); const bb=Buffer.from(String(b)); return aa.length===bb.length && crypto.timingSafeEqual(aa,bb); }
function b64url(input) { return Buffer.from(input).toString('base64url'); }
function signSession(email) { const payload=b64url(JSON.stringify({email,exp:Date.now()+8*60*60*1000})); const sig=crypto.createHmac('sha256',COOKIE_SECRET).update(payload).digest('base64url'); return `${payload}.${sig}`; }
function verifySession(token) { if(!token||!COOKIE_SECRET)return null; const [payload,sig]=String(token).split('.'); if(!payload||!sig)return null; const expected=crypto.createHmac('sha256',COOKIE_SECRET).update(payload).digest('base64url'); if(!safeEqual(sig,expected))return null; try{const d=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));return d.exp>=Date.now()?d:null}catch{return null} }
function rateAllowed(map,key,limit,windowMs){const now=Date.now();const x=map.get(key);if(!x||now>=x.reset){map.set(key,{count:1,reset:now+windowMs});return true}x.count++;return x.count<=limit}
function rowToItem(row){return {id:row.id,name:row.name,company:row.company,email:row.email,phone:row.phone,website:row.website,service:row.service,budget:row.budget,message:row.message,status:row.status,adminNote:row.admin_note,createdAt:row.created_at instanceof Date?row.created_at.toISOString():row.created_at,updatedAt:row.updated_at instanceof Date?row.updated_at.toISOString():row.updated_at}}
function getIp(req){return req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown'}
function getAdmin(req){const session=verifySession(req.cookies.gp_admin);return session&&session.email===ADMIN_EMAIL?session:null}
function requireAdmin(req,res,next){const admin=getAdmin(req);if(!admin)return res.status(401).json({error:'Unauthorized'});req.admin=admin;next()}
function cookieOptions(maxAge){return {httpOnly:true,secure:IS_PROD,sameSite:COOKIE_SAME_SITE,path:'/',maxAge}}
function csvCell(value){const v=String(value??'').replace(/\r?\n/g,' ');return `"${v.replace(/"/g,'""')}"`}

async function initDb(){
  await pool.query(`CREATE TABLE IF NOT EXISTS enquiries (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    website TEXT NOT NULL DEFAULT '',
    service TEXT NOT NULL,
    budget TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','won','closed')),
    admin_note TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS enquiries_created_at_idx ON enquiries (created_at DESC)');
  await pool.query('CREATE INDEX IF NOT EXISTS enquiries_status_idx ON enquiries (status)');
  await pool.query('CREATE INDEX IF NOT EXISTS enquiries_service_idx ON enquiries (service)');
}

app.get('/', (_req,res)=>res.json({service:'GrowthPilot Express API',status:'ok'}));
app.get('/api/health', async (_req,res,next)=>{try{await pool.query('SELECT 1');res.json({status:'ok',database:'ok',time:new Date().toISOString()})}catch(e){next(e)}});

app.post('/api/requests', async (req,res,next)=>{
  try{
    if(!rateAllowed(requestRate,getIp(req),12,15*60*1000))return res.status(429).json({error:'Too many requests. Please try again later.'});
    if(clean(req.body.company_website,100))return res.json({ok:true});
    const p={name:clean(req.body.name,100),company:clean(req.body.company,120),email:clean(req.body.email,160).toLowerCase(),phone:clean(req.body.phone,40),website:clean(req.body.website,250),service:clean(req.body.service,100),budget:clean(req.body.budget,100),message:clean(req.body.message,3000)};
    if(!p.name||!p.email||!p.phone||!p.service||!p.message)return res.status(400).json({error:'Please complete all required fields.'});
    if(!emailOk(p.email))return res.status(400).json({error:'Please enter a valid email address.'});
    if(!validUrl(p.website))return res.status(400).json({error:'Please enter a valid website URL.'});
    const id=crypto.randomUUID();
    await pool.query(`INSERT INTO enquiries (id,name,company,email,phone,website,service,budget,message) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,[id,p.name,p.company,p.email,p.phone,p.website,p.service,p.budget,p.message]);
    res.status(201).json({ok:true,id,message:'Request received successfully.'});
  }catch(e){next(e)}
});

app.post('/api/admin/login', async (req,res)=>{
  if(!rateAllowed(loginRate,getIp(req),10,15*60*1000))return res.status(429).json({error:'Too many login attempts. Please try again later.'});
  if(!ADMIN_EMAIL||!ADMIN_PASSWORD||COOKIE_SECRET.length<32)return res.status(503).json({error:'Admin login is not configured on the server.'});
  const email=clean(req.body.email,160).toLowerCase();const password=String(req.body.password||'');
  if(email!==ADMIN_EMAIL||!safeEqual(password,ADMIN_PASSWORD))return res.status(401).json({error:'Invalid email or password.'});
  res.cookie('gp_admin',signSession(ADMIN_EMAIL),cookieOptions(8*60*60*1000));
  res.json({ok:true,email:ADMIN_EMAIL});
});
app.post('/api/admin/logout', (_req,res)=>{res.clearCookie('gp_admin',cookieOptions(0));res.json({ok:true})});
app.get('/api/admin/me', requireAdmin, (req,res)=>res.json({authenticated:true,email:req.admin.email}));

app.get('/api/admin/stats', requireAdmin, async (_req,res,next)=>{try{const r=await pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE created_at>=NOW()-INTERVAL '7 days')::int AS last7, COUNT(*) FILTER (WHERE status='new')::int AS new, COUNT(*) FILTER (WHERE status='contacted')::int AS contacted, COUNT(*) FILTER (WHERE status='won')::int AS won, COUNT(*) FILTER (WHERE status='closed')::int AS closed FROM enquiries`);res.json(r.rows[0])}catch(e){next(e)}});

app.get('/api/admin/requests', requireAdmin, async (req,res,next)=>{
  try{
    const q=clean(req.query.q,120),status=clean(req.query.status,30).toLowerCase(),service=clean(req.query.service,100);const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(100,Math.max(10,Number(req.query.limit)||25)),offset=(page-1)*limit;
    const where=[],params=[];const add=(sql,value)=>{params.push(value);where.push(sql.replace('?',`$${params.length}`))};
    if(q){params.push(`%${q}%`);const p=`$${params.length}`;where.push(`(name ILIKE ${p} OR company ILIKE ${p} OR email ILIKE ${p} OR phone ILIKE ${p} OR website ILIKE ${p} OR service ILIKE ${p} OR message ILIKE ${p})`)}
    if(status&&status!=='all')add('status = ?',status);if(service&&service.toLowerCase()!=='all')add('service = ?',service);
    const whereSql=where.length?`WHERE ${where.join(' AND ')}`:'';const count=await pool.query(`SELECT COUNT(*)::int AS total FROM enquiries ${whereSql}`,params);const total=count.rows[0].total;const dataParams=[...params,limit,offset];const rows=await pool.query(`SELECT * FROM enquiries ${whereSql} ORDER BY created_at DESC LIMIT $${dataParams.length-1} OFFSET $${dataParams.length}`,dataParams);
    res.json({items:rows.rows.map(rowToItem),total,page,limit,pages:Math.max(1,Math.ceil(total/limit))});
  }catch(e){next(e)}
});

app.get('/api/admin/requests/:id', requireAdmin, async (req,res,next)=>{try{const r=await pool.query('SELECT * FROM enquiries WHERE id=$1',[req.params.id]);if(!r.rows[0])return res.status(404).json({error:'Request not found.'});res.json(rowToItem(r.rows[0]))}catch(e){next(e)}});
app.patch('/api/admin/requests/:id', requireAdmin, async (req,res,next)=>{try{const sets=[],params=[];if(req.body.status!==undefined){const s=clean(req.body.status,30).toLowerCase();if(!ALLOWED_STATUS.has(s))return res.status(400).json({error:'Invalid status.'});params.push(s);sets.push(`status=$${params.length}`)}if(req.body.adminNote!==undefined){params.push(clean(req.body.adminNote,2000));sets.push(`admin_note=$${params.length}`)}if(!sets.length)return res.status(400).json({error:'Nothing to update.'});sets.push('updated_at=NOW()');params.push(req.params.id);const r=await pool.query(`UPDATE enquiries SET ${sets.join(', ')} WHERE id=$${params.length} RETURNING *`,params);if(!r.rows[0])return res.status(404).json({error:'Request not found.'});res.json({ok:true,item:rowToItem(r.rows[0])})}catch(e){next(e)}});
app.delete('/api/admin/requests/:id', requireAdmin, async (req,res,next)=>{try{const r=await pool.query('DELETE FROM enquiries WHERE id=$1 RETURNING id',[req.params.id]);if(!r.rowCount)return res.status(404).json({error:'Request not found.'});res.json({ok:true})}catch(e){next(e)}});

app.get('/api/admin/export.csv', requireAdmin, async (_req,res,next)=>{try{const r=await pool.query('SELECT * FROM enquiries ORDER BY created_at DESC');const rows=[['ID','Created At','Status','Name','Company','Email','Phone','Website','Service','Budget','Message','Admin Note'],...r.rows.map(x=>[x.id,x.created_at,x.status,x.name,x.company,x.email,x.phone,x.website,x.service,x.budget,x.message,x.admin_note])];const csv='\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\n');res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition',`attachment; filename="growthpilot-requests-${new Date().toISOString().slice(0,10)}.csv"`);res.send(csv)}catch(e){next(e)}});

app.use('/api', (_req,res)=>res.status(404).json({error:'API route not found'}));
app.use((err,_req,res,_next)=>{console.error(err);res.status(err.status||500).json({error:err.status?err.message:'Something went wrong on the server.'})});

let server;
(async()=>{try{await initDb();server=app.listen(PORT,'0.0.0.0',()=>console.log(`GrowthPilot Express API listening on port ${PORT}`))}catch(err){console.error('Failed to start:',err);process.exit(1)}})();
async function shutdown(){await pool.end().catch(()=>{});if(server)server.close(()=>process.exit(0));else process.exit(0)}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
