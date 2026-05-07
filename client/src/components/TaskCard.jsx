import { MessageSquare, Calendar } from 'lucide-react';

export default function TaskCard({ task, onClick }) {
  const getInitials = (name) => name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?';

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div onClick={onClick}
      className="bg-white dark:bg-surface-card-dark border border-border dark:border-border-dark rounded-xl p-3.5 cursor-pointer hover:shadow-md hover:border-primary/30 transition-all group">
      {/* Tags */}
      {task.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary dark:bg-primary/20">{tag}</span>
          ))}
        </div>
      )}

      {/* Title */}
      <h4 className="text-sm font-medium mb-2 group-hover:text-primary transition-colors line-clamp-2">{task.title}</h4>

      {/* Priority badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
          task.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
          : task.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
        }`}>{task.priority}</span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Assignee avatar */}
          {task.assignee ? (
            task.assignee.avatar ? (
              <img src={task.assignee.avatar} alt={task.assignee.name} className="w-6 h-6 rounded-full object-cover" title={task.assignee.name} />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-[10px] font-semibold" title={task.assignee.name}>
                {getInitials(task.assignee.name)}
              </div>
            )
          ) : (
            <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400 text-[10px]">?</div>
          )}

          {/* Comment count */}
          {(task.commentCount > 0) && (
            <span className="flex items-center gap-0.5 text-xs text-text-muted dark:text-text-muted-dark">
              <MessageSquare size={12} /> {task.commentCount}
            </span>
          )}
        </div>

        {/* Due date */}
        {task.dueDate && (
          <span className={`flex items-center gap-1 text-xs ${
            isOverdue ? 'text-red-500 font-medium' : 'text-text-muted dark:text-text-muted-dark'
          }`}>
            <Calendar size={12} />
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>
    </div>
  );
}
