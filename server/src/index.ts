import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { PrismaClient } from "@prisma/client"
import  bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import type { NextFunction, Request, Response } from "express"

const app = express();
const prisma = new PrismaClient();

type AuthedRequest = Request & { userId?: number};
const TOKEN_NAME = "task_app_token";
const SECRET = process.env.JWT_SECRET || "dev-secret-me"


//合言葉を読みユーザーidを返しておかしければ０返し

function readUserIdFromToken(token: string): number {
    try {
        const payload = jwt.verify(token, SECRET) as { userId?: number };
        return Number(payload.userId) || 0;
    } catch {
        return 0;
    }
}

//ログイン中か確認するミドルウェア

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
    const token = String(req.cookies?.[TOKEN_NAME] || "");
    const userId = readUserIdFromToken(token);

    if (userId === 0) {
        return res.status(401).json({ error: "ログインが必要です" });
    }
    req.userId = userId;
    next();
}

//画面からの通信とcookieの受け渡しを許可
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);

app.use(express.json());
app.use(cookieParser());

app.get("/api/health",(req, res) => {
    res.json({ ok: true });
});

//ユーザー登録

app.post("/api/auth/register", async (req, res) => {

    const name =String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim();
    const password = String(req.body.password || "").trim();

    if (!name || name.trim() === "" || !email || email.trim() === "" || !password) {
        return res.status(400).json({ error: "名前・メールアドレス・パスワードは必須です"});
    }
    if (password.length<8) {
        return res.status(400).json({ error: "パスワードは8文字以上で入力してください"});
    }
    if (Buffer.byteLength(password, "utf8") >72) {
        return res.status(400).json({ error: " パスワードは半角72文字、日本語は24字以内で入力してください"});
    }
    if (name.trim().length > 50) {
        return res.status(400).json({ error: "名前は50字以内で入力してください"});
    }
    if (email.trim().length>100) {
        return res.status(400).json({ error: "メールアドレスは100字以内で入力してください"});
    }
    

    const exists = await prisma.user.findUnique({ where: {email: email.trim() }});
    if (exists) {
        return res.status(409).json({ error: "このメールアドレスは登録済です。"})
    }

    const hashed = await bcrypt.hash(password, 10);

    //パスワードはハッシュ化して返さない
    const user = await prisma.user.create({
        data: { name: name.trim(), email: email.trim(), password: hashed },
        select: { id: true, name: true, email: true},
    });

    //ユーザーidを入れたJWTを7日間作る
    const token = jwt.sign({ userId: user.id }, SECRET, { expiresIn: "7d"});
    res.cookie(TOKEN_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path:"/",

    });




return res.status(201).json({ user });

    
});

//ログイン

app.post("/api/auth/login", async (req, res) => {
    const email = String(req.body.email || "").trim();
    const password = String(req.body.password || "");

    if (email === "" || password === "") {
        return res.status(400).json({ error: "メールアドレスとパスワードを入力してください"});
    }
    const user = await prisma.user.findUnique({ where: {email: email } });
    if (!user) {
        return res.status(401).json({ error: "メールアドレスまたはパスワードが違います"});
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
        return res.status(401).json({ error: "メールアドレスまたはパスワードが違います"});
    }
    const token = jwt.sign({ userId: user.id },  SECRET, { expiresIn: "7d"});
    res.cookie(TOKEN_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    });
    return res.json({
        user: { id: user.id, name: user.name, email: user.email },
    });


});

//ログアウト　cookie削除
app.post("/api/auth/logout", (req, res) => {
    res.clearCookie(TOKEN_NAME, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
    });
    return res.json({ ok: true });
});

//今ログイン中のユーザーの情報を返す

app.get("/api/auth/me", requireAuth, async (req: AuthedRequest, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true },
    });
    if (!user) {
        return res.status(401).json({ error: "ユーザーが見つかりません" });
    }
    return res.json({ user });
});


//ログイン中の人のタスク一覧取得。検索文字と完了状態で絞り込む

app.get("/api/tasks", requireAuth, async (req: AuthedRequest, res) => {

const q = String(req.query.q || "").trim();
const done = String(req.query.done || "").trim();

try {
    let tasks = await prisma.task.findMany({
        where: { userId: req.userId },
        orderBy: [{ done: "asc" }, { createdAt: "desc" }],
    });

if (q !== "") {
    tasks = tasks.filter((task) => task.title.includes(q) || (task.detail || "").includes(q));
}
if(done === "true") {
    tasks = tasks.filter((task) => task.done === true);

}else if (done === "false") {
    tasks = tasks.filter((task) => task.done === false);
}
return res.json({ tasks: tasks });

} catch (error) {
    return res.status(500).json({ error: "タスクの取得に失敗しました"});
}

});


