import { useState, useEffect} from "react";
import type { Task } from "./features/task/taskTypes";
import { TaskList } from "./features/task/components/TaskList";
import { TaskForm } from "./features/task/components/TaskForm";
import { TaskSearchForm} from "./features/task/components/TaskSearchForm";
import { LoginForm } from "./features/auth/components/LoginForm";
import { RegisterForm } from "./features/auth/components/RegisterForm";
import { apiFetch } from "./api/api";
import { TaskDetail } from "./features/task/components/TaskDetail";
import { createTask } from "./features/task/taskApi";

type User = {
  id: number;
  name: string;
  email: string;
};

export default function App() {

  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] =  useState("login");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);



  async function loadTasks(searchQ: string, searchDone: string) {
    setLoading(true);
    try {
      const res = await apiFetch("/api/tasks?q=" + encodeURIComponent(searchQ) + "&done=" + searchDone);
      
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

   async function checkLogin() {
    try {
      const res = await apiFetch("/api/auth/me");


      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        loadTasks("", "");
      }
      setChecking(false);
    } catch {
      setError("サーバーに繋がりませんでした");
      setChecking(false);
    }
   }

  checkLogin();
},[]);

function handleLogin(loggedInUser: User) {
  setUser(loggedInUser);
  setError("");
  loadTasks("","");
}

async function handleLogout() {
  await apiFetch("/api/auth/logout", "POST");
  setUser(null);
  setTasks([]);
}
 

  async function handleAdd(
    title: string,
    detaile: string | null,
    dueDate: string | null
  ) {
    try {
      const res = await createTask({
        title: title,
        detail: detaile,
        dueDate: dueDate,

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
    const res = await apiFetch("/api/tasks/" + id + "/done", "PATCH");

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
    const res = await apiFetch("/api/tasks/" + id, "DELETE");
    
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

if (checking) {
  return <p>確認中...</p>;
}

if (user === null) {
  if (mode === "login") {
return (
  <div>
    <LoginForm onLogin={handleLogin} />
    <p>
      <button onClick={() => setMode("register")}
        
        style={{
          background: "none",
          border: "none",
          color: "blue",
          textDecoration: "underline",
          cursor: "pointer",
        }}
        
        >アカウントを作る</button>
    </p>
  </div>
);
  }
  
return (
  <div>
    <RegisterForm onLogin={handleLogin} />
    <p>すでにアカウントをお持ちの方は
      <button onClick={() => setMode("login")}
        style={{
          background: "none",
          border: "none",
          color: "blue",
          textDecoration: "underline",
          cursor: "pointer",
        }}

        >ログイン</button>
    </p>
  </div>
);

}

if (selectedTask !== null) {
  return (
    <TaskDetail
    task={selectedTask}
    onSaved={() => {
      setSelectedTask(null)
      loadTasks("","")
    }}
    onBack={() => setSelectedTask(null)}
    />
  );
}


  return (
    <div>
      <h1>タスク一覧</h1>

      <p>
        {user.name} さんでログイン中
        <button onClick={handleLogout}>ログアウト</button>
      </p>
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
        onSelect={(task) => setSelectedTask(task)}
        />
      )
      }


        </div>
        
  
    
  );
}