import { useEffect, useMemo, useState } from "react";
import { createTask, deleteTask, getTasks, updateTask } from "./services/client";
import type { Task, TaskCreate, TaskPriority, TaskStatus } from "./services/types";

const statuses: TaskStatus[] = ["New", "InProgress", "Done"];
const priorities: TaskPriority[] = ["Low", "Medium", "High"];
type Sort = "duedate:asc" | "duedate:desc";

function emptyForm(): TaskCreate {
  return {
    title: "",
    description: "",
    status: "New",
    priority: "Medium",
    dueDate: null,
  };
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("duedate:asc");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TaskCreate>(emptyForm());

  const normalizedTitle = form.title.replace(/"/g, "").trim();
  const canSubmit = normalizedTitle.length > 0;

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks(q.trim() || undefined, sort);
      setTasks(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Title is required.");
      return;
    }

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description?.trim() || null,
        dueDate: form.dueDate || null,
      };

      if (editingId === null) {
        await createTask(payload);
      } else {
        await updateTask(editingId, payload);
      }

      setEditingId(null);
      setForm(emptyForm());
      await load();
    } catch (e: any) {
      setError(e?.message ?? "Failed to save task");
    }
  }

  function startEdit(t: Task) {
    setEditingId(t.id);
    setForm({
      title: t.title,
      description: t.description ?? "",
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate ?? null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this task?")) return;
    setError(null);
    try {
      await deleteTask(id);
      await load();
    } catch (e: any) {
      setError(e?.message ?? "Failed to delete task");
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 16, fontFamily: "system-ui, Arial" }}>
      <h1 style={{ marginBottom: 6 }}>Task Tracker</h1>
      <p style={{ marginTop: 0, opacity: 0.75 }}>Simple CRUD app (React + .NET API)</p>

      {/* Create / Edit */}
      <section style={{ padding: 12, border: "1px solid #eee", borderRadius: 8, marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>
          {editingId ? `Edit Task #${editingId}` : "Create Task"}
        </h2>

        <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
          <input
            placeholder="Title (required)"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />

          <textarea
            placeholder="Description"
            value={form.description ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
          />

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <label>
              Status{" "}
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as TaskStatus }))}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Priority{" "}
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as TaskPriority }))}
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Due date{" "}
              <input
                type="datetime-local"
                value={form.dueDate ? form.dueDate.slice(0, 16) : ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    dueDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                  }))
                }
              />
            </label>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" disabled={!canSubmit}>
              {editingId ? "Save changes" : "Create"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm());
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Search + Sort */}
      <section style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
        <input
          placeholder="Search title/description…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ flex: 1 }}
        />
        <button onClick={load}>Search</button>

        <label>
          Sort{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="duedate:asc">dueDate:asc</option>
            <option value="duedate:desc">dueDate:desc</option>
          </select>
        </label>
      </section>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {/* List */}
      <table width="100%" cellPadding={8} style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
            <th>Title</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Due</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
              <td>
                <div style={{ fontWeight: 600 }}>{t.title}</div>
                {t.description && <div style={{ opacity: 0.8 }}>{t.description}</div>}
              </td>
              <td>{t.status}</td>
              <td>{t.priority}</td>
              <td>{t.dueDate ? new Date(t.dueDate).toLocaleString() : "-"}</td>
              <td style={{ display: "flex", gap: 8 }}>
                <button onClick={() => startEdit(t)}>Edit</button>
                <button onClick={() => onDelete(t.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {!loading && tasks.length === 0 && (
            <tr>
              <td colSpan={5} style={{ opacity: 0.7 }}>
                No tasks found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
