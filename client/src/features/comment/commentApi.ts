export type Comment = {
    id: number;
    body: string;
    taskId: number;
    createdAt: string;
}

export function fetchComments(taskId: number) {
    return fetch("http://localhost:3000/api/tasks/" + taskId + "/comments", {
        credentials: "include",
    });
}

export function createComment(taskId: number, body: string) {
    return fetch("http://localhost:3000/api/tasks/" + taskId + "/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ body: body }),
    });
}

export function deleteComment(id: number) {
    return fetch("http://localhost:3000/api/comments/" + id, {
        method: "DELETE",
        credentials: "include",
    });
}