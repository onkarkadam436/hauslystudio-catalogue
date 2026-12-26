import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { LogIn, LogOut, Plus, Pencil, Trash2, Upload, X, Save, Search, Image as ImageIcon } from 'lucide-react';
import { supabase, isSupabaseConfigured, adminUserId, adminEmail, adminUsername, isAdminUser } from '../lib/supabase';
import { DEFAULT_WHATSAPP_NUMBER, normaliseWhatsAppNumber, publishWhatsAppNumber } from '../lib/whatsapp';

const emptyForm = { product_code: '', name: '', size: 'A4', price: '', availability: 'Available', image_url: '', is_bestseller: false };

export default function Admin() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState([]);
  const [productNumberSearch, setProductNumberSearch] = useState('');
  const [importing, setImporting] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [whatsAppNumber, setWhatsAppNumber] = useState(DEFAULT_WHATSAPP_NUMBER);
  const [newWhatsAppNumber, setNewWhatsAppNumber] = useState(DEFAULT_WHATSAPP_NUMBER);
  const [savingWhatsApp, setSavingWhatsApp] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [selectedImage, setSelectedImage] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }

    // Let Supabase's auth listener be the single source of truth for session
    // state. Calling getSession() in parallel can resolve after SIGNED_IN and
    // overwrite the newly authenticated session with an older null session.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session && isAdminUser(session.user)) loadProducts(); }, [session]);

  useEffect(() => {
    if (session && !isAdminUser(session.user)) {
      setError('This Supabase account is not authorised to manage the Hausly catalogue.');
      setSession(null);
      supabase.auth.signOut();
    }
  }, [session]);

  async function loadProducts() {
    setError('');
    const { data, error: loadError } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (loadError) setError(loadError.message);
    else setProducts(data || []);
    const reviewResult = await supabase.from('product_reviews').select('*').order('created_at', { ascending: false });
    if (!reviewResult.error) setReviews(reviewResult.data || []);
    const settingResult = await supabase.from('site_settings').select('setting_value').eq('setting_key', 'whatsapp_number').maybeSingle();
    if (!settingResult.error && settingResult.data?.setting_value) {
      const number = normaliseWhatsAppNumber(settingResult.data.setting_value);
      setWhatsAppNumber(number);
      setNewWhatsAppNumber(number);
    }
  }

  async function saveWhatsAppNumber(event) {
    event.preventDefault();
    const number = normaliseWhatsAppNumber(newWhatsAppNumber);
    if (!/^91[6-9][0-9]{9}$/.test(number)) { setError('Enter a valid 10-digit Indian mobile number.'); return; }
    setSavingWhatsApp(true); setError(''); setMessage('');
    const { error: saveError } = await supabase.from('site_settings').upsert({ setting_key: 'whatsapp_number', setting_value: number, updated_at: new Date().toISOString() }, { onConflict: 'setting_key' });
    if (saveError) setError('Could not save WhatsApp number. Run supabase_whatsapp_settings.sql in Supabase SQL Editor, then try again. ' + saveError.message);
    else { setWhatsAppNumber(number); setNewWhatsAppNumber(number); publishWhatsAppNumber(number); setMessage('WhatsApp enquiry number updated successfully.'); }
    setSavingWhatsApp(false);
  }

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    if (username.trim().toLowerCase() !== adminUsername.toLowerCase()) {
      setError('Incorrect admin username.');
      setBusy(false);
      return;
    }
    if (!adminEmail) {
      setError('Admin email is not configured. Set VITE_SUPABASE_ADMIN_EMAIL in Cloudflare.');
      setBusy(false);
      return;
    }
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: adminEmail, password });
    if (loginError) setError(loginError.message);
    else if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      setError('This Supabase account is not authorised to manage the Hausly catalogue.');
    } else setSession(data.session);
    setBusy(false);
  }

  async function logout() {
    setBusy(true);
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) setError(logoutError.message);
    else { setSession(null); navigate('/'); }
    setBusy(false);
  }

  function updateFormField(field, value) { setForm(current => ({ ...current, [field]: value })); }

  function openNew() { setEditing(null); setForm(emptyForm); setSelectedImage(null); setError(''); setMessage(''); setShowForm(true); }
  function openEdit(product) {
    setEditing(product.id);
    setSelectedImage(null);
    setForm({
      product_code: product.product_code || '',
      name: product.name || '',
      size: product.size || '',
      price: product.price ?? '',
      availability: product.availability || 'Available',
      image_url: product.image_url || '',
      is_bestseller: Boolean(product.is_bestseller)
    });
    setError('');
    setMessage('');
    setShowForm(true);
  }

  async function uploadImage(file) {
    if (!file) return null;
    if (!file.type.startsWith('image/')) { setError('Please select a valid JPG, PNG or WebP image.'); return null; }
    if (file.size > 8 * 1024 * 1024) { setError('Image must be 8 MB or smaller.'); return null; }
    setBusy(true);
    setError('');
    try {
      const bitmap = await createImageBitmap(file);
      const targetWidth = 1169;
      const targetHeight = 1557;
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const scale = Math.max(targetWidth / bitmap.width, targetHeight / bitmap.height);
      const drawWidth = bitmap.width * scale;
      const drawHeight = bitmap.height * scale;
      const offsetX = (targetWidth - drawWidth) / 2;
      const offsetY = (targetHeight - drawHeight) / 2;
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, targetWidth, targetHeight);
      context.drawImage(bitmap, offsetX, offsetY, drawWidth, drawHeight);
      bitmap.close();
      const resizedBlob = await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not process image.')), 'image/webp', 0.9));
      const path = crypto.randomUUID() + '.webp';
      const { error: uploadError } = await supabase.storage.from('frame-images').upload(path, resizedBlob, { upsert: false, contentType: 'image/webp' });
      if (uploadError) { setError('Image upload failed: ' + uploadError.message); return null; }
      const { data } = supabase.storage.from('frame-images').getPublicUrl(path);
      setForm(current => ({ ...current, image_url: data.publicUrl }));
      setSelectedImage(null);
      return data.publicUrl;
    } catch (uploadException) {
      setError('Image upload failed: ' + (uploadException.message || 'Please try again.'));
      return null;
    } finally { setBusy(false); }
  }

  async function saveProduct(event) {
    event.preventDefault();
    let imageUrl = form.image_url.trim();
    if (!imageUrl && selectedImage) imageUrl = await uploadImage(selectedImage);
    if (!imageUrl) { setError('Please choose an image and wait for the upload to finish before saving.'); return; }
    setBusy(true);
    setError('');
    setMessage('');
    const payload = {
      product_code: form.product_code.trim(),
      name: form.name.trim(),
      size: form.size.trim(),
      // Keep the price as an explicit numeric value for both INSERT and UPDATE.
      // Existing rows may have NULL prices from before the price field was added.
      price: Number(String(form.price).trim()),
      availability: form.availability.trim(),
      image_url: imageUrl,
      is_bestseller: Boolean(form.is_bestseller)
    };
    if (!Number.isFinite(payload.price) || payload.price < 0) {
      setError('Enter a valid price greater than or equal to ₹0.');
      setBusy(false);
      return;
    }
    const result = editing
      ? await supabase.from('products').update({ ...payload, price: payload.price }).eq('id', editing).select('id, price').maybeSingle()
      : await supabase.from('products').insert({ ...payload, price: payload.price }).select('id, price').single();
    if (result.error) setError(result.error.code === '23505' ? 'This product number already exists. Please use a unique code.' : result.error.message);
    else if (!result.data) setError('The frame was not updated. Please check the admin permissions and try again.');
    else {
      setSelectedImage(null);
      setMessage(editing ? 'Frame updated successfully.' : 'Frame added successfully.');
      setShowForm(false);
      await loadProducts();
    }
    setBusy(false);
  }


  async function importProducts(event) {
    const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
    setImporting(true); setError(''); setMessage('');
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' });
      if (!rows.length) throw new Error('The selected file has no product rows.');
      const normalise = value => String(value ?? '').trim();
      const key = value => normalise(value).toLowerCase().replace(/[\s_-]+/g, '');
      const existing = new Set(products.map(p => normalise(p.product_code).toLowerCase()));
      const seen = new Set();
      const payloads = rows.map((row, index) => {
        const cells = Object.fromEntries(Object.entries(row).map(([k,v]) => [key(k),v]));
        const product_code = normalise(cells.productcode || cells.sku);
        const name = normalise(cells.name || cells.productname);
        const size = normalise(cells.size || cells.framesize);
        const image_url = normalise(cells.imageurl || cells.image);
        const priceText = normalise(cells.price || cells.mrp).replace(/[₹,]/g,'');
        const price = Number(priceText);
        const availability = normalise(cells.availability || cells.stockstatus) || 'Available';
        const codeKey = product_code.toLowerCase();
        if (!product_code || !name || !size || !image_url || !priceText || !Number.isFinite(price) || price < 0) throw new Error('Row ' + (index+2) + ': product_code, name, size, price and image_url are required.');
        if (!/^https?:\/\//i.test(image_url)) throw new Error('Row ' + (index+2) + ': image_url must be a public http(s) URL.');
        if (existing.has(codeKey) || seen.has(codeKey)) throw new Error('Row ' + (index+2) + ': duplicate product code "' + product_code + '".');
        seen.add(codeKey);
        const bestseller = String(cells.isbestseller || cells.bestseller || '').toLowerCase();
        return { product_code, name, size, price, availability, image_url, is_bestseller: ['true','yes','1'].includes(bestseller) };
      });
      const { error: importError } = await supabase.from('products').insert(payloads);
      if (importError) throw new Error(importError.code === '23505' ? 'A product code already exists. Check the file and try again.' : importError.message);
      setMessage('Successfully imported ' + payloads.length + ' product' + (payloads.length===1?'':'s') + '.');
      await loadProducts();
    } catch (e) { setError('Bulk upload failed: ' + (e.message || 'Please check the file and try again.')); }
    finally { setImporting(false); }
  }
  function downloadImportTemplate() {
    const worksheet = XLSX.utils.aoa_to_sheet([['product_code','name','size','price','availability','image_url','is_bestseller'],['HS-001','Porsche 911 GT3','A4',799,'Available','https://example.com/frame.jpg','false']]);
    const workbook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
    XLSX.writeFile(workbook, 'hausly-product-upload-template.xlsx');
  }

  async function updateReviewStatus(review, status) {
    setBusy(true); setError('');
    const { error: reviewError } = await supabase.from('product_reviews').update({ status }).eq('id', review.id);
    if (reviewError) setError(reviewError.message); else { setMessage('Review '+status+'.'); await loadProducts(); }
    setBusy(false);
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete ${product.name} (${product.product_code})? This cannot be undone.`)) return;
    setBusy(true);
    setError('');
    const { error: deleteError } = await supabase.from('products').delete().eq('id', product.id);
    if (deleteError) setError(deleteError.message);
    else { setMessage('Frame deleted.'); await loadProducts(); }
    setBusy(false);
  }

  const visibleProducts = products.filter(product => String(product.product_code || '').toLowerCase().includes(productNumberSearch.trim().toLowerCase()));

  if (!isSupabaseConfigured) return <main className="admin-shell"><div className="admin-panel"><h1>Admin setup required</h1><p>Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to Cloudflare environment variables, then redeploy.</p></div></main>;
  if (!adminUserId || !adminEmail) return <main className="admin-shell"><div className="login-panel"><h1>Admin setup required</h1><p>Set VITE_SUPABASE_ADMIN_EMAIL and VITE_SUPABASE_ADMIN_USER_ID for your authorised Supabase Auth user in Cloudflare, then redeploy.</p></div></main>;
  if (!authReady) return <main className="admin-shell"><div className="login-panel"><p>Checking admin session…</p></div></main>;

  if (!session) return <main className="admin-shell">
    <form className="login-panel" onSubmit={login}>
      <span className="eyebrow">HAUSLY STUDIO · SECURE AREA</span>
      <h1>Admin Space</h1>
      <p>Sign in with your authorised Hausly Studio admin account.</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <label>Admin username<input type="text" autoComplete="username" required value={username} onChange={event=>setUsername(event.target.value)} placeholder={adminUsername}/></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event=>setPassword(event.target.value)}/></label>
      <button className="primary-button" disabled={busy}><LogIn size={17}/>{busy ? 'Signing in…' : 'Sign in'}</button>
      <button type="button" className="text-button" onClick={()=>navigate('/')}>Back to public catalogue</button>
    </form>
  </main>;

  return <main className="admin-shell"><div className="admin-dashboard">
    <div className="admin-top"><div><span className="eyebrow">HAUSLY STUDIO</span><h1>Catalogue manager</h1><p>Add and update the frames shown on your public website.</p></div><button className="outline-button" onClick={logout} disabled={busy}><LogOut size={16}/> Sign out</button></div>
    {message && <div className="form-success" role="status">{message}</div>}
    {error && <div className="form-error" role="alert">{error}</div>}
    <section className="admin-settings-card"><div><span className="eyebrow">PUBLIC ENQUIRIES</span><h2>WhatsApp number</h2><p>Change the number customers contact from product enquiries, custom orders and the cart.</p></div><form className="admin-whatsapp-form" onSubmit={saveWhatsAppNumber}><label htmlFor="admin-whatsapp-number">WhatsApp mobile number</label><div className="admin-whatsapp-controls"><span className="admin-whatsapp-prefix">+91</span><input id="admin-whatsapp-number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} pattern="[6-9][0-9]{9}" required value={newWhatsAppNumber.replace(/^91/, '')} onChange={event=>setNewWhatsAppNumber('91'+event.target.value.replace(/\D/g, '').slice(0,10))} placeholder="10-digit mobile number"/><button className="primary-button" type="submit" disabled={savingWhatsApp}>{savingWhatsApp?'Saving…':'Save number'}</button></div><small>Current enquiry number: +{whatsAppNumber}</small></form></section>
    <section className="admin-metrics" aria-label="Catalogue analytics"><article><span>Total products</span><strong>{products.length}</strong></article><article><span>Available stock</span><strong>{products.filter(p=>['available','in stock'].includes(String(p.availability||'').toLowerCase())).length}</strong></article><article><span>Out of stock</span><strong>{products.filter(p=>String(p.availability||'').toLowerCase().includes('out of stock')||String(p.availability||'').toLowerCase().includes('unavailable')).length}</strong></article></section><div className="admin-toolbar"><strong>{visibleProducts.length} of {products.length} frame{products.length===1?'':'s'}</strong><div className="admin-toolbar-actions"><label className="admin-search"><Search size={17}/><input type="search" value={productNumberSearch} onChange={event=>setProductNumberSearch(event.target.value)} placeholder="Search product number…" aria-label="Search by product number"/></label><label className="bulk-upload-button"><Upload size={16}/>{importing?'Importing…':'Bulk upload'}<input type="file" accept=".csv,.xlsx,.xls" onChange={importProducts} disabled={importing}/></label><button className="outline-button" type="button" onClick={downloadImportTemplate}>Download template</button><button className="primary-button" onClick={openNew}><Plus size={17}/> Add new frame</button></div></div>
    {showForm && <form className="product-form" onSubmit={saveProduct}>
      <div className="form-title"><h2>{editing ? 'Edit frame' : 'Add new frame'}</h2><button type="button" className="icon-button" aria-label="Close form" onClick={()=>setShowForm(false)}><X/></button></div>
      <div className="form-grid">
        <label>Unique product number<input required maxLength={60} value={form.product_code} onChange={event=>updateFormField('product_code',event.target.value)} placeholder="e.g. HS-001"/></label>
        <label>Frame name<input required maxLength={160} value={form.name} onChange={event=>updateFormField('name',event.target.value)} placeholder="e.g. Porsche 911 GT3"/></label>
        <label>Size<input required maxLength={80} value={form.size} onChange={event=>updateFormField('size',event.target.value)} placeholder="e.g. A4 / 8 × 12 inch"/></label>
        <label>Price (INR)<input type="number" required min="0" step="0.01" value={form.price} onChange={event=>updateFormField('price',event.target.value)} placeholder="e.g. 799"/></label>
        <label>Availability<select value={form.availability} onChange={event=>updateFormField('availability',event.target.value)}><option>Available</option><option>Out of stock</option><option>Made to order</option><option>Coming soon</option></select></label>
        <label className="bestseller-toggle"><span>Feature in Bestsellers</span><input type="checkbox" checked={form.is_bestseller} onChange={event=>updateFormField('is_bestseller',event.target.checked)}/></label>
      </div>
      <label className="upload-label"><span><Upload size={18}/> Upload frame image</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{ const file=event.target.files?.[0] || null; setSelectedImage(file); if(file) uploadImage(file); }}/><small>JPG, PNG or WebP · maximum 8 MB</small></label>
      {form.image_url && <div className="image-preview"><img src={form.image_url} alt="Frame preview"/><button type="button" className="text-button" onClick={()=>{setForm({...form,image_url:''});setSelectedImage(null);}}>Remove image</button></div>}
      <div className="form-actions"><button type="button" className="outline-button" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary-button" disabled={busy}><Save size={16}/>{busy ? 'Saving…' : 'Save frame'}</button></div>
    </form>}
    <section className="admin-reviews"><div className="form-title"><h2>Customer reviews</h2><span>{reviews.filter(r=>r.status==='pending').length} pending</span></div><p>Only approved reviews appear on the public catalogue.</p>{reviews.length ? reviews.map(review=><div className="admin-review-row" key={review.id}><div><strong>{review.customer_name} · {'★'.repeat(review.rating)}</strong><p>{review.review_text}</p><small>{review.status}</small></div>{review.status==='pending'&&<><button className="outline-button" disabled={busy} onClick={()=>updateReviewStatus(review,'approved')}>Approve</button><button className="text-button" disabled={busy} onClick={()=>updateReviewStatus(review,'rejected')}>Reject</button></>}</div>) : <p>No customer reviews yet.</p>}</section>
    <div className="admin-list admin-product-grid">
      {visibleProducts.map(product=><article className="admin-product-card" key={product.id}>
        <div className="admin-product-card-image">{product.image_url ? <img src={product.image_url} alt={product.name}/> : <ImageIcon/>}<span className={String(product.availability||'').toLowerCase()==='available'?'admin-available':''}>{product.availability}</span></div>
        <div className="admin-product-card-copy"><small>{product.product_code}</small><strong>{product.name}</strong><span>{product.size} · ₹{Number(product.price || 0).toLocaleString('en-IN')}</span></div>
        <div className="admin-product-card-actions"><button className="icon-button" aria-label={`Edit ${product.name}`} onClick={()=>openEdit(product)}><Pencil size={16}/></button><button className="icon-button danger-icon" aria-label={`Delete ${product.name}`} onClick={()=>deleteProduct(product)} disabled={busy}><Trash2 size={16}/></button></div>
      </article>)}
      {!visibleProducts.length && <div className="empty-state"><ImageIcon size={28}/><h3>{products.length ? 'No matching frames' : 'No frames added yet'}</h3><p>{products.length ? 'Try another product number.' : 'Use “Add new frame” to publish your first product.'}</p></div>}
    </div>
  </div></main>;
}
