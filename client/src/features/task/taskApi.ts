import { apiFetch } from "../../api/api";

export function updateTask(
    id: number,
    body: {title: string; detail: string; dueDate: string}
){
    return apiFetch("/api/tasks/" + id, "PUT", body);
}

export function createTask(body: {
    title: string;
    detail: string | null;
    dueDate: string | null;
}) {
    return apiFetch("/api/tasks", "POST", body);
}