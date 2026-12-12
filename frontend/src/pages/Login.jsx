import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CheckSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const submit = async e => {
    e.preventDefault(); setError(""); setBusy(true);
    try { await login(form); navigate("/", { replace: true }); }
    catch (err) { setError(err.response?.data?.message || "Unable to log in. Check your connection."); }
    finally { setBusy(false); }
  };
  return <AuthShell title="Welcome back" subtitle="Log in to continue managing your work.">
    <form onSubmit={submit} className="space-y-4 ">
      <label className="auth-label">Email  :-  <input className="field mt-1.5 w-60" type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></label> <br />
      <label className="auth-label">Password :- <input className="field mt-1.5" type="password" required autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/></label>
      {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <button disabled={busy} className="btn-primary w-full bg-blue-400 hover:bg-blue-600 hover:text-white rounded-md justify-center !py-3">{busy ? "Logging in..." : "Log in"}</button>
    </form>
    <p className="mt-6 text-center text-sm text-slate-500">Don't have an account? <Link className="font-semibold text-brand hover:underline" to="/register">Create one</Link></p>
  </AuthShell>;
}

export function AuthShell({ title, subtitle, children }) {
  return <div className="grid min-h-screen place-items-center bg-gradient-to-br from-indigo-50 via-slate-50 to-sky-50 px-4 py-10">
    <div className="w-full max-w-md rounded-3xl border border-white bg-white p-8 shadow-soft sm:p-10">
      <Link to="/login" className="mb-8 flex items-center justify-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white"><CheckSquare size={21}/></span><span className="text-2xl font-extrabold tracking-tight text-ink">TaskFlow</span></Link>
      <div className="mb-7 text-center"><h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1><p className="mt-2 text-sm text-slate-500">{subtitle}</p></div>
      {children}
      <p className="mt-8 text-center text-xs text-slate-400">Stay focused. Get things done.</p>
    </div>
  </div>;
}
