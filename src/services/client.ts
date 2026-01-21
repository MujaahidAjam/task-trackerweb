import type { Task, TaskCreate, TaskUpdate } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "https://localhost:7040";

async function handle<T>(resp: Response): Promise<T> {
    if (resp.ok) return resp.json();

    const text = await resp.text();
    try {
        const json = JSON.parse(text);
        const msg = json.detail ?? json.title ?? text;
        throw new Error(msg);
    } catch {
        throw new Error(text || "Request failed");
    }
}

export async function getTasks(q?: string, sort?: string): Promise<Task[]> {
    const url = new URL(`${API_BASE}/api/tasks`);
    if (q) url.searchParams.set("q", q);
    if (sort) url.searchParams.set("sort", sort);
    const resp = await fetch(url.toString());
    return handle<Task[]>(resp);
}

export async function createTask(payload: TaskCreate): Promise<Task> {
    const resp = await fetch(`${API_BASE}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    return handle<Task>(resp);
}

export async function updateTask(id: number, payload: TaskUpdate): Promise<Task> {
    const resp = await fetch(`${API_BASE}/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    return handle<Task>(resp);
}

export async function deleteTask(id: number): Promise<void> {
    const resp = await fetch(`${API_BASE}/api/tasks/${id}`, { method: "DELETE" });
    if (!resp.ok) throw new Error(`Failed to delete task ${id}`);
}
