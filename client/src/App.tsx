import { useState, useEffect} from "react";
import type { Task } from "./features/task/taskTypes";
import { TaskList } from "./features/task/components/TaskList";
import { TaskForm } from "./features/task/components/TaskForm";
import { TaskSearchForm} from "./features/task/components/TaskSearchForm";
import { TaskDetail } from "./features/task/components/TaskDetail";
import { createTask, deleteTask, toggleTaskDone, fetchTasks } from "./features/task/taskApi";
import { getMe, logout } from "./features/auth/authApi";
import { AuthPage } from "./pages/AuthPage";
import type { User } from "./types/userTypes";


export default function App() {

  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);


//検索条件を添えて一覧取得
  async function loadTasks(searchQ: string, searchDone: string) {
    setLoading(true);
    try {
      const res = await fetchTasks(searchQ, searchDone);
      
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


  //ログイン認証

  useEffect(() => {

   async function checkLogin() {
    try {
      const res = await getMe();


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
  await logout();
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
    const res = await toggleTaskDone(id);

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

  if (!window.confirm("このタスクを削除しますか?")) {
    return;
  }

  try{
    const res = await deleteTask(id);
    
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

    return <AuthPage onLogin={handleLogin} />;


}

if (selectedTask !== null) {
  return (
    <TaskDetail
    task={selectedTask}
    onSaved={(updated) => {
      setSelectedTask(updated)
      loadTasks("","")
    }}
    onBack={() => {setSelectedTask(null)
    loadTasks("","")
  }}
    />
  );
}


  return (
    <div>
      <h1>タスク管理</h1>

      <p className="user-bar">
        {user.name} さんでログイン中
        <button onClick={handleLogout}>ログアウト</button>
      </p>
      {error !== "" && <p style={{ color: "red" }}>{error}</p>}
      

     <TaskSearchForm onSearch= {loadTasks} />

    


    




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
       <TaskForm onAdd={handleAdd}/>


        </div>
        
  
    
  );
}