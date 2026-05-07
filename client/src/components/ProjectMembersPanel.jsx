import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addProjectMember, removeProjectMember } from '../store/slices/projectSlice';
import { X, UserPlus, Trash2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProjectMembersPanel({ project, onClose }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('developer');
  const [adding, setAdding] = useState(false);

  const isOwner = project.owner?._id === user?._id;
  const isAdmin = project.members?.some(m => (m.user?._id || m.user) === user?._id && m.role === 'admin');
  const canManage = isOwner || isAdmin;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setAdding(true);
    try {
      await dispatch(addProjectMember({ projectId: project._id, email, role })).unwrap();
      toast.success('Member added!');
      setEmail('');
    } catch (err) {
      toast.error(err);
    }
    setAdding(false);
  };

  const handleRemove = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await dispatch(removeProjectMember({ projectId: project._id, userId })).unwrap();
      toast.success('Member removed');
    } catch (err) {
      toast.error(err);
    }
  };

  const getInitials = (name) => name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?';

  const roleColors = {
    admin: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400',
    manager: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
    developer: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  };

  return (
    <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2"><Shield size={18} className="text-primary" /> Project Members</h3>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-hover dark:hover:bg-surface-hover-dark"><X size={16} /></button>
      </div>

      {/* Add member form */}
      {canManage && (
        <form onSubmit={handleAdd} className="flex gap-2 mb-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com"
            className="flex-1 px-3 py-2 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-sm focus:ring-2 focus:ring-primary outline-none" id="add-member-email" />
          <select value={role} onChange={(e) => setRole(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-sm" id="add-member-role">
            <option value="developer">Developer</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" disabled={adding}
            className="flex items-center gap-1 px-3 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-dark transition-colors disabled:opacity-50" id="add-member-submit">
            <UserPlus size={14} /> Add
          </button>
        </form>
      )}

      {/* Members list */}
      <div className="space-y-2">
        {project.members?.map((m) => {
          const member = m.user || {};
          const memberId = member._id || m.user;
          return (
            <div key={memberId} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors">
              <div className="flex items-center gap-3">
                {member.avatar ? (
                  <img src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                    {getInitials(member.name)}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium">{member.name || 'Unknown'}</p>
                  <p className="text-xs text-text-muted dark:text-text-muted-dark">{member.email || ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${roleColors[m.role] || roleColors.developer}`}>{m.role}</span>
                {canManage && memberId !== project.owner?._id && memberId !== user?._id && (
                  <button onClick={() => handleRemove(memberId)} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
