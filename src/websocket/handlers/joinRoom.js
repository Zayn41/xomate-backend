import { clients, createClientId, getClientId } from "../state.js";
import { getRoomById } from "../../store.js";
import { broadcastToRoom } from "./broadcast.js";
import { clearGraceTimer } from "../grace.js";
import { startTurnTimer } from "../../utils/gameTimer.js";

export const handleJoinRoom = (socket, data) => {
    try {
        const { roomId, playerName, clientId } = data.payload;

        clearGraceTimer(clientId);

        // handle reconnecting
        if(clients.has(clientId)) {
            const oldScoket = getClientId(clientId);
            if(oldScoket?.readyState === WebSocket.OPEN) {
                oldScoket.close();
            }
        }

        socket.clientId = clientId;
        createClientId(clientId, socket);

        const room = getRoomById(roomId);

        // Checking If room exists
        if(!room) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room not found"
            }));
        }

        // Check if player already exists (refresh case)
        let player = room.players.find(p => p.clientId === clientId);
        const isReconnect = !!player;

        if(isReconnect) {
            player.socket = socket; // reconnect (replace old socket)
            clearGraceTimer(clientId);

            const bothPlayersConnected = room.players.every(p => p.socket?.readyState === WebSocket.OPEN);

            if(bothPlayersConnected && room.connectionState === "paused") {
                room.connectionState = "active";
            }

            socket.send(JSON.stringify({
                type: "ROOM_STATE",
                roomId,
                playerSymbol: room.players.find(p => p.clientId === clientId).symbol,
                players: room.players.map(p => ({
                    symbol: p.symbol,
                    name: p.name
                })),
                gameState: {
                    board: room.board,
                    currentPlayer: room.turn
                },
                gameStatus: room.status,
                winner: room.winner || null,
                winningLine: room.winningLine || null,
                result: room.result,
                turn: {
                    turnStartedAt: room.turnStartedAt,
                    turnDuration: room.turnDuration
                }
            }));
            return;
        } else {
            // Checking if room capacity is full
            if(room.players.length >= 2) {
                return socket.send(JSON.stringify({
                    type: "ERROR",
                    message: "Room is full"
                }));
            }

            const symbol = room.players.length === 0 ? "X" : "O";

            room.players.push({
                clientId,
                socket,
                symbol,
                name: playerName || `Player ${symbol}`
            });
        }

        // room.status = room.players.length === 2 ? "ready" : "waiting";
        // if(room.players.length === 2 && room.status === "waiting") {
        //     room.status = "ready";
        // }

        socket.send(JSON.stringify({
            type: "ROOM_JOINED",
            roomId,
            playerSymbol: room.players.find(p => p.clientId === clientId).symbol,
            players: room.players.map(p => ({ 
                symbol: p.symbol, 
                name: p.name 
            })),
            gameStatus: room.status,
            intent: "join"
        }));

        const secondPlayer = room.players.length === 2;

        if(secondPlayer && room.status === "waiting") {
            room.status = "playing";

            // Broadcast a message to all players in a room
            broadcastToRoom(roomId, {
                type: "GAME_START",
                roomId,
                players: room.players.map(p => ({
                    symbol: p.symbol,
                    name: p.name
                })),
                gameState: {
                    board: room.board,
                    currentPlayer: room.turn
                },
                gameStatus: "playing",
                intent: "start"
            });
            
            startTurnTimer(roomId);
        }
    } catch(error) {
        console.error(`[JOIN_ROOM ERROR] roomId: ${data.payload?.roomId}, clientId: ${socket.clientId}`, error);
        return socket.send(JSON.stringify({
            type: "ERROR",
            message: "Failed to join room"
        }));
    }
};

