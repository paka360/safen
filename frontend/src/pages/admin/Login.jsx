import { useState } from 'react'
import { api } from '../../services/admin.js'

export default function Login({ onDone }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setError('')
    try { onDone(await api('POST', '/login', { email, password })) } catch (err) { setError(err.message) }
  }
  return (
    <form onSubmit={submit} className="mx-auto mt-16 max-w-sm space-y-4 px-5">
      <h1 className="text-3xl">Staff sign in</h1>
      <label className="block text-base font-bold">Email
        <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full border-2 border-plum/40 bg-white p-3 font-normal" /></label>
      <label className="block text-base font-bold">Password
        <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1 w-full border-2 border-plum/40 bg-white p-3 font-normal" /></label>
      {error && <p className="border-l-4 border-alert bg-white p-3 text-base" role="alert">{error}</p>}
      <button className="bg-plum px-6 py-3 font-bold text-white">Sign in</button>
    </form>
  )
}
