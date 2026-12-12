import { CalendarDays, Pencil, Trash2 } from "lucide-react";

const statusLabels = { todo: "Todo", "in-progress": "In Progress", completed: "Completed" };
const statusStyles = { todo: "bg-amber-50 text-amber-700", "in-progress": "bg-sky-50 text-sky-700", completed: "bg-emerald-50 text-emerald-700" };
const priorityStyles = { low: "text-slate-500", medium: "text-amber-600", high: "text-rose-600" };

export default function TaskTable({ tasks, onEdit, onDelete, deletingId }) {
  if (!tasks.length) return <div className="px-6 py-16 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-brand">✓</div><h3 className="mt-4 font-semibold text-ink">No tasks found</h3><p className="mt-1 text-sm text-slate-500">Try changing your search or create a new task.</p></div>;
  return <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-4 font-semibold">Task</th><th className="px-4 py-4 font-semibold">Status</th><th className="px-4 py-4 font-semibold">Priority</th><th className="px-4 py-4 font-semibold">Due date</th><th className="px-6 py-4 text-right font-semibold">Actions</th></tr></thead>
    <tbody className="divide-y divide-slate-100">
      {tasks.map(task => <tr key={task._id} className="hover:bg-slate-50/70">
        <td className="max-w-sm px-6 py-4"><p className={`font-semibold ${task.status === "completed" ? "text-slate-400 line-through" : "text-ink"}`}>{task.title}</p><p className="mt-1 truncate text-xs text-slate-500">{task.description || "No description"}</p></td>
        <td className="px-4 py-4"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status]}`}>{statusLabels[task.status]}</span></td>
        <td className={`px-4 py-4 font-semibold capitalize ${priorityStyles[task.priority]}`}>{task.priority}</td>
        <td className="px-4 py-4 text-slate-500">{task.dueDate ? <span className="flex items-center gap-1.5 whitespace-nowrap"><CalendarDays size={14}/>{new Date(task.dueDate).toLocaleDateString()}</span> : "—"}</td>
        <td className="px-6 py-4"><div className="flex justify-end gap-2"><button onClick={() => onEdit(task)} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-brand" aria-label="Edit task"><Pencil size={16}/></button><button disabled={deletingId === task._id} onClick={() => onDelete(task)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete task"><Trash2 size={16}/></button></div></td>
      </tr>)}
    </tbody>
  </table></div>;
}
