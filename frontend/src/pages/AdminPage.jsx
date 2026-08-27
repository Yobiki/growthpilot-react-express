import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { apiFetch, API_BASE } from '../api.js';
import '../admin.css';

const emptyStats = { total:0, new:0, contacted:0, won:0, closed:0, last7:0 };
const services = ['all','SEO','Meta Ads','Google Ads','SEO + Paid Advertising','Complete Digital Marketing'];
const statuses = ['all','new','contacted','won','closed'];

function niceDate(v){ return new Date(v).toLocaleString(undefined,{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}); }

export default function AdminPage(){
  const [auth, setAuth] = useState({ loading:true, email:'' });
  const [login, setLogin] = useState({ email:'', password:'', error:'', loading:false });
  const [stats, setStats] = useState(emptyStats);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [service, setService] = useState('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items:[], total:0, page:1, pages:1 });
  const [active, setActive] = useState(null);
  const [drawerStatus, setDrawerStatus] = useState('new');
  const [note, setNote] = useState('');
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = msg => { setToast(msg); setTimeout(()=>setToast(''),2300); };

  const loadStats = useCallback(async()=> setStats(await apiFetch('/admin/stats')),[]);
  const loadRequests = useCallback(async()=>{
    setLoadingRequests(true);
    try{
      const params = new URLSearchParams({ page:String(page), limit:'25', q:search, status, service });
      setData(await apiFetch(`/admin/requests?${params}`));
    } finally { setLoadingRequests(false); }
  },[page,search,status,service]);

  useEffect(()=>{ const t=setTimeout(()=>{setSearch(query.trim());setPage(1)},280); return()=>clearTimeout(t); },[query]);

  useEffect(()=>{
    (async()=>{
      try{ const me=await apiFetch('/admin/me'); setAuth({loading:false,email:me.email}); }
      catch{ setAuth({loading:false,email:''}); }
    })();
  },[]);

  useEffect(()=>{ if(auth.email){ Promise.all([loadStats(),loadRequests()]).catch(err=>{ if(err.status===401)setAuth({loading:false,email:''}); }); } },[auth.email,loadStats,loadRequests]);

  async function submitLogin(e){
    e.preventDefault(); setLogin(v=>({...v,error:'',loading:true}));
    try{
      const result = await apiFetch('/admin/login',{method:'POST',body:JSON.stringify({email:login.email,password:login.password})});
      setAuth({loading:false,email:result.email}); setLogin(v=>({...v,password:'',loading:false,error:''}));
    }catch(err){ setLogin(v=>({...v,loading:false,error:err.message})); }
  }
  async function logout(){ await apiFetch('/admin/logout',{method:'POST'}).catch(()=>{}); setAuth({loading:false,email:''}); }
  async function refresh(){ await Promise.all([loadStats(),loadRequests()]); showToast('Requests refreshed'); }
  async function openRequest(id){ const item=await apiFetch(`/admin/requests/${encodeURIComponent(id)}`); setActive(item); setDrawerStatus(item.status); setNote(item.adminNote||''); }
  async function updateActive(payload,msg){ const res=await apiFetch(`/admin/requests/${active.id}`,{method:'PATCH',body:JSON.stringify(payload)}); setActive(res.item); setDrawerStatus(res.item.status); setNote(res.item.adminNote||''); await Promise.all([loadStats(),loadRequests()]); showToast(msg); }
  async function deleteActive(){ if(!active || !window.confirm('Delete this request permanently?'))return; await apiFetch(`/admin/requests/${active.id}`,{method:'DELETE'}); setActive(null); await Promise.all([loadStats(),loadRequests()]); showToast('Request deleted'); }

  if(auth.loading) return <div className="admin-root"><div className="admin-loading">Checking admin session…</div></div>;
  if(!auth.email) return <div className="admin-root"><section className="admin-login"><form className="admin-login-card" onSubmit={submitLogin}><div className="admin-brand"><span className="admin-brand-mark">G</span><span>GrowthPilot Admin</span></div><h1>Welcome back.</h1><p>Sign in to view and manage website enquiries.</p><label className="admin-field">Admin Email<input autoComplete="username" type="email" required placeholder="admin@example.com" value={login.email} onChange={e=>setLogin(v=>({...v,email:e.target.value}))}/></label><label className="admin-field">Password<input autoComplete="current-password" type="password" required placeholder="Your admin password" value={login.password} onChange={e=>setLogin(v=>({...v,password:e.target.value}))}/></label><p className="admin-error">{login.error}</p><button className="admin-primary full" disabled={login.loading}>{login.loading?'Signing in…':'Sign in to dashboard'}</button></form></section></div>;

  return <div className="admin-root"><div className="admin-shell">
    <aside className="admin-sidebar"><div className="admin-brand"><span className="admin-brand-mark">G</span><span>GrowthPilot</span></div><a className="admin-nav active" href="/admin">▦ &nbsp; Website Requests</a><a className="admin-nav" href="/" target="_blank" rel="noreferrer">↗ &nbsp; View Website</a><div className="admin-side-bottom"><div className="admin-side-user"><small>Signed in as</small><strong>{auth.email}</strong><button className="admin-logout" onClick={logout}>Log out</button></div></div></aside>
    <main className="admin-main"><header className="admin-topbar"><div><h1>Website Requests</h1><p>View and manage all consultation enquiries.</p></div><div className="admin-top-actions"><a className="admin-ghost hide-mobile" href={`${API_BASE}/admin/export.csv`}>Export CSV</a><button className="admin-primary" onClick={refresh}>Refresh</button></div></header>
      <div className="admin-content"><section className="admin-stats">{[['Total requests',stats.total,'All time'],['New',stats.new,'Needs attention'],['Contacted',stats.contacted,'In follow-up'],['Won',stats.won,'Converted'],['Last 7 days',stats.last7,'Recent enquiries']].map(x=><div className="admin-stat" key={x[0]}><span>{x[0]}</span><strong>{x[1]}</strong><em>{x[2]}</em></div>)}</section>
        <section className="admin-panel"><div className="admin-toolbar"><input className="admin-search" placeholder="Search name, email, phone, company…" value={query} onChange={e=>setQuery(e.target.value)}/><select className="admin-filter" value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}>{statuses.map(x=><option value={x} key={x}>{x==='all'?'All statuses':x[0].toUpperCase()+x.slice(1)}</option>)}</select><select className="admin-filter" value={service} onChange={e=>{setService(e.target.value);setPage(1)}}>{services.map(x=><option value={x} key={x}>{x==='all'?'All services':x}</option>)}</select><div className="admin-result-count">{data.total} request{data.total===1?'':'s'}</div></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Date</th><th>Person</th><th>Phone</th><th>Service</th><th>Budget</th><th>Message</th><th>Status</th><th></th></tr></thead><tbody>{data.items.map(item=><tr key={item.id}><td>{niceDate(item.createdAt)}</td><td><div className="admin-person"><strong>{item.name}</strong><span>{item.email}{item.company?` · ${item.company}`:''}</span></div></td><td>{item.phone}</td><td>{item.service}</td><td>{item.budget||'—'}</td><td><div className="admin-message-preview" title={item.message}>{item.message}</div></td><td><span className={`admin-status admin-status-${item.status}`}>{item.status}</span></td><td><button className="admin-view-btn" onClick={()=>openRequest(item.id)}>View</button></td></tr>)}</tbody></table>{loadingRequests&&<div className="admin-loading">Loading requests…</div>}{!loadingRequests&&!data.items.length&&<div className="admin-empty">No requests found.</div>}</div>
          <div className="admin-pagination"><small>Page {data.page} of {data.pages}</small><div className="admin-pager"><button disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Previous</button><button disabled={page>=data.pages} onClick={()=>setPage(p=>Math.min(data.pages,p+1))}>Next</button></div></div>
        </section></div>
    </main>
  </div>

  <AnimatePresence>{active&&<><motion.div className="admin-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setActive(null)}/><motion.aside className="admin-drawer" initial={{x:'105%'}} animate={{x:0}} exit={{x:'105%'}} transition={{duration:.32,ease:[.16,1,.3,1]}}><div className="admin-drawer-head"><h2>Request details</h2><button className="admin-close" onClick={()=>setActive(null)}>×</button></div><div className="admin-drawer-body"><div className="admin-detail-grid"><div className="admin-detail"><small>Name</small><strong>{active.name}</strong></div><div className="admin-detail"><small>Company</small><strong>{active.company||'—'}</strong></div><div className="admin-detail"><small>Email</small><a href={`mailto:${active.email}`}>{active.email}</a></div><div className="admin-detail"><small>Phone</small><a href={`tel:${active.phone}`}>{active.phone}</a></div><div className="admin-detail"><small>Service</small><strong>{active.service}</strong></div><div className="admin-detail"><small>Budget</small><strong>{active.budget||'—'}</strong></div><div className="admin-detail full"><small>Website</small>{active.website?<a target="_blank" rel="noreferrer" href={active.website}>{active.website}</a>:<strong>—</strong>}</div><div className="admin-detail full"><small>Received</small><strong>{niceDate(active.createdAt)}</strong></div><div className="admin-detail full"><small>Message</small><div className="admin-request-message">{active.message}</div></div></div>
    <div className="admin-drawer-section"><h3>Manage request</h3><div className="admin-drawer-actions"><select value={drawerStatus} onChange={e=>setDrawerStatus(e.target.value)}>{statuses.filter(x=>x!=='all').map(x=><option value={x} key={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select><button className="admin-primary" onClick={()=>updateActive({status:drawerStatus},'Status updated')}>Save status</button></div></div>
    <div className="admin-drawer-section"><h3>Private admin note</h3><textarea className="admin-note" value={note} onChange={e=>setNote(e.target.value)} placeholder="Add follow-up notes…"/><button className="admin-ghost" onClick={()=>updateActive({adminNote:note},'Note saved')}>Save note</button></div><div className="admin-drawer-section"><button className="admin-danger" onClick={deleteActive}>Delete request</button></div></div></motion.aside></>}</AnimatePresence>
  <AnimatePresence>{toast&&<motion.div className="admin-toast" initial={{opacity:0,y:40}} animate={{opacity:1,y:0}} exit={{opacity:0,y:40}}>{toast}</motion.div>}</AnimatePresence>
  </div>;
}
