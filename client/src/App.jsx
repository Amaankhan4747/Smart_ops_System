// import { Bell, Download, Filter, LogOut, RefreshCw, Upload } from "lucide-react";
// import React, { useEffect, useMemo, useState } from "react";
// import AuthScreen from "./components/AuthScreen";
// import Dashboard from "./components/Dashboard";
// import TaskBoard from "./components/TaskBoard";
// import TaskForm from "./components/TaskForm";
// import { useAuth } from "./context/AuthContext";
// import { api } from "./services/api";

// export default function App() {
//   const { user, loading, logout } = useAuth();
//   const [tasks, setTasks] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [metrics, setMetrics] = useState({});
//   const [notifications, setNotifications] = useState({ notifications: [], unread: 0 });
//   const [filters, setFilters] = useState({ q: "", status: "", priority: "" });
//   const [message, setMessage] = useState("");
//   const [showNotifications, setShowNotifications] = useState(false);

//   const canManage = useMemo(() => user && ["admin", "manager"].includes(user.role), [user]);

//   async function loadData(nextFilters = filters) {
//     const [taskData, userData, dashboardData, notificationData] = await Promise.all([
//       api.tasks(nextFilters),
//       api.users(),
//       api.dashboard(),
//       api.notifications()
//     ]);
//     setTasks(taskData.tasks);
//     setUsers(userData.users);
//     setMetrics(dashboardData);
//     setNotifications(notificationData);
//   }

//   useEffect(() => {
//     if (!user) return;
//     loadData().catch((error) => setMessage(error.message));
//   }, [user]);

//   async function createTask(payload) {
//     await api.createTask(payload);
//     setMessage("Task created");
//     await loadData();
//   }

//   async function updateTask(id, payload) {
//     await api.updateTask(id, payload);
//     await loadData();
//   }

//   async function addComment(id, body) {
//     await api.addComment(id, body);
//     await loadData();
//   }

//   async function importCsv(event) {
//     const file = event.target.files?.[0];
//     if (!file) return;
//     const result = await api.importCsv(file);
//     setMessage(`Imported ${result.imported} tasks`);
//     await loadData();
//   }

//   async function exportCsv() {
//     const response = await api.exportCsv();
//     const blob = await response.blob();
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = "smart-operations-tasks.csv";
//     link.click();
//     URL.revokeObjectURL(url);
//   }

//   async function markNotificationsRead() {
//     await api.markNotificationsRead();
//     setNotifications({ ...notifications, unread: 0 });
//   }

//   if (loading) return <main className="loading">Loading workspace...</main>;
//   if (!user) return <AuthScreen />;

//   return (
//     <main className="app-shell">
//       <aside className="sidebar">
//         <div>
//           <h1>Smart Ops</h1>
//           <p>{user.name}</p>
//           <span className="role-pill">{user.role}</span>
//         </div>
//         <nav>
//           <a href="#dashboard">Dashboard</a>
//           <a href="#tasks">Tasks</a>
//           <a href="#import">Import/Export</a>
//         </nav>
//         <button className="ghost" onClick={logout}><LogOut size={16} /> Logout</button>
//       </aside>

//       <section className="workspace">
//         <header className="topbar">
//           <div>
//             <p>Operations command center</p>
//             <h2>Task visibility, ownership, and accountability</h2>
//           </div>
//           <div className="top-actions">
//             <button
//               className="icon-button notification-button"
//               onClick={() => setShowNotifications(!showNotifications)}
//               title="Notifications"
//             >
//               <Bell size={18} />
//               {notifications.unread > 0 && <span>{notifications.unread}</span>}
//             </button>
//             <button className="icon-button" onClick={() => loadData()} title="Refresh"><RefreshCw size={18} /></button>
//           </div>
//         </header>

//         {showNotifications && (
//           <section className="notification-panel">
//             <header>
//               <h3>Notifications</h3>
//               <button onClick={markNotificationsRead}>Mark read</button>
//             </header>
//             {notifications.notifications.length === 0 ? (
//               <p>No notifications yet.</p>
//             ) : (
//               notifications.notifications.slice(0, 8).map((item) => (
//                 <article key={item._id} className={item.readAt ? "" : "unread"}>
//                   <strong>{item.message}</strong>
//                   <span>{item.actor?.name || "System"} · {new Date(item.createdAt).toLocaleDateString()}</span>
//                 </article>
//               ))
//             )}
//           </section>
//         )}

