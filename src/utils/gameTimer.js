import { getRoomById } from "../store.js";
import { broadcastToRoom } from "../websocket/handlers/broadcast.js";
import { getOpponentSymbol } from "../shared/gameLogic.js";

export const startTurnTimer = (roomId) => {
    const room = getRoomById(roomId);
    if(!room || room.status !== "playing") {
        return;
    }

    if(room.turnTimer) {
        clearTimeout(room.turnTimer);
    }

    room.turnStartedAt = Date.now();

    broadcastToRoom(roomId, {
        type: "TURN_START",
        currentPlayer: room.turn,
        turnStartedAt: room.turnStartedAt,
        turnDuration: room.turnDuration
    });

    room.turnTimer = setTimeout(() => {
        const player = room.players.find(p => p.symbol === room.turn);
        if(!player) {
            return;
        }

        room.missingTurns[player.symbol]++;

        if(room.missingTurns[player.symbol] >= 3) {
            console.log(room.missingTurns)
            room.status = "finished";

            broadcastToRoom(roomId, {
                type: "GAME_OVER",
                board: room.board,
                winner: getOpponentSymbol(player.symbol),
                gameStatus: room.status,
                reason: "timeout_forfeit"
            });
            return;
        }

        const previousPlayer = room.turn;
        room.turn = room.turn === "X" ? "O" : "X";

        broadcastToRoom(roomId, {
            type: "TURN_SKIPPED",
            previousPlayer,
            currentPlayer: room.turn,
            reason: "timeout"
        });

        startTurnTimer(roomId);
    }, room.turnDuration);
};
