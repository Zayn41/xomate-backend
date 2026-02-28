import { handleJoinRoom } from "./joinRoom.js";
import { handleMove } from "./makeMove.js";
import { startGraceTimer } from "../grace.js";
import { broadcastToRoom } from "./broadcast.js";
import { findRoomByClientId } from "../../store.js";
import { getOpponentSymbol } from "../../shared/gameLogic.js";
import { handleLeaveRoom } from "./leaveRoom.js";
import { handleRematch } from "./rematch.js";
import { handleDeclineRematch } from "./declineRematch.js";
import { handleQuickChat } from "./quickChat.js";

export const handleConnection = (socket) => {
    // Starting message listener
    socket.on("message", (rawData) => {
        try {
            const data = JSON.parse(rawData);
            console.log("Received data:", data);

            switch(data.type) {
                case "JOIN_ROOM":
                    handleJoinRoom(socket, data);
                    break;
                case "MAKE_MOVE":
                    handleMove(socket, data);
                    break;
                case "LEAVE_ROOM":
                    handleLeaveRoom(socket, data);
                    break;
                case "REMATCH_REQUEST":
                    handleRematch(socket, data);
                    break;
                case "DECLINE_REMATCH":
                    handleDeclineRematch(socket, data);
                    break;
                case "QUICK_CHAT":
                    handleQuickChat(socket, data);
                    break;
                default:
                    console.log("Unknown message type:", data.type);
            }
        } catch(error) {
            console.error("Invalid json data");
        }
    });

    socket.on("close", () => {
        console.log("Disconnected");

        const clientId = socket.clientId;
        if(!clientId) {
            console.log("Client ID not found");
            return;
        }

        const room = findRoomByClientId(clientId);
        if(!room) {
            console.log("Room not found");
            return;
        }

        const roomId = room.id;
        if(!roomId) {
            console.log("Room not found");
            return;
        }

        const player = room.players.find(p => p.clientId === clientId);
        if(!player) {
            console.log("Player not found");
            return;
        }

        if(room.status === "finished") {
            const wasWaitingRequest = room.rematchRequests && room.rematchRequests.size > 0;

            room.players = room.players.filter(p => p.clientId !== clientId);

            room.rematchRequests?.clear();

            if(wasWaitingRequest) {
                broadcastToRoom(roomId, {
                    type: "OPPONENT_LEFT_REMATCH",
                    message: "Opponent left before responding to rematch"
                }, clientId);
            } else {
                broadcastToRoom(roomId, {
                    type: "OPPONENT_LEFT",
                    reason: "left_room",
                    message: "Opponent left the room"
                }, clientId);
            }
            return;
        }

        room.connectionState = "paused"

        startGraceTimer(clientId, () => {
            if(room.status === "finished") {
                return;
            }

            room.players = room.players.filter(p => p.clientId !== clientId);
            room.status = "finished";

            broadcastToRoom(room.id, {
                type: "GAME_OVER",
                board: room.board,
                reason: "disconnect",
                winner: getOpponentSymbol(player.symbol)
            });
        });

        broadcastToRoom(room.id, {
            type: "PLAYER_DISCONNECTED",
            clientId,
            reason: "network",
        });
    });
};

export const setUpheartBeat = (wss) => {
    setInterval(() => {
        wss.clients.forEach(ws => {
            if(!ws.isAlive) {
                // console.log("Terminating dead connection");
                // console.log("❌ No pong → terminating", ws.clientId);
                return ws.terminate();
            }
            
            // console.log("📡 Ping →", ws.clientId);
            ws.isAlive = false;
            ws.ping();
        });
    }, 30000);
};