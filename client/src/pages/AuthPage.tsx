import { useState } from "react";
import { RegisterForm } from "../features/auth/components/RegisterForm";
import { LoginForm } from "../features/auth/components/LoginForm";
import { Button } from "../components/Button";
import type { User } from "../types/userTypes";

type Props = {
    onLogin: (user: User) => void;
};

export function AuthPage({ onLogin }: Props) {
    const [mode, setMode] = useState<"login" | "register">("login");

    if (mode === "register") {
        return (
            <div>
                <RegisterForm onLogin={onLogin} />
                <p>
                  <Button label="ログイン" onClick={() => setMode("login")} />
                </p>
            </div>
        );
    }
        return (
            <div>
                <LoginForm onLogin={onLogin} />
                <p>
                  <Button label="アカウントを作る" onClick={() => setMode("register")} />

                </p>
            </div>
        );
    }
