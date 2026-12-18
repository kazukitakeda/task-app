import { useState, useEffect} from "react";
import type { Task } from "./features/task/taskType";
import { TaskList } from "./features/task/components/TaskList";
import { TaskForm } from "./features/task/components/TaskForm";
import { TaskSearchForm} from "./features/task/components/TaskSearchForm";


export default function App() {

  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
 
  const [loading, setLoading] = useState(false);

  async function loadTasks(searchQ: string, searchDone: string) {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/tasks?q=" + encodeURIComponent(searchQ) + "&done=" + searchDone, {credentials: "include"});
      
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
  },[]);

 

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
        credentials: "include",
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
      credentials: "include",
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
      credentials: "include",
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
      

     <TaskSearchForm onSearch= {loadTasks} />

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