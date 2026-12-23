import type { Task } from "../taskTypes";
import { TaskItem } from "./TaskItem";

export function TaskList({
    tasks,
    handleDone,
    handleDelete,
    onSelect,
}:{
    tasks: Task[];
    handleDone: (id: number) => void;
    handleDelete: (id: number) => void;
    onSelect: (task: Task) => void;
}){
    return(

        <ul>
            {tasks.map((task) => (
           <TaskItem
           key={task.id}
           task={task}
           handleDone={handleDone}
           handleDelete={handleDelete}
           onSelect={onSelect}
           />
           ))};
        </ul>

    );
}