export const activeRooms = new Map();
activeRooms.rematchRequests = new Set();

export const createRoomInStore = (room) => {
    activeRooms.set(room.id, room);
};

export const getRoomById = (roomId) => {
    return activeRooms.get(roomId);
};

export const deleteRoomById = (roomId) => {
    return activeRooms.delete(roomId);
};

export const findRoomByClientId = (clientId) => {
    for(const room of activeRooms.values()) {
        if(room.players.some(p => p.clientId === clientId)) {
            return room;
        }
    }

    return null;
};


