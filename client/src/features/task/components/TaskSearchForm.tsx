import { useState } from "react"

export function TaskSearchForm({
    onSearch,
}:{
    onSearch: (q: string, done: string) => void;
}){
    const [q, setQ] = useState("");
    const [done, setDone] = useState("");

    function handleSearch() {
        onSearch(q, done);
    }
    function handleClear(){
        setQ("");
        setDone("");
        onSearch("","");
    }

    return (
         <div className= "search">
        
        <input
        type="text"
        placeholder="キーワードで探す"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        />
        

        <select value={done} onChange={(e) => setDone(e.target.value)}>
        <option value="">表示するタスク▼</option>
        <option value="false">未完了</option>
        <option value="true">完了</option>
      </select>
      <button onClick={handleSearch}>さがす</button>
      <button onClick={handleClear}>条件をクリア</button>
      </div>





    )

}