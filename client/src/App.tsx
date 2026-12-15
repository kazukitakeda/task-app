import { useState } from "react";

type Task = {
  id: number;
  title: string;
  detail: string | null;
  dueDate: string | null;
  done: boolean;
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "買い物に行く", detail: "牛乳を買う", dueDate: "2026-12-20", done: false},
    { id: 2, title: "部屋の掃除", detail: null, dueDate: null, done: true },
    { id: 3, title: "資料の提出", detail: "17時までに提出する", dueDate: "2026-12-18", done: false},

  ]);

  return (
      <div>
        <h1>タスク一覧</h1>
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <span>{task.title}</span>
              <span>({task.done ? "完了" : "未完了"})</span>
              {task.dueDate !== null && <span>期限:{task.dueDate}</span>}
            </li>
          ))}
        </ul>
      </div>
    
  );
}