//         {message && <button className="toast" onClick={() => setMessage("")}>{message}</button>}

//         <Dashboard metrics={metrics} />

//         <section className="toolbar" id="tasks">
//           <Filter size={18} />
//           <input
//             placeholder="Search tasks"
//             value={filters.q}
//             onChange={(event) => setFilters({ ...filters, q: event.target.value })}
//           />
//           <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
//             <option value="">Any status</option>
//             <option value="todo">To do</option>
//             <option value="in_progress">In progress</option>
//             <option value="blocked">Blocked</option>
//             <option value="review">Review</option>
//             <option value="done">Done</option>
//           </select>
//           <select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}>
//             <option value="">Any priority</option>
//             <option value="low">Low</option>
//             <option value="medium">Medium</option>
//             <option value="high">High</option>
//             <option value="critical">Critical</option>
//           </select>
//           <button onClick={() => loadData(filters)}>Apply</button>
//         </section>

//         {canManage && <TaskForm users={users} onCreate={createTask} />}

//         <section className="file-actions" id="import">
//           {canManage && (
//             <label className="file-button">
//               <Upload size={16} /> Import CSV
//               <input type="file" accept=".csv" onChange={importCsv} />
//             </label>
//           )}
//           <button onClick={exportCsv}><Download size={16} /> Export CSV</button>
//         </section>

//         <TaskBoard tasks={tasks} user={user} onUpdate={updateTask} onComment={addComment} />
//       </section>
//     </main>
//   );
// }
import { Bell, Download, Filter, LayoutDashboard, ListTodo, LogOut, RefreshCw, Upload, FileSpreadsheet, PlusCircle } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import AuthScreen from "./components/AuthScreen";
import Dashboard from "./components/Dashboard";
import TaskBoard from "./components/TaskBoard";
import TaskForm from "./components/TaskForm";
import { useAuth } from "./context/AuthContext";
import { api } from "./services/api";

