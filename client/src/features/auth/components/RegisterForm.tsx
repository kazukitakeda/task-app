import { useState } from "react";
import { apiFetch } from "../../../api";

type Props = {
    onLogin: (user: { id: number; name: string; email: string }) => void;
};

export function RegisterForm({ onLogin }: Props){
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleRegister() {
        if (name.trim() === ""){
            setError("名前を入力してください");
            return;
        }
        if (!email.includes("@")){
            setError("メールアドレスの形式が正しくありません");
            return;
        }
        if (password.length < 8) {
            setError("パスワードは8文字以上で入力してください");
            return;
        }

        try {
            const res = await apiFetch("/api/auth/register", "POST", {
                name: name,
                email: email,
                password: password,
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "新規登録に失敗しました");
                return;
            }
            setError("");
            setPassword("");
            onLogin(data.user);

        }catch {
            setError("サーバーに繋がりませんでした");
        }

    }

    return (
        <div>
            <h1>新規登録</h1>
            {error !=="" && <p style={{ color: "red" }}>{error}</p>}
            <div>
                名前：
                <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                />
            </div>
            <div>
                メールアドレス：
                <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />

            </div>
            <div>
                パスワード(8文字以上)
                <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

            </div>
            <button onClick={handleRegister}>登録する</button>
        </div>
    );
}