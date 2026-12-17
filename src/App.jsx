import { useEffect, useState } from 'react'
import { supabase, configured } from './supabase'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!configured) return setLoading(false)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (!configured) {
    return (
      <main className="screen center">
        <h1>Setup needed</h1>
        <p className="muted">Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.</p>
      </main>
    )
  }
  if (loading) return <main className="screen center"><p className="muted">Loading…</p></main>
  return session ? <Items session={session} /> : <Auth />
}

function Auth() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const fn = mode === 'signin' ? supabase.auth.signInWithPassword : supabase.auth.signUp
    const { data, error } = await fn.call(supabase.auth, { email, password })
    setBusy(false)
    if (error) return setMsg(error.message)
    if (mode === 'signup' && !data.session) setMsg('Check your email to confirm your account.')
  }

  return (
    <main className="screen center">
      <div className="card">
        <h1>{mode === 'signin' ? 'Sign in' : 'Create account'}</h1>
        <form onSubmit={submit} className="stack">
          <label>
            Email
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Sign up'}
          </button>
        </form>
        {msg && <p className="msg" role="status">{msg}</p>}
        <button className="btn link" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
          {mode === 'signin' ? 'No account? Sign up' : 'Have an account? Sign in'}
        </button>
      </div>
    </main>
  )
}

function Items({ session }) {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('items').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setItems(data)
  }

  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const t = title.trim()
    if (!t) return
    setTitle('')
    const { error } = await supabase.from('items').insert({ title: t })
    if (error) setError(error.message)
    load()
  }

  async function toggle(item) {
    setItems((xs) => xs.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))
    const { error } = await supabase.from('items').update({ done: !item.done }).eq('id', item.id)
    if (error) { setError(error.message); load() }
  }

  async function remove(item) {
    setItems((xs) => xs.filter((x) => x.id !== item.id))
    const { error } = await supabase.from('items').delete().eq('id', item.id)
    if (error) { setError(error.message); load() }
  }

  return (
    <main className="screen">
      <header className="bar">
        <h1>My items</h1>
        <button className="btn ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>
      <p className="muted small">{session.user.email}</p>
      <form onSubmit={add} className="row">
        <input aria-label="New item" placeholder="Add an item" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn primary">Add</button>
      </form>
      {error && <p className="msg error" role="alert">{error}</p>}
      <ul className="list">
        {items.map((it) => (
          <li key={it.id} className="item">
            <label className="check">
              <input type="checkbox" checked={it.done} onChange={() => toggle(it)} />
              <span className={it.done ? 'done' : ''}>{it.title}</span>
            </label>
            <button className="btn icon" aria-label={`Delete ${it.title}`} onClick={() => remove(it)}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </li>
        ))}
        {items.length === 0 && <li className="muted empty">Nothing yet. Add your first item.</li>}
      </ul>
    </main>
  )
}
