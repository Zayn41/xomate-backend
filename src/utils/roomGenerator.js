import { customAlphabet } from "nanoid";

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const nanoid = customAlphabet(alphabet, 6);

export const generateRoomId = (activeRooms) => {
    for(let i = 0; i < 5; i++) {
        const roomId = nanoid();
        if(!activeRooms.has(roomId)) {
            return roomId;
        }
    }

    throw new Error("Failed to generate unique Room ID");
};