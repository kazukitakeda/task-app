import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { PrismaClient } from "@prisma/client"

const app = express();
const prisma = new PrismaClient();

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

app.get("api/tasks", async (req, res) => {
try { 
    const tasks = await prisma.task.findMany({
        orderBy: [{ done: "asc" }, { createdAt: "desc" }],

    });
    return res.json({ tasks: tasks });
} catch (error) {
    return res.status(500).json({ error: "タスクの取得に失敗しました" });
}

});

app.post("/api/tasks", async (req, res) =>{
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
    const task = await prisma.task.create({
        data:{
            title: title,
            detail: detail,
            dueDate: dueDate,
            userId: 1,
        },
    });
    return res.status(201).json({ task: task });
});



app.listen(3000, () => {
    console.log('Server起動 http://localhost:3000');

});

