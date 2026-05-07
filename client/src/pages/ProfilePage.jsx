import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, changePassword } from '../store/slices/authSlice';
import { User, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dispatch(updateProfile({ id: user._id, userData: { name, avatar } })).unwrap();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err);
    }
    setSaving(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    try {
      await dispatch(changePassword({
        id: user._id,
        passwords: { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword },
      })).unwrap();
      toast.success('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err);
    }
  };

  const getInitials = (n) => n ? n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Profile Settings</h1>

      {/* Profile card */}
      <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6">
        <div className="flex items-center gap-2 mb-6">
          <User size={20} className="text-primary" />
          <h2 className="text-lg font-semibold">Personal Information</h2>
        </div>

        <div className="flex items-center gap-4 mb-6">
          {avatar ? (
            <img src={avatar} alt={name} className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xl font-bold">
              {getInitials(name)}
            </div>
          )}
          <div>
            <p className="font-semibold text-lg">{user?.name}</p>
            <p className="text-sm text-text-muted dark:text-text-muted-dark">{user?.email}</p>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary mt-1 inline-block">{user?.role}</span>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="profile-name" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Avatar URL</label>
            <input type="text" value={avatar} onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="profile-avatar" />
          </div>
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors font-medium disabled:opacity-50" id="save-profile-btn">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Password */}
      <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6">
        <div className="flex items-center gap-2 mb-6">
          <Lock size={20} className="text-primary" />
          <h2 className="text-lg font-semibold">Change Password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Current Password</label>
            <input type="password" value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="current-password" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">New Password</label>
            <input type="password" value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="new-password" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Confirm New Password</label>
            <input type="password" value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none" id="confirm-new-password" />
          </div>
          <button type="submit"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors font-medium" id="change-password-btn">
            <Lock size={16} /> Change Password
          </button>
        </form>
      </div>
    </div>
  );
}
