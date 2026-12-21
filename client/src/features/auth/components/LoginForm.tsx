import { useState } from "react";
import { apiFetch } from "../../../api";

type Props = {
    onLogin: (user: { id: number; name: string; email: string }) => void;
};

export function LoginForm({ onLogin }: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleLogin() {

        try{

        const res = await apiFetch("/api/auth/login", "POST", {
            email: email,
            password: password,
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.error || "ログインに失敗しました");
            return;
        }
        
        setError("");
        setPassword("");
        onLogin(data.user);
    }catch{
        setError("サーバーに繋がりませんでした");
    }
}

    return (
        <div>
        <h1>ログイン</h1>
        {error !== "" && <p style={{ color: "red" }}>{error}</p>}
        <div>
            メールアドレス：
            <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            />

        </div>
        <div>
            パスワード：
            <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            />
        </div>
        <button onClick={handleLogin}>ログイン</button>
        </div>
    );
}