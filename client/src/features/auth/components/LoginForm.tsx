import { useState } from "react";
import { apiFetch } from "../../../api/api";

type Props = {
    onLogin: (user: { id: number; name: string; email: string }) => void;
};

export function LoginForm({ onLogin }: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loding, setLoding] = useState(false);

    async function handleLogin() {
        setLoding(true);

        try{

        const res = await apiFetch("/api/auth/login", "POST", {
            email: email,
            password: password,
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.error || "ログインに失敗しました");
            setLoding(false);
            return;
        }
        
        setError("");
        setPassword("");
        setLoding(false);
        onLogin(data.user);
    }catch{
        setError("サーバーに繋がりませんでした");
        setLoding(false);
    }
}

    return (
        <div>
        <h1>ログイン</h1>
        {error !== "" && <p style={{ color: "red" }}>{error}</p>}
        <div>
        
            <input
            type="email"
            placeholder="メールアドレス"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            />

        </div>
        <div>
            
            <input
            type="password"
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            />
        </div>
        <button onClick={handleLogin}>ログイン</button>
        {loding && <p>確認中...</p>}
        </div>
    );
}