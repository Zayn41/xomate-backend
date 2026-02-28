import { checkWinner, isBoardFull, applyMove } from "../../shared/gameLogic.js";
import { getRoomById } from "../../store.js";
import { broadcastToRoom } from "./broadcast.js";
import { startTurnTimer } from "../../utils/gameTimer.js";

export const handleMove = (socket, data) => {
    try {
        const { roomId, index } = data.payload;
        const room = getRoomById(roomId);

        // Checking if room exists
        if(!room) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Room not found"
            }));
        }

        // Checking player exists
        const player = room.players.find(p => p.clientId === socket.clientId);
        if(!player) {
            return socket.send(JSON.stringify({
                type: "ERROR",
                message: "Player not part of this room"
            }));
        }

        // Game already finished?
        if(room.status === "finished") {
            // return socket.send(JSON.stringify({
            //     type: "ERROR",
            //     message: "Game already finished"
            // }));

            if(room.turnTimer) {
                clearTimeout(room.turnTimer);
                room.turnTimer = null;
            }

            return socket.send(JSON.stringify({
                type: "MOVE_REJECTED",
                payload: {
                    index, 
                    currentPlayer: room.turn,
                    reason: "Game already finished"
                }
            }));
        }

        // Correct turn?
        if(player.symbol !== room.turn) {
            // return socket.send(JSON.stringify({
            //     type: "ERROR",
            //     message: "Not your's turn"
            // }));

            return socket.send(JSON.stringify({
                type: "MOVE_REJECTED",
                payload: { 
                    index,
                    currentPlayer: room.turn,
                    reason: "Not your turn"
                }
            }));
        }

        // Cell empty?
        if(room.board[index] !== null) {
            // return socket.send(JSON.stringify({
            //     type: "ERROR",
            //     message: "Cell already occupied"
            // }));

            return socket.send(JSON.stringify({
                type: "MOVE_REJECTED",
                payload: {
                    index, 
                    currentPlayer: room.turn,
                    reason: "Cell already occupied"
                }
            }))
        }

        // Applying move
        room.board = applyMove(room.board, index, player.symbol);

        // Checking result
        const { winner, line } = checkWinner(room.board);
        const isDraw = !winner && isBoardFull(room.board);

        // Finished the game if win/draw otherwise update the turn
        if(winner || isDraw) {
            if(room.turnTimer) {
                clearTimeout(room.turnTimer);
                room.turnTimer = null;
            }
            room.status = "finished";
            room.winner = winner || null;
            room.winningLine = line || null;

            room.missingTurns = { "X": 0, "O": 0 };

            broadcastToRoom(roomId, {
                type: "GAME_OVER",
                board: room.board,
                winner: room.winner,
                winningLine: room.winningLine,
                gameStatus: room.status,
                intent: "gameover",
            });
        } else {
            room.turn = room.turn === "X" ? "O" : "X";

            broadcastToRoom(roomId, {
                type: "GAME_UPDATE",
                board: room.board,
                currentPlayer: room.turn,
                gameStatus: room.status,
                intent: "playing",
            });

            room.missingTurns[player.symbol] = 0;
            startTurnTimer(roomId);
        }
    } catch(error) {
        console.error(`[MAKE_MOVE ERROR] roomId: ${data.payload?.roomId}, clientId: ${socket.clientId}`, error);
        return socket.send(JSON.stringify({
            type: "ERROR",
            messag: "Failed to make a move"
        }));
    }
};
