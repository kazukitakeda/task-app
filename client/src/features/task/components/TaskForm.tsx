import { useState } from "react";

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
        if (title.trim() === "") {
            setError("タイトルを入力してください");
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

        </div>
  
    
  );

    



}