const API_BASE = "http://localhost:3000";

export function apiFetch(path: string, method = "GET", body?: object) {
    if (body) {
        return fetch(API_BASE + path, {
            method: method,
            headers: {"Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(body),
        });
    }
    return fetch(API_BASE + path, {
        method: method,
        credentials: "include",
    });
}