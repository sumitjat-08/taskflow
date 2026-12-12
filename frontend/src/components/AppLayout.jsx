import { CheckSquare, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  return <div className="min-h-screen">
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><CheckSquare size={20}/></span><span className="text-xl font-extrabold tracking-tight text-ink">TaskFlow</span></a>
        <div className="flex items-center gap-3"><div className="hidden items-center gap-2 text-sm text-slate-600 sm:flex"><span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-50 text-brand"><UserRound size={16}/></span>{user?.name}</div><button onClick={logout} className="btn-secondary !px-3 !py-2"><LogOut size={15}/><span className="hidden sm:inline">Logout</span></button></div>
      </div>
    </header>
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    <footer className="py-8 text-center text-xs text-slate-400">TaskFlow · Make every task count</footer>
  </div>;
}
