import { useState } from "react";
import { validateTaskTitle } from "../taskValidation";

export function TaskForm({
    onAdd,
}:{
    onAdd: (title: string, detail: string | null, dueDate: string | null) => void;

}){
    const [title, setTitle] = useState("");
    const [detail, setDetail] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [error, setError] = useState("");

    function handleAdd() {
        const errorMessage = validateTaskTitle(title);
        if (errorMessage !== "") {
            setError(errorMessage);
            return;
        }
    
        setError("");
        onAdd(
            title,
            detail.trim() === "" ? null : detail,
            dueDate === "" ? null : dueDate
        );
        setTitle("");
        setDetail("");
        setDueDate("");
    
    }

     return (
      <div>
        
        <div>

            

          <input
          type="text"
          placeholder="タイトル入力（必須）"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          ></input>

        </div>
         <div>
          <input
          type="text"
          placeholder="詳細入力（任意）"
          value={detail}
          onChange= {(e) => setDetail(e.target.value)}
          />
          </div>

          <div>
            <input
            type="text"
            placeholder="期限(任意・日付)"
            value={dueDate}
            onChange= {(e) => setDueDate(e.target.value)}
            /> 
            </div>

            <button onClick={handleAdd} >追加</button>
           {error !=="" && <p style={{ color: "red" }}>{error}</p>}


        </div>
  
    
  );

    



}