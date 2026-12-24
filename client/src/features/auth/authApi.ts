import { apiFetch } from "../../api/api";

//ログイン状態の確認

export function getMe() {
    return apiFetch("/api/auth/me");
}

//ログアウト

export function logout() {
    return apiFetch("/api/auth/logout", "POST");
}

//ログイン

export function login(body: { email: string; password: string}) {
  return apiFetch("/api/auth/login", "POST", body);
}

//新規登録

export function register(body: {
    name: string;
    email: string;
    password: string;
}) {
    return apiFetch("/api/auth/register","POST",body);
}