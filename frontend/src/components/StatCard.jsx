import { CheckCircle2, Circle, ListTodo, Clock3 } from "lucide-react";

const icons = { total: ListTodo, completed: CheckCircle2, pending: Circle, progress: Clock3 };
const styles = { total: "bg-indigo-50 text-indigo-600", completed: "bg-emerald-50 text-emerald-600", pending: "bg-amber-50 text-amber-600", progress: "bg-sky-50 text-sky-600" };

export default function StatCard({ type, label, value }) {
  const Icon = icons[type];
  return <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
    <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`rounded-xl p-2 ${styles[type]}`}><Icon size={19} /></span></div>
    <p className="mt-4 text-3xl font-bold tracking-tight text-ink">{value ?? 0}</p>
  </div>;
}
