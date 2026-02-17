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
  const [currentTurn, setCurrentTurn] = useState<"white" | "black">("white");

  const [activePiece, setActivePiece] = useState<Piece | null>(null);
  const [activeCellIndex, setActiveCellIndex] = useState<number | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<number[]>([]);
  const [enPassantTarget, setEnPassantTarget] = useState<number | null>(null);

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
      };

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
        };
      });

      for (let col = 0; col < 8; col++) {
        newBoard[1][col].content = {
          id: id++,
          type: "pawn",
          color: "black",
        };
      }

      backRank.forEach((type, col) => {
        newBoard[7][col].content = {
          id: id++,
          type,
          color: "white",
        };
      });

      for (let col = 0; col < 8; col++) {
        newBoard[6][col].content = {
          id: id++,
          type: "pawn",
          color: "white",
        };
      }

      return newBoard;
    });
  };

  useEffect(() => {
    setupStandardPosition();
  }, []);

  const getRowCol = (index: number) => ({
    row: Math.floor(index / 8),
    col: index % 8,
  });

  const toIndex = (row: number, col: number) => row * 8 + col;

  const isInsideBoard = (row: number, col: number) =>
    row >= 0 && row < 8 && col >= 0 && col < 8;

  const CalculatePossibleMoves = (
    activePiece: Piece | null,
    activeCellIndex: number | null,
  ) => {
    let possibleMovesCalc: number[] = [];

    if (activePiece?.type === "pawn" && activeCellIndex !== null) {
      const { row, col } = getRowCol(activeCellIndex);

      const direction = activePiece.color === "white" ? -1 : 1;
      const startRow = activePiece.color === "white" ? 6 : 1;

      const oneStepRow = row + direction;
      const twoStepRow = row + direction * 2;
      if (isInsideBoard(oneStepRow, col) && !board[oneStepRow][col].content) {
        possibleMovesCalc.push(toIndex(oneStepRow, col));
        if (row === startRow && !board[twoStepRow][col].content) {
          possibleMovesCalc.push(toIndex(twoStepRow, col));
        }
      }
      [-1, 1].forEach((dc) => {
        const newCol = col + dc;
        const attackRow = row + direction;

        if (!isInsideBoard(attackRow, newCol)) return;

        const attackIndex = toIndex(attackRow, newCol);

        const target = board[attackRow][newCol].content;

        if (target && target.color !== activePiece.color) {
          possibleMovesCalc.push(attackIndex);
        }

        if (attackIndex === enPassantTarget) {
          possibleMovesCalc.push(attackIndex);
        }
      });

      setPossibleMoves(possibleMovesCalc);
    } else if (activePiece?.type === "knight") {
      if (activeCellIndex !== null) {
        const { row, col } = getRowCol(activeCellIndex);
        const knightMoves = [
          [2, 1],
          [2, -1],
          [-2, 1],
          [-2, -1],
          [1, 2],
          [1, -2],
          [-1, 2],
          [-1, -2],
        ];

        knightMoves.forEach(([r, c]) => {
          const newRow = row + r;
          const newCol = col + c;

          if (isInsideBoard(newRow, newCol)) {
            const target = board[newRow][newCol].content;
            if (!target) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
            } else if (target && target.color !== activePiece.color) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
            }
          }
        });
      }
      setPossibleMoves(possibleMovesCalc);
    } else if (activePiece?.type === "rook" && activeCellIndex !== null) {
      const { row, col } = getRowCol(activeCellIndex);
      const directions = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];

      directions.forEach(([dr, dc]) => {
        let newRow = row + dr;
        let newCol = col + dc;

        while (isInsideBoard(newRow, newCol)) {
          const target = board[newRow][newCol].content;

          if (!target) {
            possibleMovesCalc.push(toIndex(newRow, newCol));
          } else if (target.color !== activePiece.color) {
            possibleMovesCalc.push(toIndex(newRow, newCol));
            break;
          } else {
            break;
          }

          newRow += dr;
          newCol += dc;
        }
      });

      setPossibleMoves(possibleMovesCalc);
    } else if (activePiece?.type === "bishop") {
      if (activeCellIndex !== null) {
        const { row, col } = getRowCol(activeCellIndex);
        const Directions = [
          [1, 1],
          [-1, -1],
          [-1, 1],
          [1, -1],
        ];

        Directions.forEach(([dr, dc]) => {
          let newRow = row + dr;
          let newCol = col + dc;

          while (isInsideBoard(newRow, newCol)) {
            const target = board[newRow][newCol].content;
            if (!target) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
            } else if (target.color !== activePiece.color) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
              break;
            } else {
              break;
            }

            newRow += dr;
            newCol += dc;
          }
        });

        setPossibleMoves(possibleMovesCalc);
      }
    } else if (activePiece?.type === "queen") {
      if (activeCellIndex !== null) {
        const { row, col } = getRowCol(activeCellIndex);
        const Directions = [
          [1, 1],
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];

        Directions.forEach(([dr, dc]) => {
          let newRow = row + dr;
          let newCol = col + dc;

          while (isInsideBoard(newRow, newCol)) {
            const target = board[newRow][newCol].content;
            if (!target) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
            } else if (target.color !== activePiece.color) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
              break;
            } else {
              break;
            }

            newRow += dr;
            newCol += dc;
          }
        });

        setPossibleMoves(possibleMovesCalc);
      }
    } else if (activePiece?.type === "king") {
      if (activeCellIndex !== null) {
        const { row, col } = getRowCol(activeCellIndex);
        const Directions = [
          [1, 1],
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];

        Directions.forEach(([dr, dc]) => {
          let newRow = row + dr;
          let newCol = col + dc;
          const target = board[newRow][newCol].content;

          if (isInsideBoard(newRow, newCol))
            if (!target) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
            } else if (target && target.color !== activePiece.color) {
              possibleMovesCalc.push(toIndex(newRow, newCol));
            }
        });

        setPossibleMoves(possibleMovesCalc);
      }
    }
  };

  const MovePiece = (targetIndex: number) => {
    if (!activePiece || activeCellIndex === null) return;

    const from = getRowCol(activeCellIndex);
    const to = getRowCol(targetIndex);

    if (activePiece.type === "pawn" && Math.abs(from.row - to.row) === 2) {
      const middleRow = (from.row + to.row) / 2;
      setEnPassantTarget(toIndex(middleRow, from.col));
    } else {
      setEnPassantTarget(null);
    }

    if (activePiece.type === "pawn" && targetIndex === enPassantTarget) {
      const direction = activePiece.color === "white" ? 1 : -1;
      const capturedRow = to.row + direction;

      setBoard((prev) => {
        const newBoard = prev.map((r) => r.map((c) => ({ ...c })));
        newBoard[capturedRow][to.col].content = null;
        return newBoard;
      });
    }

    setPosition(activeCellIndex, targetIndex, activePiece);
    setCurrentTurn((prev) => (prev === "white" ? "black" : "white"));

    setActivePiece(null);
    setActiveCellIndex(null);
    setPossibleMoves([]);
  };

  useEffect(() => {
    CalculatePossibleMoves(activePiece, activeCellIndex);
  }, [activePiece, activeCellIndex, board, enPassantTarget]);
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
                  if (possibleMoves.includes(cell.index)) {
                    MovePiece(cell.index);
                    return;
                  }

                  if (cell.content && cell.content.color === currentTurn) {
                    setActivePiece(cell.content);
                    setActiveCellIndex(cell.index);
                    return;
                  }

                  setActivePiece(null);
                  setActiveCellIndex(null);
                  setPossibleMoves([]);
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
