import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { PrismaClient } from "@prisma/client"
import { defaultMaxListeners } from "node:events";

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

app.get("/api/tasks", async (req, res) => {



const q = String(req.query.q || "").trim();
const done = String(req.query.done || "").trim();

try {
    let tasks = await prisma.task.findMany({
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

app.get("/api/tasks/:id", async (req, res) =>{
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "IDは数字で指定してください"});
    }

    const task = await prisma.task.findFirst({ where: { id: id}});

    if (!task) {
        return res.status(404).json({ error: "タスクが見つかりません"});

    }

    return res.json({ task: task });
});

app.put("/api/tasks/:id", async (req, res) => {
    const id = Number(req.params.id);

    if(!Number.isInteger(id)) {
        return res.status(400).json({ error: "IDは数字で指定してください"});
    }

    const found = await prisma.task.findFirst({ where: { id: id }});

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
});   

    app.patch("/api/tasks/:id/done", async (req, res) => {
        const id = Number(req.params.id);

        if(!Number.isInteger(id)) {
            return res.status(400).json({ error: "IDは数字で指定してください" });
        }

        const found = await prisma.task.findFirst({ where: { id: id }});

        if (!found) {
            return res.status(404).json({ error: "タスクが見つかりません"});
        }

        const task = await prisma.task.update({
            where: { id: id },
            data: { done: !found.done },
        });
        return res.json({ task: task });

    });

    app.delete("/api/tasks/:id", async (req, res) => {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({ error: "IDは数字で指定してください"});

        }
        const found = await prisma.task.findFirst({ where: { id: id }});
        if (!found) {
            return res.status(404).json({ error: "タスクが見つかりません"});
        }

        await prisma.task.delete({ where: { id: id }});
        return res.status(204).end();

    });



app.listen(3000, () => {
    console.log('Server起動 http://localhost:3000');

});

