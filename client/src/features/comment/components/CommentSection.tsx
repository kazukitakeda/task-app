import { useEffect, useState } from "react"
import { type Comment, fetchComments,createComment,deleteComment,} from "../commentApi";

type Props = {
    taskId: number;

};

export function CommentSection({ taskId }: Props) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [body, setBody] = useState("");
    const [error, setError] = useState("");

    async function loadComments() {
        const res = await fetchComments(taskId);
        if (!res.ok) {
            return;
        }
        const data = await res.json();
        setComments(data.comments);
    }

    useEffect(() => {
        loadComments();
    }, [taskId]);

    async function handleAdd() {
        const trimmed = body.trim();
        if (trimmed === "") {
            setError("コメントを入力してください");
            return;
        }

        setError("");
        const res = await createComment(taskId, trimmed);
        const data = await res.json();
        if (!res.ok) {
             setError(data.error || "コメントの追加に失敗しました")
             return;
        }

        setBody("");
        loadComments();
    
    }

    async function handleDelete(id: number) {
        if(!window.confirm("このコメントを削除しますか?")) {
            return;
        }
        const res = await deleteComment(id);
        if (res.ok) {
            loadComments();
        }
    }

    return (
        <div>
            <h3>コメント</h3>
            {error !== "" && <p>{error}</p>}
            <textarea
            placeholder="コメントを入力"
            value={body}
            onChange={(e) => setBody(e.target.value)}/>

            <button onClick={handleAdd}>コメントを追加</button>

            {comments.length === 0 ? (
                <p>コメントはまだありません</p>
            ):(
                <ul>
                    {comments.map((comment) => (
                        <li key={comment.id}>
                            <span style={{ whiteSpace: "pre-wrap"}}>{comment.body}</span>
                            <button onClick={() => handleDelete(comment.id)}>削除</button>
                        </li>
                    ))}
                </ul>
            )}

            </div>
    );



}