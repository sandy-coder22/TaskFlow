
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCheck,
  CircleHelp,
  ListTodo,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  LogOut
} from "lucide-react";

import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import TaskItem from "./components/TaskItem.jsx";
import AddTaskModal from "./components/AddTaskModal.jsx";
import AuthScreen from "./components/AuthScreen.jsx";

import { api } from "./lib/api.js";
import { useAuth } from "./context/AuthContext.jsx";

const todayString = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const viewTitles = {
  inbox: ["Inbox", "Everything you need to keep track of, all in one place."],
  today: ["Today", "A clear plan for a focused day."],
  upcoming: ["Upcoming", "A little look at what's ahead."],
  completed: ["Completed", "Look at everything you've accomplished."]
};

export default function App() {
  const { user, loading: authLoading, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState(["College", "Personal", "Learning"]);
  const [activeView, setActiveView] = useState("inbox");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState("all");

  const loadData = useCallback(async () => {
    try {
      setError("");

      const [taskData, projectData] = await Promise.all([
        api.getTasks(),
        api.getProjects()
      ]);

      setTasks(taskData);
      setProjects([
        ...new Set(["College", "Personal", "Learning", ...projectData])
      ]);
    } catch (err) {
      setError(`${err.message} Make sure the backend is running.`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data only after a user has logged in.
  useEffect(() => {
    if (authLoading) return;

    if (user) {
      setLoading(true);
      loadData();
    } else {
      setTasks([]);
      setProjects(["College", "Personal", "Learning"]);
      setLoading(false);
      setError("");
    }
  }, [user, authLoading, loadData]);

  const counts = useMemo(() => ({
    inbox: tasks.filter((t) => !t.completed).length,
    today: tasks.filter(
      (t) => !t.completed && t.dueDate === todayString()
    ).length,
    upcoming: tasks.filter(
      (t) => !t.completed && t.dueDate > todayString()
    ).length,
    completed: tasks.filter((t) => t.completed).length
  }), [tasks]);

  const visibleTasks = useMemo(() => {
    let list = [...tasks];

    if (activeView === "today") {
      list = list.filter(
        (t) => !t.completed && t.dueDate === todayString()
      );
    } else if (activeView === "upcoming") {
      list = list.filter(
        (t) => !t.completed && t.dueDate > todayString()
      );
    } else if (activeView === "completed") {
      list = list.filter((t) => t.completed);
    } else if (activeView.startsWith("project:")) {
      list = list.filter(
        (t) => t.project === activeView.slice(8) && !t.completed
      );
    } else if (activeView === "inbox") {
      list = list.filter((t) => !t.completed);
    }

    if (search.trim()) {
      const term = search.toLowerCase();

      list = list.filter((t) =>
        `${t.title} ${t.description} ${t.project}`
          .toLowerCase()
          .includes(term)
      );
    }

    if (priorityFilter !== "all") {
      list = list.filter(
        (t) => String(t.priority) === priorityFilter
      );
    }

    return list;
  }, [tasks, activeView, search, priorityFilter]);

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  function openCreate() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function saveTask(form) {
    try {
      if (editingTask) {
        await api.updateTask(editingTask.id, form);
      } else {
        await api.createTask(form);
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTask(id) {
    try {
      await api.toggleTask(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task? This cannot be undone.")) {
      return;
    }

    try {
      await api.deleteTask(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function addProject() {
    const name = window.prompt("Enter a project name:");

    if (!name?.trim()) return;

    const clean = name.trim();

    if (
      !projects.some(
        (p) => p.toLowerCase() === clean.toLowerCase()
      )
    ) {
      setProjects((old) => [...old, clean]);
    }

    setActiveView(`project:${clean}`);
  }

  async function handleLogout() {
    const { error } = await logout();

    if (error) {
      setError(error.message);
    }
  }

  // Wait while Supabase checks the saved login session.
  if (authLoading) {
    return (
      <div className="empty-state">
        <h3>Checking your session...</h3>
        <p>Please wait.</p>
      </div>
    );
  }

  // Show login/register screen when the user is not logged in.
  if (!user) {
    return <AuthScreen />;
  }

  const currentProject = activeView.startsWith("project:")
    ? activeView.slice(8)
    : null;

  const titleInfo = currentProject
    ? [currentProject, `Tasks organized in ${currentProject}.`]
    : viewTitles[activeView] || viewTitles.inbox;

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) =>
          view === "new" ? openCreate() : setActiveView(view)
        }
        projects={projects}
        counts={counts}
        onAddProject={addProject}
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
      />

      <main className="main-area">
        <Topbar
          search={search}
          onSearch={setSearch}
          onHelp={() =>
            window.alert(
              "TaskFlow helps you organize tasks by date, project and priority. Use Add task to get started."
            )
          }
        />

        <div className="page-content">

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: "12px",
              marginBottom: "18px",
              flexWrap: "wrap"
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "var(--text-secondary, #999)"
              }}
            >
              Logged in as: {user.email}
            </span>

            <button
              className="button button-outline"
              onClick={handleLogout}
              type="button"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>

          <section className="welcome-strip">
            <div>
              <span className="date-kicker">
                {new Date().toLocaleDateString("en", {
                  weekday: "long",
                  month: "long",
                  day: "numeric"
                })}
              </span>

              <h1>
                A little progress <em>every day.</em>
              </h1>

              <p>
                Make space for what matters. One task at a time.
              </p>
            </div>

            <div className="welcome-art">
              <div className="art-orbit orbit-one"></div>
              <div className="art-orbit orbit-two"></div>

              <div className="art-center">
                <Sparkles size={27} />
              </div>

              <span className="art-star star-one">✦</span>
              <span className="art-star star-two">✧</span>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon lavender">
                <ListTodo size={18} />
              </div>

              <div>
                <span>Active tasks</span>
                <strong>{activeCount}</strong>
              </div>

              <small>To work on</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon mint">
                <CheckCheck size={18} />
              </div>

              <div>
                <span>Completed</span>
                <strong>{completedCount}</strong>
              </div>

              <small>Nicely done</small>
            </div>

            <div className="stat-card progress-stat">
              <div className="stat-icon peach">
                <Target size={18} />
              </div>

              <div>
                <span>Overall progress</span>
                <strong>{progress}%</strong>
              </div>

              <div className="progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          </section>

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR WORKSPACE</span>
                <h2>{titleInfo[0]}</h2>
                <p>{titleInfo[1]}</p>
              </div>

              <button
                className="button button-primary"
                onClick={openCreate}
              >
                <Plus size={16} /> Add task
              </button>
            </div>

            {error && (
              <div className="error-banner">
                <CircleHelp size={17} />
                <span>{error}</span>
                <button onClick={loadData}>Retry</button>
              </div>
            )}

            <div className="list-toolbar">
              <div className="task-count">
                <span className="count-dot"></span>
                {visibleTasks.length}{" "}
                {visibleTasks.length === 1 ? "task" : "tasks"}
              </div>

              <label className="priority-filter">
                Priority

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="all">All priorities</option>
                  <option value="1">Urgent</option>
                  <option value="2">High</option>
                  <option value="3">Medium</option>
                  <option value="4">Low</option>
                </select>
              </label>
            </div>

            {loading ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <ListTodo size={25} />
                </div>

                <h3>Getting things ready...</h3>
                <p>Loading your tasks.</p>
              </div>
            ) : visibleTasks.length ? (
              <div className="task-list">
                {visibleTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={toggleTask}
                    onEdit={openEdit}
                    onDelete={deleteTask}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  <TrendingUp size={25} />
                </div>

                <h3>
                  {search ? "No matching tasks" : "A fresh page."}
                </h3>

                <p>
                  {search
                    ? "Try a different search phrase."
                    : "You're all caught up here. Add a task whenever you're ready."}
                </p>

                {!search && activeView !== "completed" && (
                  <button
                    className="button button-outline"
                    onClick={openCreate}
                  >
                    <Plus size={15} /> Create your first task
                  </button>
                )}
              </div>
            )}
          </section>

          <footer className="app-footer">
            <span>Made for thoughtful work.</span>
            <span>TaskFlow · Your day, in focus</span>
          </footer>
        </div>
      </main>

      <AddTaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={saveTask}
        projects={projects}
        initialTask={editingTask}
      />
    </div>
  );
}
