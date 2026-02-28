import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import roomRouter from "./routes/route.js";
import morgan from "morgan";
import { createServer } from "http";
import { createWebSocketServer } from "./websocket/index.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 8000;

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL
}));
app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

app.use("/api/rooms", roomRouter);

app.get("/", (req, res) => {
    res.send("Hello world");
});

createWebSocketServer(httpServer);

httpServer.listen(PORT, (req, res) => {
    console.log(`Server running at http://localhost:${PORT}`);
});