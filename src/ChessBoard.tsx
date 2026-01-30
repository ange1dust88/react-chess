const Board: any = [];
const rows = 8;
const columns = 8;
let id = 0;
for (let i = 0; i < rows; i++) {
  Board[i] = [];
  for (let j = 0; j < columns; j++) {
    id++;
    Board[i][j] = id - 1;
  }
}

function ChessBoard() {
  return (
    <div>
      {Board.map((rows: any, rowIndex: number) => (
        <div className="chessboard-row" key={rowIndex}>
          {rows.map((square: number, columnIndex: number) =>
            (rowIndex + columnIndex) % 2 === 0 ? (
              <div
                className="chessboard-square chessboard-square-white"
                key={columnIndex}
              >
                <p>{square}</p>
              </div>
            ) : (
              <div
                className="chessboard-square chessboard-square-black"
                key={columnIndex}
              >
                <p>{square}</p>
              </div>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

export default ChessBoard;
