import { getRoomById, deleteRoomById } from "../../store.js";
import { graceTimers, clearGraceTimer } from "../grace.js";
import { broadcastToRoom } from "./broadcast.js";
import { getOpponentSymbol } from "../../shared/gameLogic.js";

export const handleLeaveRoom = (socket, data) => {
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

        const room = getRoomById(roomId);

        // Check if room exists
        if(!room) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room not found"
            }));
        }

        const player = room.players.find(p => p.clientId === clientId);

        // Check if player exists
        if(!player) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Player not found in room"
            }));
        }

        // Stop Grace timer if exists
        if(graceTimers.has(clientId)) {
            clearGraceTimer(clientId)
        }

        // Remove player first
        room.players = room.players.filter(p => p.clientId !== clientId);
        console.log(`Player removed of this client ID: ${clientId}`);

        // If game is active then announce win to player who doesn't leave
        if(room.status === "playing" || room.status === "paused") {
            if(room.status !== "finished") {
                room.status = "finished";
            }
             
            broadcastToRoom(roomId, {
                type: "GAME_OVER",
                board: room.board,
                reason: "opponent_left",
                gameStatus: room.status,
                winner: getOpponentSymbol(player.symbol)
            }, clientId);
        } else {
            // else player is in lobby and left the room just announce
            broadcastToRoom(roomId, {
                type: "PLAYER_LEFT_LOBBY",
                clientId: clientId,
                players: room.players
            }, clientId);
        }

        // Acknowledge leaver
        socket.send(JSON.stringify({
            type: "LEFT_ROOM",
            roomId
        }));

        if(room.players.length === 0) {
            deleteRoomById(roomId);
        }
    } catch(error) {
        console.error(`[LEAVE_ROOM ERROR] roomId: ${data.payload?.roomId}, clientId: ${socket.clientId}`, error);
        return socket.send(JSON.stringify({
            type: "ERROR",
            message: "Failed to leave room"
        }));
    }
};