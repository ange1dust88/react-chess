import { useEffect, useState } from "react";

type Piece = {
  id: number;
  type: "pawn" | "rook" | "knight" | "bishop" | "queen" | "king";
  color: "white" | "black";
};

type Cell = {
  index: number;
  content: Piece | null;
};

const rows = 8;
const columns = 8;

function createInitialBoard(): Cell[][] {
  let id = 0;
  const board: Cell[][] = [];
  for (let row = 0; row < rows; row++) {
    board[row] = [];
    for (let col = 0; col < columns; col++) {
      board[row][col] = { index: id, content: null };
      id++;
    }
  }
  return board;
}

function ChessBoard() {
  const [board, setBoard] = useState<Cell[][]>(createInitialBoard());

  useEffect(() => {
    const id = 0;
    const row = Math.floor(id / 8);
    const col = id % 8;

    setBoard((prev) => {
      const newBoard = prev.map((r) => r.map((c) => ({ ...c })));
      newBoard[row][col].content = { id: 1, type: "pawn", color: "black" };
      return newBoard;
    });
  }, []);

  const [activePiece, setActivePiece] = useState<Piece | null>(null);
  const [activeCellIndex, setActiveCellIndex] = useState<number | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<number[]>([]);

  const CalculatePossibleMoves = (
    activePiece: Piece | null,
    activeCellIndex: number | null,
  ) => {
    if (activePiece?.type === "pawn") {
      let possibleMovesCalc: number[] = [];
      if (activePiece?.color === "black" && activeCellIndex !== null)
        possibleMovesCalc.push(activeCellIndex + 8);
      else if (activePiece?.color === "white" && activeCellIndex !== null) {
        possibleMovesCalc.push(activeCellIndex - 8);
      }
      setPossibleMoves(possibleMovesCalc);
      console.log(possibleMovesCalc);
    }
  };

  useEffect(() => {
    CalculatePossibleMoves(activePiece, activeCellIndex);
  }, [activePiece]);
  return (
    <div>
      {board.map((rowCells, rowIndex) => (
        <div className="chessboard-row" key={rowIndex}>
          {rowCells.map((cell, colIndex) => {
            const isMoveOption = possibleMoves.includes(cell.index);

            const cellClass = isMoveOption
              ? "chessboard-square-highlight"
              : (rowIndex + colIndex) % 2 === 0
                ? "chessboard-square-white"
                : "chessboard-square-black";

            return (
              <div
                key={colIndex}
                className={`chessboard-square ${cellClass}`}
                onClick={() => {
                  (setActivePiece(cell.content),
                    setActiveCellIndex(cell.index));
                }}
              >
                {cell.content && (
                  <div
                    className={`chessboard-${cell.content.type}-${cell.content.color}`}
                  >
                    {cell.content.type[0].toUpperCase()}
                  </div>
                )}
                <span>{cell.index}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default ChessBoard;
