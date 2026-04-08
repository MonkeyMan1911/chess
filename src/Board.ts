import { Actor, vec } from "excalibur";
import { BoardSquare, SquareColor } from "./BoardSquare";
import { Piece, PieceSide, PieceType } from "./Piece";

const SQUARE_SIZE = 16;
const BOARD_SIZE = 8;

export class Board extends Actor {
    private squaresArray: BoardSquare[][] = [];

    constructor() {
        super({
            name: "Game Board",
            pos: vec(330, 235),
            height: SQUARE_SIZE * BOARD_SIZE,
            width: SQUARE_SIZE * BOARD_SIZE,
        });

        for (let r = 0; r < BOARD_SIZE; r++) {
            this.squaresArray[r] = []; // ✅ initialize each row
            for (let c = 0; c < BOARD_SIZE; c++) {
                // Alternate color — reset at start of each row only if even columns
                const isLight = (r + c) % 2 === 0;
                const color: SquareColor = isLight ? "Light" : "Dark";

                // Position relative to the board's anchor point
                const x = c * SQUARE_SIZE;
                const y = r * SQUARE_SIZE;

                const square = new BoardSquare(color, vec(x, y), [c, (BOARD_SIZE - 1) - r]);
                this.squaresArray[r][c] = square;
                this.addChild(square);
            }
        }
    }

    public getSquare(col: number, row: number): BoardSquare {
        return this.squaresArray[(BOARD_SIZE - 1) - row][col]
    }

    public addPiece(piece: Piece, coords: [number, number]): void {
        const arrayRow = (BOARD_SIZE - 1) - coords[1];
        const arrayCol = coords[0];

        piece.pos = vec(8.5, 8)
        
        this.squaresArray[arrayRow][arrayCol].assignPiece(piece)
    }

    public setupInitialPosition(): void {
        const backRank: PieceType[] = ["Rook", "Knight", "Bishop", "Queen", "King", "Bishop", "Knight", "Rook"]

        let side: PieceSide = "Queen"
        for (let col = 0; col < BOARD_SIZE; col++) {
            side = col === 4 ? "King" : "Queen"
            this.addPiece(new Piece("White", backRank[col], side), [col, 0])
            this.addPiece(new Piece("White", "Pawn", side),        [col, 1])
            this.addPiece(new Piece("Black", "Pawn", side),        [col, 6])
            this.addPiece(new Piece("Black", backRank[col], side), [col, 7])
        }
    }

    public removeShadows() {
        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                this.squaresArray[r][c].removeShadow()
                this.squaresArray[r][c].rayHit = false
            }
        }
    }
}

export const board = new Board()