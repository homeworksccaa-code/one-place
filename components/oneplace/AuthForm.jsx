'use client'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

const field = 'w-full border border-white/20 bg-black px-4 py-3 text-white outline-none focus:border-white'
export default function AuthForm() {
  const [register, setRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true)
    const data = new FormData(event.currentTarget)
    try {
      const result = register ? await authClient.signUp.email({ name: String(data.get('name')), email: String(data.get('email')), password: String(data.get('password')) }) : await authClient.signIn.email({ email: String(data.get('email')), password: String(data.get('password')) })
      if (result.error) setError('Não foi possível concluir. Confira seus dados e tente novamente.')
      else window.location.href = '/minha-area'
    } catch { setError('Não foi possível concluir. Tente novamente.') } finally { setBusy(false) }
  }
  return <div className="max-w-md"><form onSubmit={submit} className="flex flex-col gap-5">{register && <label className="flex flex-col gap-2 text-sm">Nome<input className={field} name="name" autoComplete="name" required maxLength={100} /></label>}<label className="flex flex-col gap-2 text-sm">E-mail<input className={field} name="email" type="email" autoComplete="email" required /></label><div className="flex flex-col gap-2 text-sm"><label htmlFor="password">Senha</label><div className="flex"><input id="password" className={field} name="password" type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} minLength={8} required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={showPassword} className="border border-l-0 border-white/20 bg-black px-4 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">{showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}</button></div></div>{error && <p role="alert" className="text-sm text-white">{error}</p>}<button disabled={busy} className="border border-white bg-white px-5 py-4 text-sm font-semibold uppercase tracking-widest text-black disabled:opacity-50">{busy ? 'Aguarde...' : register ? 'Criar conta' : 'Entrar'}</button></form><button onClick={() => { setRegister(!register); setShowPassword(false); setError('') }} className="mt-6 text-sm text-white/70 underline underline-offset-4">{register ? 'Já tenho uma conta' : 'Ainda não tenho conta'}</button></div>
}
