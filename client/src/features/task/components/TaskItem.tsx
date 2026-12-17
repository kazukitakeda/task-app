import type { Task } from "../taskType"

export function TaskItem({
    task,
    handleDone,
    handleDelete,

}:{
    task: Task;
    handleDone: (id: number) => void;
    handleDelete: (id: number) => void;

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


              {task.title}</span>
              
              <span>({task.done ? "完了" : "未完了"})</span>
              {task.dueDate !== null && <span>期限:{task.dueDate}</span>}
              <button onClick={() => handleDelete(task.id)}>削除</button>
            </li>
    )
}