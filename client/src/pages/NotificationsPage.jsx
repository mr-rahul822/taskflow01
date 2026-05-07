import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { fetchNotifications, markNotificationRead, markAllRead } from '../store/slices/notificationSlice';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notifications, unreadCount, loading } = useSelector((s) => s.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleClick = (notif) => {
    if (!notif.read) dispatch(markNotificationRead(notif._id));
    if (notif.link) navigate(notif.link);
  };

  const typeIcons = {
    assignment: '📋',
    comment: '💬',
    deadline: '⏰',
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="skeleton h-8 w-48 rounded-lg" />
        {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-text-muted dark:text-text-muted-dark text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={() => dispatch(markAllRead())}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border dark:border-border-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark text-sm font-medium transition-colors" id="mark-all-read-btn">
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-16">
          <Bell size={48} className="mx-auto text-text-muted dark:text-text-muted-dark mb-4" />
          <h2 className="text-xl font-semibold mb-2">No notifications</h2>
          <p className="text-text-muted dark:text-text-muted-dark">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <button key={notif._id} onClick={() => handleClick(notif)}
              className={`w-full text-left flex items-center gap-4 p-4 rounded-xl border transition-all ${
                !notif.read
                  ? 'bg-primary/5 dark:bg-primary/10 border-primary/20 dark:border-primary/30 hover:bg-primary/10 dark:hover:bg-primary/15'
                  : 'bg-white dark:bg-surface-card-dark border-border dark:border-border-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark'
              }`}>
              <span className="text-xl">{typeIcons[notif.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!notif.read ? 'font-semibold' : ''}`}>{notif.message}</p>
                <p className="text-xs text-text-muted dark:text-text-muted-dark mt-0.5">
                  {new Date(notif.createdAt).toLocaleString()}
                </p>
              </div>
              {!notif.read && (
                <div className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
