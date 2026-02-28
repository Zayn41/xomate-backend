import { WebSocketServer } from "ws";
import { handleConnection } from "./handlers/connection.js";
import { setUpheartBeat } from "./handlers/connection.js";

export const createWebSocketServer = (server) => {
    const wss = new WebSocketServer({ server });

    wss.on("connection", (socket) => {
        socket.isAlive = true;

        socket.on("pong", () => {
            // console.log("🏓 Pong from", socket.clientId);
            socket.isAlive = true;
        });

        console.log("New WebSocket connection established");
        handleConnection(socket);
    });

    setUpheartBeat(wss);
};