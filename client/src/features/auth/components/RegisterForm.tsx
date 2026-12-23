import { useState } from "react";
import { apiFetch } from "../../../api/api";

type Props = {
    onLogin: (user: { id: number; name: string; email: string }) => void;
};

export function RegisterForm({ onLogin }: Props){
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loding, setLoding] = useState(false);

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

        setLoding(true);

        try {
            const res = await apiFetch("/api/auth/register", "POST", {
                name: name,
                email: email,
                password: password,
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "新規登録に失敗しました");
                setLoding(false);
                return;
            }
            setError("");
            setPassword("");
            setLoding(false);
            onLogin(data.user);

        }catch {
            setError("サーバーに繋がりませんでした");
            setLoding(false);
        }

    }

    return (
        <div>
            <h1>アカウントを作る</h1>
            {error !=="" && <p style={{ color: "red" }}>{error}</p>}
            <div>
                
                <input
                type="text"
                placeholder="名前を入力してください"
                value={name}
                onChange={(e) => setName(e.target.value)}
                />
            </div>
            <div>
                
                <input
                type="email"
                placeholder="メールアドレスを入力してください"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />

            </div>
            <div>
                
                <input
                type="password"
                placeholder="パスワードを入力してください"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

            </div>
            <button onClick={handleRegister}>登録する</button>
            {loding && <p>確認中です...</p>}
        </div>
    );
}