import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bell, Moon, Sun, LogOut, User, Menu } from 'lucide-react';
import { toggleDarkMode, toggleSidebar } from '../store/slices/uiSlice';
import { logoutUser } from '../store/slices/authSlice';
import { markNotificationRead, markAllRead } from '../store/slices/notificationSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { darkMode } = useSelector((s) => s.ui);
  const { notifications, unreadCount } = useSelector((s) => s.notifications);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const handleNotifClick = (notif) => {
    if (!notif.read) dispatch(markNotificationRead(notif._id));
    if (notif.link) navigate(notif.link);
    setShowNotif(false);
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-surface-card-dark border-b border-border dark:border-border-dark flex items-center justify-between px-4 md:px-6 transition-theme">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch(toggleSidebar())} className="p-2 rounded-lg hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors" id="toggle-sidebar-btn">
          <Menu size={20} />
        </button>
        <h2 className="text-lg font-semibold hidden sm:block text-text dark:text-text-dark">TaskFlow</h2>
      </div>

      <div className="flex items-center gap-2">
        {/* Dark mode toggle */}
        <button onClick={() => dispatch(toggleDarkMode())} className="p-2 rounded-lg hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors" id="dark-mode-toggle">
          {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button onClick={() => setShowNotif(!showNotif)} className="p-2 rounded-lg hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors relative" id="notifications-bell">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger text-white text-xs font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white dark:bg-surface-card-dark rounded-xl shadow-xl border border-border dark:border-border-dark z-50">
              <div className="flex items-center justify-between p-3 border-b border-border dark:border-border-dark">
                <h3 className="font-semibold text-sm">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={() => dispatch(markAllRead())} className="text-xs text-primary hover:underline">Mark all read</button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="p-4 text-center text-text-muted dark:text-text-muted-dark text-sm">No notifications</p>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <button key={n._id} onClick={() => handleNotifClick(n)}
                    className={`w-full text-left p-3 hover:bg-surface-hover dark:hover:bg-surface-hover-dark border-b border-border/50 dark:border-border-dark/50 transition-colors ${!n.read ? 'bg-primary/5 dark:bg-primary/10' : ''}`}>
                    <p className="text-sm">{n.message}</p>
                    <p className="text-xs text-text-muted dark:text-text-muted-dark mt-1">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                ))
              )}
              <button onClick={() => { navigate('/notifications'); setShowNotif(false); }}
                className="w-full p-2 text-center text-sm text-primary hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors">
                View All
              </button>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors" id="profile-menu-btn">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-semibold">
                {getInitials(user?.name)}
              </div>
            )}
            <span className="hidden sm:block text-sm font-medium">{user?.name}</span>
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-surface-card-dark rounded-xl shadow-xl border border-border dark:border-border-dark z-50 py-1">
              <button onClick={() => { navigate('/profile'); setShowProfile(false); }}
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors">
                <User size={16} /> Profile
              </button>
              <button onClick={handleLogout}
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-danger hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors">
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
