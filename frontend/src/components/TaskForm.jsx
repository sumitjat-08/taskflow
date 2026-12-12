import { useEffect, useState } from "react";
import { X } from "lucide-react";

const blank = { title: "", description: "", status: "todo", priority: "medium", dueDate: "" };

export default function TaskForm({ task, onClose, onSave, saving }) {
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) setForm({
      title: task.title || "", description: task.description || "",
      status: task.status || "todo", priority: task.priority || "medium",
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    });
    else setForm(blank);
  }, [task]);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) { setError("Task title is required."); return; }
    setError("");
    try { await onSave({ ...form, title: form.title.trim(), dueDate: form.dueDate || null }); }
    catch (err) { setError(err.response?.data?.message || "Could not save task."); }
  };

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
    <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
      <div className="mb-6 flex items-center justify-between"><div><h2 className="text-xl font-bold text-ink">{task ? "Edit task" : "Create a task"}</h2><p className="mt-1 text-sm text-slate-500">Add the details to keep your work organized.</p></div><button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close"><X size={20}/></button></div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700">Task title &nbsp; &nbsp; <span className="text-rose-500">*</span><input autoFocus name="title" value={form.title} onChange={change} maxLength={120} placeholder="e.g. Finish project report" className="field mt-1" /></label>
        <label className="block text-sm font-medium text-slate-700">Description:- <br /><textarea name="description" value={form.description} onChange={change} rows="3" maxLength={2000} placeholder="Add more context..." className="field mt-1 resize-y w-full" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">Status &nbsp; &nbsp;<select name="status" value={form.status} onChange={change} className="field mt-1"><option value="todo">Todo</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select></label>
          <label className="block text-sm font-medium text-slate-700">Priority &nbsp; &nbsp;<select name="priority" value={form.priority} onChange={change} className="field mt-1"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        </div>
        <label className="block text-sm font-medium text-slate-700">Due date &nbsp;<input type="date" name="dueDate" value={form.dueDate} onChange={change} className="field mt-1" /></label>
        {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="btn-secondary">Cancel</button><button disabled={saving} className="btn-primary">{saving ? "Saving..." : "Save task"}</button></div>
      </form>
    </div>
  </div>;
}
