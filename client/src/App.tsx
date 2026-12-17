import { useState, useEffect} from "react";
import type { Task } from "./features/task/taskType";
import { TaskList } from "./features/task/components/TaskList";
import { TaskForm } from "./features/task/components/TaskForm";


export default function App() {

  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [done, setDone] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadTasks(searchQ: string, searchDone: string) {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/tasks?q=" + encodeURIComponent(searchQ) + "&done=" + searchDone);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        setLoading(false);
        return;
      }
      setTasks(data.tasks);
      setError("");
      setLoading(false);
    }catch{
      setError("サーバーに繋がりませんでした");
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks("","");
  },[q,done]);

  function handleSearch() {
    loadTasks(q, done);
  }

  function handleClear() {
    setQ("");
    setDone("");
    loadTasks("","")
  }

  async function handleAdd(
    title: string,
    detaile: string | null,
    dueDate: string | null
  ) {
    try {
      const res = await fetch("http://localhost:3000/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          detail: detaile,
          dueDate: dueDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setTasks(tasks.concat(data.task));
      setError("");
    }catch{
      setError("サーバーに繋がりませんでした");
    }
  }
   

 async function handleDone(id: number) {
  try{
    const res = await fetch("http://localhost:3000/api/tasks/" + id + " /done", {
      method: "PATCH",
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }

    setTasks(
      tasks.map((task) => {
        if (task.id === id) {
          return data.task;
        }
        return task;
      })

    );
    setError("")
 
      }catch {
        setError("サーバーに繋がりませんでした");
      }
    

 }

 async function handleDelete(id: number) {
  try{
    const res = await fetch("http://localhost:3000/api/tasks/"+ id, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }

    setTasks(
      tasks.filter((task) => {
        return task.id !== id;
      })
    );
    setError("");
  }catch {
    setError("サーバーに繋がりませんでした");
  }
 }



  return (
    <div>
      <h1>タスク一覧</h1>
      {error !== "" && <p style={{ color: "red" }}>{error}</p>}
      

      <div>
        
        <input
        type="text"
        placeholder="キーワードで探す"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      状態：
      <select value={done} onChange={(e) => setDone(e.target.value)}>
        <option value="">表示するタスク▼</option>
        <option value="false">未完了</option>
        <option value="true">完了</option>
      </select>
      <button onClick={handleSearch}>さがす</button>
      <button onClick={handleClear}>条件をクリア</button>
      </div>

    <TaskForm onAdd={handleAdd}/>

     {loading ? (
        <p>読み込み中...</p>
      ) : tasks.length === 0 ? (
        <p>表示するタスクがありません。下のフォームから追加してみましょう</p>
      ) : (
        <TaskList
        tasks={tasks}
        handleDone={handleDone}
        handleDelete={handleDelete}
        />
      )
      }


        </div>
        
  
    
  );
}