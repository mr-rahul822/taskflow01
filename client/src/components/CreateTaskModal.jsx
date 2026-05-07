import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createTask } from '../store/slices/taskSlice';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateTaskModal({ projectId, members, onClose }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    title: '', description: '', status: 'todo', priority: 'medium',
    assignee: '', dueDate: '', tags: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const taskData = {
        ...form,
        assignee: form.assignee || undefined,
        dueDate: form.dueDate || undefined,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      await dispatch(createTask({ projectId, taskData })).unwrap();
      toast.success('Task created!');
      onClose();
    } catch (err) {
      toast.error(err);
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-surface-card-dark rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-border dark:border-border-dark sticky top-0 bg-white dark:bg-surface-card-dark rounded-t-2xl z-10">
          <h2 className="text-lg font-semibold">Create Task</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Title *</label>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="Task title" id="task-title-input" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none h-20"
              placeholder="Describe the task..." id="task-desc-input" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="task-status-select">
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="task-priority-select">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Assignee</label>
              <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="task-assignee-select">
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.user?._id || m.user} value={m.user?._id || m.user}>{m.user?.name || 'User'}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Due Date</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="task-duedate-input" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Tags (comma-separated)</label>
            <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="frontend, bug, urgent" id="task-tags-input" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-border dark:border-border-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors font-medium">Cancel</button>
            <button type="submit" disabled={submitting} id="create-task-submit"
              className="flex-1 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors font-medium disabled:opacity-50">
              {submitting ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