//タスクの新規登録
app.post("/api/tasks", requireAuth, async (req: AuthedRequest, res) =>{
    const title = String(req.body.title || "").trim();
    if (title === ""){
        return res.status(400).json({ error: "タイトルを入力して下さい"});
    }
    if (title.length > 100) {
        return res.status(400).json({ error: "タイトルは100字以内で入力してください"});
    }

    const detail = req.body.detail ? String(req.body.detail) : null;
    if (detail !== null && detail.length > 1000) {
        return res.status(400).json({ error: "詳細は1000字以内で入力して下さい"});
    }
    const dueDate = req.body.dueDate ? new Date(String(req.body.dueDate)) : null;

    try {

    const task = await prisma.task.create({
        data:{
            title: title,
            detail: detail,
            dueDate: dueDate,
            userId: req.userId!,
        },
    });
    return res.status(201).json({ task: task });
}catch {
    return res.status(400).json ({error: "期限は日付の形式で入力して下さい（例：2026-12-22）"})
}
});


//指定したidのタスクを一件取得（自分のタスクのみ）
app.get("/api/tasks/:id", requireAuth, async (req: AuthedRequest, res) =>{
    const id = Number(req.params.id);
    

    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "IDは数字で指定してください"});
    }

    const task = await prisma.task.findFirst({ where: { id: id, userId: req.userId}});

    if (!task) {
        return res.status(404).json({ error: "タスクが見つかりません"});

    }

    return res.json({ task: task });
});


//指定したidのタスクを編集、更新する
app.put("/api/tasks/:id", requireAuth, async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);

    if(!Number.isInteger(id)) {
        return res.status(400).json({ error: "IDは数字で指定してください"});
    }

    const found = await prisma.task.findFirst({ where: { id: id, userId: req.userId }});

    if (!found) {
        return res.status(404).json({ error: "タスクが見つかりません"});

    }

    const title = String(req.body.title || "").trim();
    if (title === ""){
        return res.status(400).json({ error: "タイトルを入力してください"});
    }
    if (title.length > 100) {
        return res.status(400).json({ error: "タイトルは100字以内で記入してください"});
    }

    const detail = req.body.detail ? String(req.body.detail) : null;
    if (detail !== null && detail.length > 1000) {
        return res.status(400).json({ error: "詳細は1000字以内にしてください"});
    }

    const dueDate = req.body.dueDate ? new Date(String(req.body.dueDate)) : null;
    const task = await prisma.task.update({
        where: { id: id },
        data: {
            title: title,
            detail: detail,
            dueDate: dueDate
        },
    });
    return res.json({task: task})
});   


//指定したidのタスクの完了状態を切り替え
    app.patch("/api/tasks/:id/done", requireAuth, async (req:AuthedRequest, res) => {
        const id = Number(req.params.id);

        if(!Number.isInteger(id)) {
            return res.status(400).json({ error: "IDは数字で指定してください" });
        }

        const found = await prisma.task.findFirst({ where: { id: id, userId: req.userId }});

        if (!found) {
            return res.status(404).json({ error: "タスクが見つかりません"});
        }

        const task = await prisma.task.update({
            where: { id: id },
            data: { done: !found.done },
        });
        return res.json({ task: task });

    });


    //タスクの削除
    app.delete("/api/tasks/:id", requireAuth, async (req: AuthedRequest, res) => {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({ error: "IDは数字で指定してください"});

        }
        const found = await prisma.task.findFirst({ where: { id: id, userId: req.userId }});
        if (!found) {
            return res.status(404).json({ error: "タスクが見つかりません"});
        }

        await prisma.task.delete({ where: { id: id }});
        return res.status(204).end();

    });


    //コメント

    app.get("/api/tasks/:taskId/comments", requireAuth, async (req: AuthedRequest, res) => {
        const taskId = Number(req.params.taskId);
        if (!Number.isInteger(taskId)) {
            return res.status(400).json({ error: "IDは数字で指定してださい"});

        }

        const task = await prisma.task.findFirst({
            where: { id: taskId, userId: req.userId },

        });
        if (!task) {
            return res.status(404).json({ error: "タスクが見つかりません" });
        }
        const comments = await prisma.comment.findMany({
            where: { taskId: taskId },
            orderBy: [{createdAt: "desc" }],
        });
        return res.json({ comments: comments });
    });

    app.post("/api/tasks/:taskId/comments", requireAuth, async (req: AuthedRequest, res) => {
        const taskId = Number(req.params.taskId);
        if(!Number.isInteger(taskId)) {
            return res.status(400).json({ error: "IDは数字で指定してください"});
        }
        const body = String(req.body.body || "" ).trim();
        if (body === "") {
            return res.status(400).json({ error: "コメントを入力してください"});
        }
        if (body.length > 500) {
            return res.status(400).json({ error: "コメントは500字以内で入力してください"});
        }
        const task = await prisma.task.findFirst({
            where: { id: taskId, userId: req.userId },
        });
        if (!task) {
            return res.status(404).json({ error: "タスクが見つかりません"});
        }
        const comment = await prisma.comment.create({
            data: { body: body, taskId: taskId },
        });
        return res.status(201).json({ comment: comment });
    });

    app.delete("/api/comments/:id", requireAuth, async (req: AuthedRequest, res) => {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ error: "IDは数字で指定してください"});
        }
        const found = await prisma.comment.findFirst({
            where: { id: id, task: { userId: req.userId} },
        });
        if (!found) {
            return res.status(404).json({ error: "コメントが見つかりません"});
        }
        await prisma.comment.delete({ where: { id: id} });
        return res.status(204).end();
    })



app.listen(3000, () => {
    console.log('Server起動 http://localhost:3000');

});

