import { getRoomById } from "../../store.js"

export const broadcastToRoom = (roomId, message, excludedClientId = null) => {
    const room = getRoomById(roomId);
    if(!room) {
        console.log("Room doesn't exist:", room);
        return;
    }

    room.players.forEach(p => {
        if(p?.socket.readyState === WebSocket.OPEN && p.clientId !== excludedClientId) {
            p.socket.send(JSON.stringify(message));
        }
    });
};