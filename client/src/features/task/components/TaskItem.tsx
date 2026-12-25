import type { Task } from "../taskTypes"

export function TaskItem({
    task,
    handleDone,
    handleDelete,
    onSelect,

}:{
    task: Task;
    handleDone: (id: number) => void;
    handleDelete: (id: number) => void;
    onSelect: (task: Task) => void;


}) {
    return (
        <li key={task.id}>
              <input
              type="checkbox"
              checked={task.done}
              onChange= {() => handleDone(task.id)}
              />
              <span
              style={{textDecoration: task.done ? "line-through" : "none"}}>

            <button
            onClick={() => onSelect(task)}
            style={{
                background: "none",
                border: "none",
                color: "blue",
                textDecoration: task.done ? "line-through" : "underline",
                cursor: "pointer",
            }}
            >

              {task.title}</button></span>
              
              <span>({task.done ? "完了" : "未完了"})</span>
              {task.dueDate !== null && <span>期限:{task.dueDate.slice(0,10)}</span>}
              <button onClick={() => handleDelete(task.id)}>削除</button>


            </li>
    )
}