// import { MessageSquare, UserRound } from "lucide-react";
// import React, { useState } from "react";
// import { formatDate, priorityLabels, statusLabels } from "../utils/format";

// const statuses = ["backlog", "todo", "in_progress", "blocked", "review", "done"];

// export default function TaskBoard({ tasks, user, onUpdate, onComment }) {
//   const [commentText, setCommentText] = useState({});
//   const canMove = user.role === "admin" || user.role === "manager" || user.role === "user";

//   return (
//     <section className="board">
//       {statuses.map((status) => (
//         <div className="lane" key={status}>
//           <header>
//             <h2>{statusLabels[status]}</h2>
//             <span>{tasks.filter((task) => task.status === status).length}</span>
//           </header>
//           <div className="lane-stack">
//             {tasks.filter((task) => task.status === status).map((task) => (
//               <article className={`task-card priority-${task.priority}`} key={task._id}>
//                 <div className="task-topline">
//                   <span>{priorityLabels[task.priority]}</span>
//                   <time>{formatDate(task.dueDate)}</time>
//                 </div>
//                 <h3>{task.title}</h3>
//                 <p>{task.description || "No description"}</p>
//                 <div className="task-meta">
//                   <span><UserRound size={14} /> {task.assignee?.name || "Unassigned"}</span>
//                   <span><MessageSquare size={14} /> {task.comments?.length || 0}</span>
//                 </div>
//                 {task.tags?.length > 0 && (
//                   <div className="tags">{task.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
//                 )}
//                 {canMove && (
//                   <select value={task.status} onChange={(event) => onUpdate(task._id, { status: event.target.value })}>
//                     {statuses.map((item) => <option value={item} key={item}>{statusLabels[item]}</option>)}
//                   </select>
//                 )}
//                 <form
//                   className="comment-row"
//                   onSubmit={(event) => {
//                     event.preventDefault();
//                     if (!commentText[task._id]) return;
//                     onComment(task._id, commentText[task._id]);
//                     setCommentText({ ...commentText, [task._id]: "" });
//                   }}
//                 >
//                   <input
//                     value={commentText[task._id] || ""}
//                     placeholder="Add comment"
//                     onChange={(event) => setCommentText({ ...commentText, [task._id]: event.target.value })}
//                   />
//                   <button type="submit">Post</button>
//                 </form>
//               </article>
//             ))}
//           </div>
//         </div>
//       ))}
//     </section>
//   );
// }

import { MessageSquare, UserRound, Search, Eye, Calendar, Tag } from "lucide-react";
import React, { useState, useMemo } from "react";
import { formatDate, priorityLabels, statusLabels } from "../utils/format";

const statuses = ["backlog", "todo", "in_progress", "blocked", "review", "done"];

export default function TaskBoard({ tasks, user, onUpdate, onComment }) {
  const [commentText, setCommentText] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);

  const canMove = ["admin", "manager", "user"].includes(user?.role);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task =>
      task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [tasks, searchTerm]);

  const openModal = (task) => setSelectedTask(task);
  const closeModal = () => setSelectedTask(null);

  return (
    <section className="task-board">
      <div className="board-controls">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <h1 className="board-title">Task Board</h1>
      </div>

      <div className="board-container">
        {statuses.map((status) => {
          const columnTasks = filteredTasks.filter(t => t.status === status);
          return (
            <div className="lane" key={status}>
              <header className="lane-header">
                <h2>{statusLabels[status]}</h2>
                <span className="task-count">{columnTasks.length}</span>
              </header>

              <div className="lane-content">
                {columnTasks.length === 0 ? (
                  <div className="empty-lane">No tasks in {statusLabels[status]}</div>
                ) : (
                  <div className="task-list">
                    {columnTasks.map((task) => (
                      <article key={task._id} className={`task-card priority-${task.priority}`}>
                        <div className="task-header">
                          <time>{formatDate(task.dueDate)}</time>
                        </div>

                        <h3 className="task-title">{task.title}</h3>
                        <p className="task-desc">{task.description || "No description"}</p>

                        <div className="task-meta">
                          <div className="assignee">
                            <UserRound size={14} />
                            <span>{task.assignee?.name || "Unassigned"}</span>
                          </div>
                          <div className="comments-count">
                            <MessageSquare size={14} />
                            <span>{task.comments?.length || 0}</span>
                          </div>
                        </div>

                        {task.tags?.length > 0 && (
                          <div className="tags">
                            {task.tags.map(tag => (
                              <span key={tag} className="tag">#{tag}</span>
                            ))}
                          </div>
                        )}

                        <div className="card-actions">
                          <button className="view-btn" onClick={() => openModal(task)}>
                            <Eye size={16} /> View
                          </button>

                          {canMove && (
                            <select
                              value={task.status}
                              onChange={(e) => onUpdate(task._id, { status: e.target.value })}
                              className="status-select"
                            >
                              {statuses.map(s => (
                                <option key={s} value={s}>{statusLabels[s]}</option>
                              ))}
                            </select>
                          )}
                        </div>

                        <form className="comment-form" onSubmit={(e) => {
                          e.preventDefault();
                          if (!commentText[task._id]?.trim()) return;
                          onComment(task._id, commentText[task._id]);
                          setCommentText(prev => ({ ...prev, [task._id]: "" }));
                        }}>
                          <input
                            value={commentText[task._id] || ""}
                            placeholder="Comment..."
                            onChange={(e) => setCommentText(prev => ({ ...prev, [task._id]: e.target.value }))}
                          />
                          <button type="submit">Post</button>
                        </form>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Details Modal */}
      {selectedTask && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className={`priority-badge ${selectedTask.priority}`}>
                  {priorityLabels[selectedTask.priority]}
                </span>
                <h2>{selectedTask.title}</h2>
              </div>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>

            <div className="modal-body">
              <div className="modal-info-grid">
                <div className="info-item">
                  <Calendar size={16} />
                  <div>
                    <strong>Due Date</strong>
                    <p>{formatDate(selectedTask.dueDate)}</p>
                  </div>
                </div>
                <div className="info-item">
                  <UserRound size={16} />
                  <div>
                    <strong>Assignee</strong>
                    <p>{selectedTask.assignee?.name || "Unassigned"}</p>
                  </div>
                </div>
                <div className="info-item">
                  <strong>Status</strong>
                  <p>{statusLabels[selectedTask.status]}</p>
                </div>
                <div className="info-item">
                  <strong>Priority</strong>
                  <p className={`priority-text ${selectedTask.priority}`}>
                    {priorityLabels[selectedTask.priority]}
                  </p>
                </div>
              </div>

              <div className="modal-section">
                <strong>Description</strong>
                <p className="modal-description">
                  {selectedTask.description || "No description provided."}
                </p>
              </div>

              {selectedTask.tags?.length > 0 && (
                <div className="modal-section">
                  <strong><Tag size={16} /> Tags</strong>
                  <div className="modal-tags">
                    {selectedTask.tags.map(tag => (
                      <span key={tag} className="tag">#{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              {selectedTask.comments?.map((comment) => (
  <div
    key={comment._id}
    className="comment-item"
  >
    <strong>
      {comment.author?.name ||
        comment.user?.name ||
        "User"}
    </strong>

    <p>
      {comment.body ||
        comment.text ||
        comment.comment}
    </p>

    <small>
      {formatDate(comment.createdAt)}
    </small>
  </div>
))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}