import { useState } from "react";
import { apiFetch } from "../../../api";

type Task = {
    id: number;
    title: string;
    detail: string | null;
    dueDate: string | null;
    done: boolean;
};

type Props = {
    task: Task;
    onSaved: (updated: Task) => void;
    onBack: () => void;
};

export function TaskDetail({ task, onSaved, onBack }: Props) {
    let initialDetail = "";
    if (task.detail !== null) {
        initialDetail = task.detail;
    }
    let initialDueDate = "";
    if (task.dueDate !== null) {
        initialDueDate = task.dueDate. slice(0,10);
    } 

    const [detail, setDetail] = useState(initialDetail);
    const [error, setError] = useState("");

    async function handleSave() {
        
        try {
            const res = await apiFetch("/api/tasks/" + task.id, "PUT", {
                title: task.title,
                detail: detail,
                dueDate: task.dueDate,
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error);
                return;
            }

            setError("");
            onSaved(data.task);
        } catch {
            setError("サーバーに繋がりませんでした");
        }
    }

    return (
        <div>
            <h1>タスク詳細</h1>
            {error !== "" && <p style={{ color: "red" }}>{error}</p>}

            
                

            <div>
                <textarea
                placeholder="詳細を入力"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                />
                </div>

                


                    <button onClick={handleSave}>保存</button> 
                    <button onClick={onBack}>一覧に戻る</button>



        </div>
    );
}

