import type { Task } from "../taskType";
import { TaskItem } from "./TaskItem";

export function TaskList({
    tasks,
    handleDone,
    handleDelete,
}:{
    tasks: Task[];
    handleDone: (id: number) => void;
    handleDelete: (id: number) => void;
}){
    return(

        <ul>
            {tasks.map((task) => (
           <TaskItem
           key={task.id}
           task={task}
           handleDone={handleDone}
           handleDelete={handleDelete}/>
           ))};
        </ul>

    );
}