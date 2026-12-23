import { useState } from "react";
import { apiFetch } from "../../../api/api";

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
    onCancel: () => void;
};

export function TaskEditForm({task, onSaved,onCancel}: Props) {
    let firstDetail = "";
    if (task.detail !== null) {
        firstDetail = task.detail;
    }
    let firstDueDate = "";
    if(task.dueDate !== null) {
        firstDueDate = task.dueDate;
    }

    const [title, setTitle] = useState(task.title);
    const [detail, setDetail] = useState(firstDetail);
    const [dueDate, setDueDate] = useState(firstDueDate);
    const [error, setError] = useState("")

    async function handleSave() {
        if (title.trim() === "") {
            setError("タイトルを入力してください");
            return;
        }

        try {
            const res = await apiFetch("/api/tasks/" + task.id, "PUT", {
                title: title,
                detail: detail,
                dueDate: dueDate,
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
        <h1>タスク編集</h1>
        {error !== "" && <p style={{ color: "red"}}>{error}</p>}

        <div>
            <input
            type="text"
            placeholder="タイトル"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            />
        </div>


        <div>
            <textarea
            placeholder="詳細"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            />
        </div>


        <div>
            期限：
            <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            />
        </div>

        <button onClick={onCancel}>やめる</button>
        <button onClick={handleSave}>保存</button>

        </div>
        
    )
}


