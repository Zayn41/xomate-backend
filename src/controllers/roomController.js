import { generateRoomId } from "../utils/roomGenerator.js";
import { createRoomInStore, getRoomById, deleteRoomById, activeRooms } from "../store.js";

const ROOM_EXPIRY_MS = 5 * 60 * 1000;

export const createRoom = (req, res) => {
    try {
        const roomId = generateRoomId(activeRooms);

        const roomData = {
            id: roomId,
            players: [],
            status: "waiting",
            board: Array(9).fill(null),
            turn: "X",
            missingTurns: { "X": 0, "O": 0 },
            turnDuration: 15000,
            turnStartedAt: null,
            turnTimer: null,
            createdAt: Date.now()
        };

        createRoomInStore(roomData);

        setTimeout(() => {
            const room = getRoomById(roomId);
            if(room && room.players.length === 0) {
                deleteRoomById(roomId);
                console.log(`[ROOM EXPIRED] ${roomId}`);
            }
        }, ROOM_EXPIRY_MS);

        return res.status(201).json({
            success: true,
            roomId
        });
    } catch(error) {
        console.error("CREATE ROOM ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const validateRoom = (req, res) => {
    try {
        const { roomId } = req.params;
        const room = getRoomById(roomId);

        if(!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        if(room.players.length >= 2) {
            return res.status(400).json({
                success: false,
                message: "This room is already full"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Room is available",
            roomId
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
