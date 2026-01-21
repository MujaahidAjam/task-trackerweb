export type TaskStatus = "New" | "InProgress" | "Done";
export type TaskPriority = "Low" | "Medium" | "High";

export type Task = {
    id: number;
    title: string;
    description?: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: string | null;
    createdAt: string;
};

export type TaskCreate = {
    title: string;
    description?: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: string | null;
};

export type TaskUpdate = Partial<TaskCreate>;
