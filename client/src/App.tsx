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
 const [title, setTitle] = useState("")
  const [dueDate,setDueDate] = useState("")
  const [detail, setDetail] = useState("")
  const [error, setError] = useState("")

  function handleAdd() {
    if (title.trim() === "") {
       setError ("タイトルを入力してください");
       return;
    };
    

       setTasks(tasks.concat({id: Date.now(), title: title.trim(),
         detail: detail.trim() === "" ? null : detail.trim(), 
        dueDate: dueDate === "" ? null : dueDate, done: false })
       );

       setError("");
       setTitle("");
       setDetail("");
       setDueDate("");
      
  };

 function handleDone(id: number) {
  setTasks (
    tasks.map((task) => {
      if (task.id === id) {
        return {
          id: task.id,
          title: task.title,
          detail: task.detail,
          dueDate: task.dueDate,
          done: !task.done,
        };
      }
      return task;
    })
  );

 }

 function handleDelete(id: number) {
  setTasks(tasks.filter((task) => task.id !== id));
 }



  return (
      <div>
        <h1>タスク一覧</h1>
        <div>タイトル：
          <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          ></input>

        </div>
         <div>詳細：
          <input
          type="text"
          value={detail}
          onChange= {(e) => setDetail(e.target.value)}
          />
          </div>

          <div>期限の入力欄：
            <input
            type="date"
            value={dueDate}
            onChange= {(e) => setDueDate(e.target.value)}
            /> 
            </div>

            <button onClick={handleAdd} >追加</button>
            {error !== "" && <p>{error}</p>}

        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <input
              type="checkbox"
              checked={task.done}
              onChange= {() => handleDone(task.id)}
              />
              <span
              style={{textDecoration: task.done ? "line-through" : "none"}}>


              {task.title}</span>
              <span>({task.done ? "完了" : "未完了"})</span>
              {task.dueDate !== null && <span>期限:{task.dueDate}</span>}
              <button onClick={() => handleDelete(task.id)}>削除</button>
            </li>
          ))}
        </ul>
        </div>
  
    
  );
}