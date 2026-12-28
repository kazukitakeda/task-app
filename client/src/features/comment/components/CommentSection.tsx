import { useEffect, useState } from "react"
import { type Comment, fetchComments,createComment,deleteComment,} from "../commentApi";

type Props = {
    taskId: number;

};

export function CommentSection({ taskId }: Props) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [body, setBody] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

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

        if (trimmed.length > 500) {
            setError("コメントは500字以内で入力してください");
            return;
        }

        setError("");
        setLoading(true)
        const res = await createComment(taskId, trimmed);
        const data = await res.json();
        setLoading(false);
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
            <h3>コメント({comments.length}件)</h3>

            {comments.length === 0 ? (
            <p>まだコメントはありません</p>    
        ): (
            <ul>
                {comments.map((comments) => (
                    <li key={comments.id}>
                        <span style={{ whiteSpace:"pre-wrap"}}>{comments.body}</span>
                        <button onClick={() => handleDelete(comments.id)}>削除</button>
                    </li>
                ))}
            </ul>
        )
            }

            {error !== "" && <p style={{ color: "red"}}>{error}</p>}
            <textarea
            placeholder="コメントを入力"
            value={body}
            onChange={(e) => setBody(e.target.value)}/>

            <button onClick={handleAdd} disabled={loading}>
                {loading ? "送信中..." : "コメントする"}
            </button>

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