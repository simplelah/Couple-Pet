import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth'
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { auth, db, configured } from './firebase'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!configured) return setLoading(false)
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
  }, [])

  if (!configured) {
    return (
      <main className="screen center">
        <h1>Setup needed</h1>
        <p className="muted">Set the VITE_FIREBASE_* variables (see .env.example).</p>
      </main>
    )
  }
  if (loading) return <main className="screen center"><p className="muted">Loading…</p></main>
  return user ? <Items user={user} /> : <Auth />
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
    const fn = mode === 'signin' ? signInWithEmailAndPassword : createUserWithEmailAndPassword
    try {
      await fn(auth, email, password)
    } catch (err) {
      setMsg(err.code ? err.code.replace('auth/', '').replaceAll('-', ' ') : err.message)
    }
    setBusy(false)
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

function Items({ user }) {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const col = collection(db, 'users', user.uid, 'items')

  // Live sync: updates on every change, from this device or another.
  useEffect(() => {
    const q = query(col, orderBy('createdAt', 'desc'))
    return onSnapshot(
      q,
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setError(err.message)
    )
  }, [user.uid])

  function fail(err) { setError(err.message) }

  function add(e) {
    e.preventDefault()
    const t = title.trim()
    if (!t) return
    setTitle('')
    addDoc(col, { title: t, done: false, createdAt: serverTimestamp() }).catch(fail)
  }

  function toggle(item) {
    updateDoc(doc(col, item.id), { done: !item.done }).catch(fail)
  }

  function remove(item) {
    deleteDoc(doc(col, item.id)).catch(fail)
  }

  return (
    <main className="screen">
      <header className="bar">
        <h1>My items</h1>
        <button className="btn ghost" onClick={() => signOut(auth)}>Sign out</button>
      </header>
      <p className="muted small">{user.email}</p>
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
