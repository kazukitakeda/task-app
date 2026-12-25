import { useState } from "react";
import { login } from "../authApi";
import type { User } from "../../../types/userTypes";

type Props = {
    onLogin: (user: User) => void;
};

export function LoginForm({ onLogin }: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        setLoading(true);

        try{

        const res = await login({
            email: email,
            password: password,
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.error || "ログインに失敗しました");
            setLoading(false);
            return;
        }
        
        setError("");
        setPassword("");
        setLoading(false);
        onLogin(data.user);
    }catch{
        setError("サーバーに繋がりませんでした");
        setLoading(false);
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
        <button onClick={handleLogin} disabled={loading}>ログイン</button>
        {loading && <p>確認中...</p>}
        </div>
    );
}