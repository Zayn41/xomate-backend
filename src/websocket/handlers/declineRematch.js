import { getRoomById } from "../../store.js";
import { broadcastToRoom } from "./broadcast.js";

export const handleDeclineRematch = (socket, data) => {
    try {
        const { roomId } = data.payload || {};
        const clientId = socket.clientId;

        // validate room ID
        if(!roomId) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room Id not provided"
            }));
        }

        // Find room by Id
        const room = getRoomById(roomId);

        // Check if room exists
        if(!room) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room not found"
            }));
        }

        // Find player by client ID
        const player = room.players.find(p => p.clientId === clientId);

        // Check if player exists
        if(!player) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Player not found"
            }));
        }

        // Clear room if exists
        if(room.rematchRequests) {
            room.rematchRequests.clear();
        }

        // Broadcast message to opponent
        broadcastToRoom(roomId, {
            type: "REMATCH_REJECTED",
            player: player.symbol,
            reason: "opponent_rejected",
            message: "Opponent declined the rematch. Returning to lobby..."
        }, clientId);

        socket.send(JSON.stringify({
            type: "DECLINE_SUCCESS",
            message: "You decline the rematch"
        }));
    } catch(error) {
        console.error(`[REMATCH_DECLIEND ERROR] roomId: ${data.payload?.roomId}, clientId: ${socket.clientId}`, error);
        return socket.send(JSON.stringify({
            type: "ERROR",
            message: "Failed to declien rematch"
        }));
    }
};