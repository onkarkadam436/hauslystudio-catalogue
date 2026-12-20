import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, LogOut, Plus, Pencil, Trash2, Upload, X, Save, Image as ImageIcon } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const emptyForm = { product_code: '', name: '', size: 'A4', availability: 'Available', image_url: '' };
export default function Admin() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [products, setProducts] = useState([]); const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null); const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (session) loadProducts(); }, [session]);
  async function loadProducts() {
    const { data, error: e } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (e) setError(e.message); else setProducts(data || []);
  }
  async function login(e) {
    e.preventDefault(); setBusy(true); setError('');
    const { data, error: e2 } = await supabase.auth.signInWithPassword({ email, password });
    if (e2) setError(e2.message); else setSession(data.session);
    setBusy(false);
  }
  async function logout() { await supabase.auth.signOut(); setSession(null); navigate('/'); }
  function openNew() { setEditing(null); setForm(emptyForm); setError(''); setShowForm(true); }
  function openEdit(p) { setEditing(p.id); setForm({ product_code:p.product_code || '', name:p.name || '', size:p.size || '', availability:p.availability || 'Available', image_url:p.image_url || '' }); setError(''); setShowForm(true); }
  async function uploadImage(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please select an image file.'); return; }
    if (file.size > 8 * 1024 * 1024) { setError('Image must be 8 MB or smaller.'); return; }
    setBusy(true); setError('');
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('frame-images').upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) setError(uploadError.message);
    else { const { data } = supabase.storage.from('frame-images').getPublicUrl(path); setForm(f => ({ ...f, image_url: data.publicUrl })); }
    setBusy(false);
  }
  async function saveProduct(e) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    const payload = { product_code: form.product_code.trim(), name: form.name.trim(), size: form.size.trim(), availability: form.availability.trim(), image_url: form.image_url.trim() || null };
    const result = editing ? await supabase.from('products').update(payload).eq('id', editing) : await supabase.from('products').insert(payload);
    if (result.error) setError(result.error.message); else { setMessage(editing ? 'Frame updated.' : 'Frame added.'); setShowForm(false); await loadProducts(); }
    setBusy(false);
  }
  async function deleteProduct(p) {
    if (!window.confirm(`Delete ${p.name} (${p.product_code})? This cannot be undone.`)) return;
    const { error: e } = await supabase.from('products').delete().eq('id', p.id);
    if (e) setError(e.message); else { setMessage('Frame deleted.'); await loadProducts(); }
  }
  if (!isSupabaseConfigured) return <main className="admin-shell"><div className="admin-panel"><h1>Admin setup required</h1><p>Add your Supabase URL and publishable key to the project environment variables first.</p></div></main>;
  if (!session) return <main className="admin-shell"><form className="login-panel" onSubmit={login}><span className="eyebrow">HAUSLY STUDIO · SECURE AREA</span><h1>Admin Login</h1><p>Sign in to manage your frame catalogue.</p>{error && <div className="form-error">{error}</div>}<label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary-button" disabled={busy}><LogIn size={17}/>{busy ? 'Signing in…' : 'Sign in'}</button><button type="button" className="text-button" onClick={()=>navigate('/')}>Back to public catalogue</button></form></main>;
  return <main className="admin-shell"><div className="admin-dashboard"><div className="admin-top"><div><span className="eyebrow">HAUSLY STUDIO</span><h1>Catalogue manager</h1><p>Add and update the frames shown on your public website.</p></div><button className="outline-button" onClick={logout}><LogOut size={16}/> Sign out</button></div>
    {message && <div className="form-success">{message}</div>}{error && <div className="form-error">{error}</div>}
    <div className="admin-toolbar"><strong>{products.length} frame{products.length===1?'':'s'}</strong><button className="primary-button" onClick={openNew}><Plus size={17}/> Add new frame</button></div>
    {showForm && <form className="product-form" onSubmit={saveProduct}><div className="form-title"><h2>{editing ? 'Edit frame' : 'Add new frame'}</h2><button type="button" className="icon-button" onClick={()=>setShowForm(false)}><X/></button></div><div className="form-grid"><label>Unique product number<input required value={form.product_code} onChange={e=>setForm({...form,product_code:e.target.value})} placeholder="e.g. HS-001"/></label><label>Frame name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Porsche 911 GT3"/></label><label>Size<input required value={form.size} onChange={e=>setForm({...form,size:e.target.value})} placeholder="e.g. A4 / 8 × 12 inch"/></label><label>Availability<select value={form.availability} onChange={e=>setForm({...form,availability:e.target.value})}><option>Available</option><option>Out of stock</option><option>Made to order</option><option>Coming soon</option></select></label></div><label className="upload-label"><span><Upload size={18}/> Upload frame image</span><input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0])}/><small>JPG, PNG or WebP · maximum 8 MB</small></label>{form.image_url && <div className="image-preview"><img src={form.image_url} alt="Frame preview"/><button type="button" className="text-button" onClick={()=>setForm({...form,image_url:''})}>Remove image</button></div>}<div className="form-actions"><button type="button" className="outline-button" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary-button" disabled={busy}><Save size={16}/>{busy ? 'Saving…' : 'Save frame'}</button></div></form>}
    <div className="admin-list">{products.map(p=><div className="admin-row" key={p.id}><div className="admin-thumb">{p.image_url ? <img src={p.image_url} alt=""/> : <ImageIcon/>}</div><div className="admin-product"><strong>{p.name}</strong><span>{p.product_code} · {p.size} · {p.availability}</span></div><button className="icon-button" aria-label="Edit frame" onClick={()=>openEdit(p)}><Pencil size={17}/></button><button className="icon-button danger-icon" aria-label="Delete frame" onClick={()=>deleteProduct(p)}><Trash2 size={17}/></button></div>)}{!products.length && <div className="empty-state"><ImageIcon size={28}/><h3>No frames added yet</h3><p>Use “Add new frame” to publish your first product.</p></div>}</div>
  </div></main>;
}
