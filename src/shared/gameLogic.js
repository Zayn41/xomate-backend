const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6]             // diagonals
];

export const checkWinner = (board) => {
    for(const [a,b,c] of WINNING_COMBINATIONS){
        if(board[a] && board[a] === board[b] && board[a] === board[c]){
            return { winner: board[a], line: [a,b,c] };
        }
    }

    return { winner: null, line: null };
};

export const isBoardFull = (board) => board.every(cell => cell !== null);

export const applyMove = (board, index, symbol) => {
    const newBoard = [...board];
    newBoard[index] = symbol;
    return newBoard;
};

export const getOpponentSymbol = (symbol) => {
    if(!symbol) {
        return null;
    }

    return symbol === "X" ? "O" : "X";
};
