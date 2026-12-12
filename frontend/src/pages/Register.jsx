import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AuthShell } from "./Login";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const submit = async e => {
    e.preventDefault(); setError("");
    if (form.name.trim().length < 2) return setError("Name must contain at least 2 characters.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    try { await register({ name: form.name, email: form.email, password: form.password }); navigate("/", { replace: true }); }
    catch (err) { setError(err.response?.data?.message || "Unable to register. Please try again."); }
    finally { setBusy(false); }
  };
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  return <AuthShell title="Create your account" subtitle="Start organizing your tasks today.">
    <form onSubmit={submit} className="space-y-3.5">
      <label className="auth-label">Full Name :- <input className="field mt-1.5 " name="name" required minLength={2} maxLength={60} autoComplete="name" placeholder="write your full" value={form.name} onChange={update}/></label> <br />
      <label className="auth-label">Email address :- <input className="field mt-1.5" type="email" name="email" required autoComplete="email" placeholder="name@example.com" value={form.email} onChange={update}/></label> <br />
      <label className="auth-label">Password :- <input className="field mt-1.5" type="password" name="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={update}/></label> <br />
      <label className="auth-label">Confirm password :- <input className="field mt-1.5" type="password" name="confirmPassword" required autoComplete="new-password" placeholder="Re-enter password" value={form.confirmPassword} onChange={update}/></label> <br />
      {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <button disabled={busy} className="btn-primary w-full justify-center !py-3">{busy ? "Creating account..." : "Create account"}</button>
    </form>
    <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link className="font-semibold text-brand hover:underline" to="/login">Log in</Link></p>
  </AuthShell>;
}
