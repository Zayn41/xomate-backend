import { getMessageById, hasMessageId } from "../../constant/chat.js";
import { getRoomById } from "../../store.js";
import { broadcastToRoom } from "./broadcast.js";

const CHAT_COOLDOWN = 1500;

export const handleQuickChat = (socket, data) => {
    try {
        const { roomId, messageId } = data.payload || {};
        const clientId = socket.clientId;

        // Vlidate room ID and message ID
        if(!roomId || !messageId) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room ID or message ID not provided"
            }));
        }

        const hasMessage = hasMessageId(messageId);
        if(!hasMessage) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Invalid quick chat ID"
            }));
        }

        // Find room by ID
        const room = getRoomById(roomId);

        // Check if room exists
        if(!room) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room not found"
            }));
        }

        // Find player who send the message by client ID
        const player = room.players.find(p => p.clientId === clientId);

        // Check if player exists
        if(!player) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Player not found"
            }));
        }

        if(!player.lastChat) {
            player.lastChat = 0;
        }

        const now = Date.now();
        if(now - player.lastChat < CHAT_COOLDOWN) {
            console.log(`Too many messsage requests send from player ${player.symbol} this current window`);
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Too many message requests"
            }));
        }

        const message = getMessageById(messageId);
        if(!message) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Invalid messsage"
            }));
        }

        player.lastChat = now;

        broadcastToRoom(roomId, {
            type: "QUICK_CHAT",
            payload: {
                id: messageId,
                emoji: message.emoji,
                text: message.text,
                sender: player.symbol,
                senderId: clientId,
                timestamp: now
            }
        });
    } catch(error) {
        console.error(`[QUICK_CHAT ERROR] roomId: ${data.payload?.roomId}, clientId: ${socket.clientId}`, error);

        socket.send(JSON.stringify({
            type: "ERROR",
            message: "Failed to send message"
        }));
    }
};