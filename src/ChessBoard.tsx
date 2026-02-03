import { useEffect, useState } from "react";

type Piece = {
  id: number;
  type: "pawn" | "rook" | "knight" | "bishop" | "queen" | "king";
  color: "white" | "black";
  isMoved?: boolean;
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

  const [activePiece, setActivePiece] = useState<Piece | null>(null);
  const [activeCellIndex, setActiveCellIndex] = useState<number | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<number[]>([]);

  const setPosition = (fromIndex: number, toIndex: number, piece: Piece) => {
    setBoard((prev) => {
      const newBoard = prev.map((row) => row.map((cell) => ({ ...cell })));

      const fromRow = Math.floor(fromIndex / 8);
      const fromCol = fromIndex % 8;

      const toRow = Math.floor(toIndex / 8);
      const toCol = toIndex % 8;

      newBoard[fromRow][fromCol].content = null;

      newBoard[toRow][toCol].content = {
        ...piece,
        isMoved: true,
      };

      return newBoard;
    });
  };

  const placePiece = (index: number, piece: Piece) => {
    setBoard((prev) => {
      const newBoard = prev.map((row) => row.map((cell) => ({ ...cell })));

      const row = Math.floor(index / 8);
      const col = index % 8;

      newBoard[row][col].content = piece;
      return newBoard;
    });
  };
  const setupStandardPosition = () => {
    setBoard((prev) => {
      const newBoard = prev.map((row) => row.map((cell) => ({ ...cell })));

      let id = 1;

      const backRank: Piece["type"][] = [
        "rook",
        "knight",
        "bishop",
        "queen",
        "king",
        "bishop",
        "knight",
        "rook",
      ];

      backRank.forEach((type, col) => {
        newBoard[0][col].content = {
          id: id++,
          type,
          color: "black",
          isMoved: false,
        };
      });

      for (let col = 0; col < 8; col++) {
        newBoard[1][col].content = {
          id: id++,
          type: "pawn",
          color: "black",
          isMoved: false,
        };
      }

      backRank.forEach((type, col) => {
        newBoard[7][col].content = {
          id: id++,
          type,
          color: "white",
          isMoved: false,
        };
      });

      for (let col = 0; col < 8; col++) {
        newBoard[6][col].content = {
          id: id++,
          type: "pawn",
          color: "white",
          isMoved: false,
        };
      }

      return newBoard;
    });
  };

  useEffect(() => {
    setupStandardPosition();
  }, []);

  const CalculatePossibleMoves = (
    activePiece: Piece | null,
    activeCellIndex: number | null,
  ) => {
    if (activePiece?.type === "pawn") {
      let possibleMovesCalc: number[] = [];
      if (activePiece?.color === "black" && activeCellIndex !== null) {
        if (activePiece.isMoved) {
          possibleMovesCalc.push(activeCellIndex + 8);
        } else {
          possibleMovesCalc.push(activeCellIndex + 8);
          possibleMovesCalc.push(activeCellIndex + 16);
        }
      } else if (activePiece?.color === "white" && activeCellIndex !== null) {
        if (activePiece.isMoved) {
          possibleMovesCalc.push(activeCellIndex - 8);
        } else {
          possibleMovesCalc.push(activeCellIndex - 8);
          possibleMovesCalc.push(activeCellIndex - 16);
        }
      }
      setPossibleMoves(possibleMovesCalc);
      console.log(possibleMovesCalc);
    }
  };

  const MovePiece = (toIndex: number) => {
    if (!activePiece || activeCellIndex === null) return;

    setPosition(activeCellIndex, toIndex, activePiece);

    setActivePiece(null);
    setActiveCellIndex(null);
    setPossibleMoves([]);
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
                  if (cell.content) {
                    setActivePiece(cell.content);
                    setActiveCellIndex(cell.index);
                  } else if (possibleMoves.includes(cell.index)) {
                    MovePiece(cell.index);
                  } else {
                    setActivePiece(null);
                    setActiveCellIndex(null);
                    setPossibleMoves([]);
                  }
                }}
              >
                {cell.content && (
                  <div
                    className={`chessboard-${cell.content.type}-${cell.content.color}`}
                  ></div>
                )}
                <span className="chessboard-square-index">{cell.index}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default ChessBoard;
