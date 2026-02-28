import { getRoomById } from "../../store.js";
import { broadcastToRoom } from "./broadcast.js";
import { startTurnTimer } from "../../utils/gameTimer.js";

export const handleRematch = (socket, data) => {
    try {
        const { roomId } = data.payload || {};
        const clientId = socket.clientId;

        // Validate room Id 
        if(!roomId) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room ID not provided"
            }));
        }

        // find room by Id
        const room = getRoomById(roomId);

        // Check if room exists
        if(!room) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room not found"
            }));
        }

        // Check if room is finished
        if(room.status !== "finished") {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Game is not finished yet!"
            }));
        }

        if(room.players.length < 2) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Opponent not connected"
            }));
        }

        // find plaayer who requested for rematch
        const player = room.players.find(p => p.clientId === clientId);

        // Check if player exist or not
        if(!player) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Player not found"
            }));
        }

        if(!room.rematchRequests) {
            room.rematchRequests = new Set();
        }

        if(room.rematchRequests.has(player.symbol)) {
            console.log("Already voted for rematch");
            return;
        }

        // Add player who requested for rematch
        room.rematchRequests.add(player.symbol);

        // Broadcast to other player except who requested one
        broadcastToRoom(roomId, {
            type: "REMATCH_REQUESTED",
            from: player.symbol,
            votesCount: room.rematchRequests.size
        });

        // Check if both players accepted
        if(room.rematchRequests.size === 2) {
            room.rematchRequests = new Set();

            room.board = Array(9).fill(null);
            room.status = "playing";
            room.winner = null;
            room.winningLine = null;
            room.result = null;

            room.turnDuration = 15000;
            room.turnStartedAt = null;
            room.turnTimer = null;
            room.missingTurns = { "X": 0, "O": 0 };

            room.turn = room.turn === "X" ? "O" : "X";

            broadcastToRoom(roomId, {
                type: "REMATCH_START",
                players: room.players.map(p => ({
                    symbol: p.symbol,
                    name: p.name
                })),

                gameState: {
                    board: room.board,
                    currentPlayer: room.turn
                },
                gameStatus: room.status
            });
            
            startTurnTimer(roomId);
        }
    } catch(error) {
        console.error(`[REMATCH ERROR] roomId: ${data.payload?.roomId}, clientId: ${socket.clientId}`, error);
        return socket.send(JSON.stringify({
            type: "ERROR",
            message: "Failed to rematch"
        }));
    }
};