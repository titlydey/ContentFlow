import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3, FileText, LayoutDashboard, Plus, Search, Settings, Trash2,
  Edit3, Eye, X, CheckCircle2, Clock3, Save, Menu, Globe2
} from 'lucide-react';
import { seedContent } from './data/seed';

const emptyForm = {
  title: '',
  type: 'Article',
  status: 'Draft',
  author: 'Titly Dey',
  excerpt: '',
  body: '',
  slug: ''
};

function App() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('contentflow-items');
    return saved ? JSON.parse(saved) : seedContent;
  });
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [activeId, setActiveId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('contentflow-items', JSON.stringify(items));
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter(item => {
      const matchesQuery = `${item.title} ${item.type} ${item.author}`.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, query, statusFilter]);

  const stats = {
    total: items.length,
    published: items.filter(i => i.status === 'Published').length,
    draft: items.filter(i => i.status === 'Draft').length,
    scheduled: items.filter(i => i.status === 'Scheduled').length
  };

  const openCreate = () => {
    setForm(emptyForm);
    setActiveId(null);
    setModal('edit');
  };

  const openEdit = item => {
    setForm(item);
    setActiveId(item.id);
    setModal('edit');
  };

  const openPreview = item => {
    setForm(item);
    setModal('preview');
  };

  const saveItem = e => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    const normalized = {
      ...form,
      title,
      slug: (form.slug || title).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      updated: new Date().toISOString().slice(0, 10)
    };
    if (activeId) {
      setItems(prev => prev.map(item => item.id === activeId ? { ...normalized, id: activeId } : item));
    } else {
      setItems(prev => [{ ...normalized, id: Date.now() }, ...prev]);
    }
    setModal(null);
  };

  const deleteItem = id => {
    if (window.confirm('Delete this content item?')) {
      setItems(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark">CF</div><span>ContentFlow</span></div>
        <nav>
          <button className="nav-item active"><LayoutDashboard size={18}/> Dashboard</button>
          <button className="nav-item"><FileText size={18}/> Content</button>
          <button className="nav-item"><BarChart3 size={18}/> Analytics</button>
          <button className="nav-item"><Globe2 size={18}/> Website</button>
          <button className="nav-item"><Settings size={18}/> Settings</button>
        </nav>
        <div className="sidebar-card">
          <strong>Portfolio project</strong>
          <p>React CMS demonstrating content workflows, responsive UI and CRUD operations.</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu size={21}/></button>
          <div>
            <h1>Content Dashboard</h1>
            <p>Manage website content, publishing status and updates.</p>
          </div>
          <button className="primary" onClick={openCreate}><Plus size={18}/> New Content</button>
        </header>

        <section className="stats-grid">
          <Stat label="Total content" value={stats.total} icon={<FileText size={20}/>} />
          <Stat label="Published" value={stats.published} icon={<CheckCircle2 size={20}/>} />
          <Stat label="Drafts" value={stats.draft} icon={<Edit3 size={20}/>} />
          <Stat label="Scheduled" value={stats.scheduled} icon={<Clock3 size={20}/>} />
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Website Content</h2>
              <p>Create, update, preview and organize publishable content.</p>
            </div>
            <div className="filters">
              <label className="search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search content" /></label>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option>All</option><option>Published</option><option>Draft</option><option>Scheduled</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Content</th><th>Type</th><th>Status</th><th>Author</th><th>Updated</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    <td><strong>{item.title}</strong><span className="subline">/{item.slug}</span></td>
                    <td>{item.type}</td>
                    <td><span className={`status ${item.status.toLowerCase()}`}>{item.status}</span></td>
                    <td>{item.author}</td>
                    <td>{item.updated}</td>
                    <td className="actions">
                      <button title="Preview" onClick={() => openPreview(item)}><Eye size={17}/></button>
                      <button title="Edit" onClick={() => openEdit(item)}><Edit3 size={17}/></button>
                      <button title="Delete" onClick={() => deleteItem(item.id)}><Trash2 size={17}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <div className="empty">No content matches your filters.</div>}
          </div>
        </section>
      </main>

      {modal === 'edit' && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-head"><div><h2>{activeId ? 'Edit Content' : 'Create Content'}</h2><p>Update the fields and publishing status.</p></div><button className="icon-button" onClick={() => setModal(null)}><X/></button></div>
            <form onSubmit={saveItem} className="form-grid">
              <label className="full">Title<input required value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="Enter content title"/></label>
              <label>Content type<select value={form.type} onChange={e => setForm({...form, type:e.target.value})}><option>Article</option><option>Landing Page</option><option>Banner</option><option>Announcement</option></select></label>
              <label>Status<select value={form.status} onChange={e => setForm({...form, status:e.target.value})}><option>Draft</option><option>Published</option><option>Scheduled</option></select></label>
              <label>Author<input value={form.author} onChange={e => setForm({...form, author:e.target.value})}/></label>
              <label>Slug<input value={form.slug} onChange={e => setForm({...form, slug:e.target.value})} placeholder="auto-generated-from-title"/></label>
              <label className="full">Short description<textarea rows="2" value={form.excerpt} onChange={e => setForm({...form, excerpt:e.target.value})}/></label>
              <label className="full">Content body<textarea rows="7" value={form.body} onChange={e => setForm({...form, body:e.target.value})}/></label>
              <div className="form-actions full"><button type="button" className="secondary" onClick={() => setModal(null)}>Cancel</button><button className="primary" type="submit"><Save size={17}/> Save Content</button></div>
            </form>
          </div>
        </div>
      )}

      {modal === 'preview' && (
        <div className="modal-backdrop">
          <div className="modal preview-modal">
            <div className="modal-head"><div><span className={`status ${form.status.toLowerCase()}`}>{form.status}</span><h2>{form.title}</h2></div><button className="icon-button" onClick={() => setModal(null)}><X/></button></div>
            <div className="preview-page"><p className="eyebrow">{form.type} · {form.author}</p><h1>{form.title}</h1><p className="lead">{form.excerpt}</p><div className="hero-placeholder">Website content preview</div><p>{form.body}</p><button>Primary call to action</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({label, value, icon}) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>;
}

export default App;
