import { apiFetch } from "../../api/api";


//更新
export function updateTask(
    id: number,
    body: {title: string; detail: string; dueDate: string}
){
    return apiFetch("/api/tasks/" + id, "PUT", body);
}

//追加
export function createTask(body: {
    title: string;
    detail: string | null;
    dueDate: string | null;
}) {
    return apiFetch("/api/tasks", "POST", body);
}

//削除
export function deleteTask(id: number) {
    return apiFetch("/api/tasks/" + id, "DELETE");
}

//完了状態

export function toggleTaskDone(id: number) {
    return apiFetch("/api/tasks/" + id + "/done", "PATCH");
}

//一覧取得

export function fetchTasks(searchQ: string, searchDone: string) {
    return apiFetch(
        "/api/tasks?q=" + encodeURIComponent(searchQ) + "&done=" + encodeURIComponent(searchDone)
   );
}