export default function App() {
  const { user, loading, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [notifications, setNotifications] = useState({ notifications: [], unread: 0 });
  const [filters, setFilters] = useState({ q: "", status: "", priority: "" });
  const [message, setMessage] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  const canManage = useMemo(() => user && ["admin", "manager"].includes(user.role), [user]);

  async function loadData(nextFilters = filters) {
    const [taskData, userData, dashboardData, notificationData] = await Promise.all([
      api.tasks(nextFilters),
      api.users(),
      api.dashboard(),
      api.notifications()
    ]);
    setTasks(taskData.tasks);
    setUsers(userData.users);
    setMetrics(dashboardData);
    setNotifications(notificationData);
  }

  useEffect(() => {
    if (!user) return;
    loadData().catch((error) => setMessage(error.message));
  }, [user]);

  async function createTask(payload) {
    await api.createTask(payload);
    setMessage("Task created");
    await loadData();
  }

  async function updateTask(id, payload) {
    await api.updateTask(id, payload);
    await loadData();
  }

  async function addComment(id, body) {
    await api.addComment(id, body);
    await loadData();
  }

  async function importCsv(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const result = await api.importCsv(file);
    setMessage(`Imported ${result.imported} tasks`);
    await loadData();
  }

  async function exportCsv() {
    const response = await api.exportCsv();
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "smart-operations-tasks.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function markNotificationsRead() {
    await api.markNotificationsRead();
    setNotifications({ ...notifications, unread: 0 });
  }

  if (loading) return <main className="loading">Loading workspace...</main>;
  if (!user) return <AuthScreen />;

  const scrollToSection = (sectionId) => {
    setActiveTab(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <main>
      <style>{`
        :root {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: #17211d;
          background: #f6f7f4;
          font-synthesis: none;
          text-rendering: optimizeLegibility;
        }

        * { box-sizing: border-box; }
        body { margin: 0; min-width: 320px; }
        button, input, select, textarea { font: inherit; }
        button { cursor: pointer; }

        .loading, .auth-shell {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          background: #e9efeb;
        }

        /* Top Navigation Bar */
        .top-nav {
          background: #ffffff;
          border-bottom: 1px solid #d9e0dc;
          padding: 0.75rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          position: sticky;
          top: 0;
          z-index: 10;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .nav-brand {
          display: flex;
          align-items: baseline;
          gap: 1rem;
        }

        .nav-brand h1 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0;
          background: linear-gradient(135deg, #206a5d, #3b82b6);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .user-badge {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: #eef2ef;
          padding: 0.25rem 1rem 0.25rem 0.75rem;
          border-radius: 40px;
        }

        .user-name {
          font-weight: 500;
          color: #1f4e3f;
          font-size: 0.9rem;
        }

        .role-pill {
          background: #e1b44d;
          color: #17211d;
          padding: 0.2rem 0.6rem;
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: capitalize;
        }

        .nav-links {
          display: flex;
          gap: 0.5rem;
          background: #eef2ef;
          padding: 0.25rem;
          border-radius: 60px;
        }

        .nav-link {
          padding: 0.5rem 1.25rem;
          border-radius: 40px;
          text-decoration: none;
          font-weight: 600;
          color: #4a6a5e;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          background: transparent;
          border: none;
        }

        .nav-link.active {
          background: white;
          color: #206a5d;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .nav-link:hover:not(.active) {
          background: rgba(32, 106, 93, 0.1);
          color: #206a5d;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .icon-button {
          border: 1px solid #d0d9d3;
          background: #fff;
          border-radius: 7px;
          padding: 10px 12px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          position: relative;
          color: #17211d;
        }

        .logout-button {
          background: #fee2e2;
          border: 1px solid #fecaca;
          border-radius: 7px;
          padding: 10px 12px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-weight: 600;
          color: #b91c1c;
        }

        .notification-button span {
          position: absolute;
          top: -7px;
          right: -7px;
          min-width: 19px;
          height: 19px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background: #c3523f;
          color: white;
          font-size: 11px;
          font-weight: 900;
          padding: 0 5px;
        }

        .workspace {
          padding: 28px;
          min-width: 0;
        }

        /* Section Styles with Cards */
        .section-card {
          background: #ffffff;
          border: 1px solid #dbe3de;
          border-radius: 16px;
          padding: 20px 24px;
          margin-bottom: 28px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          transition: box-shadow 0.2s ease;
        }

        .section-card:hover {
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          padding-bottom: 12px;
          border-bottom: 2px solid #eef2ef;
        }

        .section-header svg {
          color: #206a5d;
        }

        .section-header h3 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #17211d;
          margin: 0;
        }

        .section-header p {
          margin: 0;
          color: #6d7c74;
          font-size: 0.85rem;
          margin-left: auto;
        }

        .topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }

        .topbar p {
          color: #6c776f;
          font-weight: 800;
          margin-bottom: 6px;
        }

        .topbar h2 {
          font-size: 30px;
          margin-bottom: 0;
        }

        .notification-panel {
          position: fixed;
          right: 86px;
          top: 80px;
          z-index: 100;
          width: min(360px, calc(100vw - 32px));
          background: #ffffff;
          border: 1px solid #d8e1dc;
          border-radius: 8px;
          box-shadow: 0 18px 50px rgba(23, 33, 29, 0.16);
          padding: 14px;
        }

        .notification-panel header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .notification-panel h3 {
          margin-bottom: 0;
          font-size: 16px;
        }

        .notification-panel header button {
          border: 0;
          background: #eef5f2;
          color: #1f5c50;
          border-radius: 7px;
          padding: 7px 9px;
          font-weight: 800;
        }

        .notification-panel article {
          border-top: 1px solid #edf1ee;
          padding: 10px 0;
          display: grid;
          gap: 4px;
        }

        .notification-panel article.unread strong {
          color: #17483f;
        }

        .notification-panel article span {
          color: #697870;
          font-size: 13px;
          margin: 0;
        }

        .toast {
          position: fixed;
          right: 24px;
          top: 18px;
          z-index: 5;
          border: 1px solid #b9d1c8;
          background: #e6f3ee;
          color: #17483f;
          border-radius: 7px;
          padding: 10px 14px;
          font-weight: 800;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(150px, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .metric, .workflow-panel {
          background: #ffffff;
          border: 1px solid #dbe3de;
          border-radius: 12px;
          padding: 16px;
        }

        .metric {
          display: grid;
          gap: 8px;
        }

        .metric svg {
          color: #206a5d;
        }

        .metric span {
          color: #6d7c74;
          font-weight: 700;
        }

        .metric strong {
          font-size: 30px;
        }

        .workflow-panel {
          grid-column: 1 / -1;
          display: grid;
          gap: 10px;
        }

        .workflow-row {
          display: grid;
          grid-template-columns: 120px 1fr 32px;
          align-items: center;
          gap: 12px;
        }

        .workflow-row div {
          height: 8px;
          background: #edf1ee;
          border-radius: 999px;
          overflow: hidden;
        }

        .workflow-row i {
          display: block;
          height: 100%;
          background: #62a68f;
          border-radius: inherit;
        }

        .toolbar {
          display: grid;
          grid-template-columns: auto minmax(180px, 1fr) 160px 160px auto;
          gap: 10px;
          align-items: center;
        }

        .task-form {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .task-form .wide {
          grid-column: span 2;
        }

        .file-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .file-button {
          position: relative;
          overflow: hidden;
        }

        .file-button input {
          position: absolute;
          opacity: 0;
          inset: 0;
          cursor: pointer;
        }

        .board {
          display: grid;
          grid-template-columns: repeat(6, minmax(220px, 1fr));
          gap: 12px;
          overflow-x: auto;
          padding-bottom: 8px;
        }

        .lane {
          min-width: 220px;
          background: #eef2ef;
          border: 1px solid #dce4df;
          border-radius: 12px;
          padding: 12px;
        }

        .lane header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .lane h2 {
          font-size: 15px;
          margin-bottom: 0;
        }

        .lane header span {
          background: #fff;
          border-radius: 999px;
          padding: 3px 8px;
          font-weight: 800;
          font-size: 12px;
        }

        .lane-stack {
          display: grid;
          gap: 10px;
        }

        .task-card {
          background: #fff;
          border: 1px solid #d9e0dc;
          border-left: 4px solid #7fa996;
          border-radius: 8px;
          padding: 12px;
          display: grid;
          gap: 10px;
        }

        .priority-high, .priority-critical {
          border-left-color: #c3523f;
        }

        .priority-low {
          border-left-color: #6293bd;
        }

        .task-topline, .task-meta {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          color: #6b7871;
          font-size: 12px;
          font-weight: 800;
        }

        .task-card h3 {
          font-size: 16px;
          margin-bottom: 0;
        }

        .task-card p {
          color: #5f6d66;
          font-size: 13px;
          line-height: 1.45;
          margin-bottom: 0;
        }

        .task-meta span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .tags span {
          background: #eef5f2;
          color: #1f5c50;
          border-radius: 999px;
          padding: 4px 8px;
          font-size: 12px;
          font-weight: 800;
        }

        .comment-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 6px;
          margin-top: 8px;
        }

        .comment-row input, .comment-row button {
          padding: 8px;
          font-size: 12px;
        }

        .primary, .toolbar button, .file-actions button, .file-button, .comment-row button {
          border: 0;
          border-radius: 8px;
          background: #206a5d;
          color: white;
          padding: 10px 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 600;
          transition: all 0.2s;
        }

        .primary:hover, .toolbar button:hover, .file-actions button:hover, .file-button:hover, .comment-row button:hover {
          background: #1a5a4f;
          transform: translateY(-1px);
        }

        .toolbar button {
          background: #206a5d;
        }

        .file-actions button:last-child {
          background: #4a6a5e;
        }

        .file-actions button:last-child:hover {
          background: #3d5a50;
        }

        select, input, textarea {
          border: 1px solid #d0d9d3;
          border-radius: 8px;
          padding: 10px 12px;
          background: #ffffff;
        }

        select:focus, input:focus, textarea:focus {
          outline: none;
          border-color: #206a5d;
          box-shadow: 0 0 0 3px rgba(32, 106, 93, 0.1);
        }

        @media (max-width: 1050px) {
          .dashboard-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .task-form, .toolbar {
            grid-template-columns: 1fr 1fr;
          }
          .task-form .wide {
            grid-column: span 2;
          }
        }

        @media (max-width: 768px) {
          .workspace {
            padding: 16px;
          }
          .topbar {
            align-items: flex-start;
            flex-direction: column;
          }
          .topbar h2 {
            font-size: 22px;
          }
          .dashboard-grid, .task-form, .toolbar {
            grid-template-columns: 1fr;
          }
          .task-form .wide {
            grid-column: auto;
          }
          .workflow-row {
            grid-template-columns: 92px 1fr 28px;
          }
          .top-nav {
            padding: 0.75rem 1rem;
          }
          .nav-links {
            order: 3;
            width: 100%;
            justify-content: center;
          }
          .section-card {
            padding: 16px;
          }
        }
      `}</style>

      {/* Top Navigation Bar */}
      <nav className="top-nav">
        <div className="nav-brand">
          <h1>Smart Ops</h1>
          <div className="user-badge">
            <span className="user-name">{user.name}</span>
            <span className="role-pill">{user.role}</span>
          </div>
        </div>
        <div className="nav-links">
          <button
            className={`nav-link ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => scrollToSection("dashboard-section")}
          >
            <LayoutDashboard size={16} /> Dashboard
          </button>
          <button
            className={`nav-link ${activeTab === "tasks" ? "active" : ""}`}
            onClick={() => scrollToSection("tasks-section")}
          >
            <ListTodo size={16} /> Tasks
          </button>
          <button
            className={`nav-link ${activeTab === "import" ? "active" : ""}`}
            onClick={() => scrollToSection("import-section")}
          >
            <FileSpreadsheet size={16} /> Import/Export
          </button>
        </div>
        <div className="nav-actions">
          <button
            className="icon-button notification-button"
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            <Bell size={18} />
            {notifications.unread > 0 && <span>{notifications.unread}</span>}
          </button>
          <button className="icon-button" onClick={() => loadData()} title="Refresh">
            <RefreshCw size={18} />
          </button>
          <button className="logout-button" onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <section className="workspace">
        <header className="topbar" id="dashboard-section">
          <div>
            <p>Operations command center</p>
            <h2>Task visibility, ownership, and accountability</h2>
          </div>
        </header>

        {showNotifications && (
          <section className="notification-panel">
            <header>
              <h3>Notifications</h3>
              <button onClick={markNotificationsRead}>Mark read</button>
            </header>
            {notifications.notifications.length === 0 ? (
              <p>No notifications yet.</p>
            ) : (
              notifications.notifications.slice(0, 8).map((item) => (
                <article key={item._id} className={item.readAt ? "" : "unread"}>
                  <strong>{item.message}</strong>
                  <span>{item.actor?.name || "System"} · {new Date(item.createdAt).toLocaleDateString()}</span>
                </article>
              ))
            )}
          </section>
        )}

        {message && <button className="toast" onClick={() => setMessage("")}>{message}</button>}

        {/* Dashboard Section Card */}
        <div className="section-card">
          <div className="section-header">
            <LayoutDashboard size={20} />
            <h3>Analytics & Metrics</h3>
            <p>Real-time overview</p>
          </div>
          <Dashboard metrics={metrics} />
        </div>

        {/* Tasks & Filters Section Card */}
        <div className="section-card" id="tasks-section">
          <div className="section-header">
            <ListTodo size={20} />
            <h3>Task Management</h3>
            <p>Filter, search and manage tasks</p>
          </div>
          
          <div className="toolbar">
            <Filter size={18} />
            <input
              placeholder="Search tasks by title..."
              value={filters.q}
              onChange={(event) => setFilters({ ...filters, q: event.target.value })}
            />
            <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
              <option value="">All status</option>
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="blocked">Blocked</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </select>
            <select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}>
              <option value="">All priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            <button onClick={() => loadData(filters)}>Apply Filters</button>
          </div>
        </div>

        {/* Create Task Section Card */}
        {canManage && (
          <div className="section-card">
            <div className="section-header">
              <PlusCircle size={20} />
              <h3>Create New Task</h3>
              <p>Add task to workflow</p>
            </div>
            <TaskForm users={users} onCreate={createTask} />
          </div>
        )}

        {/* Import/Export Section Card */}
        <div className="section-card" id="import-section">
          <div className="section-header">
            <FileSpreadsheet size={20} />
            <h3>Data Import / Export</h3>
            <p>Bulk operations with CSV</p>
          </div>
          <div className="file-actions">
            {canManage && (
              <label className="file-button">
                <Upload size={16} /> Import CSV
                <input type="file" accept=".csv" onChange={importCsv} />
              </label>
            )}
            <button onClick={exportCsv}>
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {/* Task Board Section Card */}
        <div className="section-card">
          <div className="section-header">
            <LayoutDashboard size={20} />
            <h3>Task Board</h3>
            <p>Drag-and-drop workflow</p>
          </div>
          <TaskBoard tasks={tasks} user={user} onUpdate={updateTask} onComment={addComment} />
        </div>
      </section>
    </main>
  );
}