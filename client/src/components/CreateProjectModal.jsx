import { useState } from 'react';
import { X } from 'lucide-react';

export default function CreateProjectModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onCreate(form);
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-surface-card-dark rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-border dark:border-border-dark">
          <h2 className="text-lg font-semibold">Create Project</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Project Name</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="My Awesome Project" id="project-name-input" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none h-24"
              placeholder="What's this project about?" id="project-desc-input" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-border dark:border-border-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors font-medium">
              Cancel
            </button>
            <button type="submit" disabled={submitting} id="create-project-submit"
              className="flex-1 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors font-medium disabled:opacity-50">
              {submitting ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
