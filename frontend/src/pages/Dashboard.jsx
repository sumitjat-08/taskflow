import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, SlidersHorizontal, ListTodo } from "lucide-react";
import api from "../services/api";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";
import TaskTable from "../components/TaskTable";
import TaskForm from "../components/TaskForm";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, inProgress: 0 });
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 0, totalTasks: 0, hasNextPage: false, hasPrevPage: false });
  const [filters, setFilters] = useState({ search: "", status: "all", priority: "all" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState({ open: false, task: null });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const queryString = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), limit: "5" });
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.status !== "all") params.set("status", filters.status);
    if (filters.priority !== "all") params.set("priority", filters.priority);
    return params.toString();
  }, [page, filters]);

  const loadTasks = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [taskResponse, statsResponse] = await Promise.all([
        api.get(`/tasks?${queryString}`), api.get("/tasks/stats")
      ]);
      setTasks(taskResponse.data.data);
      setPagination(taskResponse.data.pagination);
      setStats(statsResponse.data.data);
    } catch (err) { setError(err.response?.data?.message || "Could not load tasks."); }
    finally { setLoading(false); }
  }, [queryString]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  // Debounce search so the API is not called on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setPage(1), 250);
    return () => clearTimeout(timer);
  }, [filters.search, filters.status, filters.priority]);

  const saveTask = async payload => {
    setSaving(true);
    try {
      if (modal.task) await api.put(`/tasks/${modal.task._id}`, payload);
      else await api.post("/tasks", payload);
      setModal({ open: false, task: null });
      await loadTasks();
    } finally { setSaving(false); }
  };

  const deleteTask = async task => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setDeletingId(task._id);
    try { await api.delete(`/tasks/${task._id}`); await loadTasks(); }
    catch (err) { setError(err.response?.data?.message || "Could not delete task."); }
    finally { setDeletingId(""); }
  };

  return <AppLayout>
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="text-sm font-medium text-brand">Your workspace</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Good to see you, {user?.name?.split(" ")[0]}.</h1><p className="mt-2 text-slate-500">Here's what's happening with your tasks today.</p></div>
      <button onClick={() => setModal({ open: true, task: null })} className="btn-primary"><Plus size={18}/> Add new task</button>
    </div>

    <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard type="total" label="Total tasks" value={stats.total}/>
      <StatCard type="completed" label="Completed" value={stats.completed}/>
      <StatCard type="pending" label="Pending" value={stats.pending}/>
      <StatCard type="progress" label="In progress" value={stats.inProgress}/>
    </section>

    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h2 className="flex items-center gap-2 text-lg font-bold text-ink"><ListTodo size={19} className="text-brand"/>Your tasks</h2><p className="mt-1 text-sm text-slate-500">{pagination.totalTasks} tasks in your workspace</p></div><span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 sm:inline-flex">Updated live</span></div>
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_160px]">
          <div className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field pl-10" placeholder="Search by task title..." value={filters.search} onChange={e => { setFilters({ ...filters, search: e.target.value }); setPage(1); }}/></div>
          <div className="relative"><SlidersHorizontal size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><select className="field pl-9" value={filters.status} onChange={e => { setFilters({ ...filters, status: e.target.value }); setPage(1); }}><option value="all">All statuses</option><option value="todo">Todo</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select></div>
          <select className="field" value={filters.priority} onChange={e => { setFilters({ ...filters, priority: e.target.value }); setPage(1); }}><option value="all">All priorities</option><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select>
        </div>
      </div>
      {error && <div className="mx-5 mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
      {loading ? <Spinner label="Loading your tasks..."/> : <TaskTable tasks={tasks} onEdit={task => setModal({ open: true, task })} onDelete={deleteTask} deletingId={deletingId}/>}
      <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>Page {pagination.currentPage || 1} of {Math.max(pagination.totalPages, 1)} · {pagination.totalTasks} results</span>
        <div className="flex gap-2"><button disabled={!pagination.hasPrevPage || loading} onClick={() => setPage(p => p - 1)} className="btn-secondary !px-3 !py-2">Previous</button><button disabled={!pagination.hasNextPage || loading} onClick={() => setPage(p => p + 1)} className="btn-secondary !px-3 !py-2">Next</button></div>
      </div>
    </section>
    {modal.open && <TaskForm task={modal.task} onClose={() => setModal({ open: false, task: null })} onSave={saveTask} saving={saving}/>}
  </AppLayout>;
}
