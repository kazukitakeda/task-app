import { useState } from "react";
import { apiFetch } from "../../../api/api";
import { TaskEditForm } from "./TaskEditForm"
import { CommentSection } from "../../comment/components/CommentSection";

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
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(false);



    async function handleDeleteTask() {

        if (!window.confirm("このタスクを削除しますか?")) {
            return;
        }

        try {
            const res = await apiFetch("/api/tasks/" + task.id, "DELETE");

            if (!res.ok) {
                setError("タスクの削除に失敗しました");
                return;
            }
            onBack();

        } catch {
            setError("サーバーに繋がりませんでした");
        }
    }

    if (editing) {
        return (
            <TaskEditForm
            task= {task}
            onSaved={(updated) => {
                setEditing(false);
                onSaved(updated);
            }}


            onCancel={() => setEditing(false)}
            
            />
        );
    }



    return (
      <div style={{ paddingTop: "0px"}}>

        <h1>タスク詳細画面</h1>
        <button className="btn-outline" onClick={onBack}>一覧に戻る</button>
        {error !== "" && <p style={{ color: "red"}}>{error}</p>}

        <ul>
            <li>
                {task.title}
            </li>
        </ul>
            <p>
                状態： {task.done ? "完了" : "未完了"} / 期限：{" "}
                {task.dueDate !== null ? task.dueDate.slice(0,10) : "なし"}
            </p>

            <div>
                <p style={{ whiteSpace: "pre-wrap"}} >
                    {task.detail !== null && task.detail !== "" ? task.detail : "詳細はありません"}
                </p>
            </div>

            <button onClick={() => setEditing(true)}>編集する</button>
            <button className="btn-danger" onClick={handleDeleteTask}>削除する</button>

            <CommentSection taskId={task.id} />

      </div>
    );
}