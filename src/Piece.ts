import { Actor, Engine } from "excalibur";
import { PieceImages } from "./resources";
import { BoardSquare } from "./BoardSquare";
import { RayCasting } from "./RayCasting";

export type PieceColor = "Black" | "White"
export type PieceType = "Pawn" | "Knight" | "Bishop" | "Rook" | "Queen" | "King";
export type PieceSide = "King" | "Queen"

export class Piece extends Actor {
    private pieceColor: PieceColor;
    public getPieceColor() { return this.pieceColor }
    private pieceType: PieceType;
    public getPieceType() { return this.pieceType }
    private pieceSide: PieceSide;
    public getPieceSide() { return this.pieceSide }

    public hasMoved: boolean = false;

    constructor(pieceColor: PieceColor, pieceType: PieceType, pieceSide: PieceSide) {
        super({
            name: pieceColor + " " + pieceType,
            height: 16,
            width: 16,
            z: 50,
        })

        this.pieceColor = pieceColor
        this.pieceType = pieceType
        this.pieceSide = pieceSide
    }

    public canMove(currentSquare: BoardSquare, toSquare: BoardSquare) {
        if (toSquare.hasPiece() && toSquare.getPiece()!.pieceColor === this.pieceColor) { return false }

        const currentPos = currentSquare.getArrayPos()
        const toPos = toSquare.getArrayPos()
        switch(this.pieceType) {
            case "Rook":
                return currentPos[0] === toPos[0] || currentPos[1] === toPos[1]
            case "Bishop":
                return Math.abs(toPos[0] - currentPos[0]) === Math.abs( toPos[1] - currentPos[1])    
            case "Queen": 
                return currentPos[0] === toPos[0] || currentPos[1] === toPos[1] || 
                       Math.abs(toPos[0] - currentPos[0]) === Math.abs( toPos[1] - currentPos[1]) 
            case "Knight":
                return Math.abs(toPos[0] - currentPos[0]) === 1 && Math.abs(toPos[1] - currentPos[1]) === 2 ||
                       Math.abs(toPos[0] - currentPos[0]) === 2 && Math.abs(toPos[1] - currentPos[1]) === 1
            case "King":
                if (toSquare.getPiece()?.getPieceType() === "Rook" || Math.abs(currentPos[0] - toPos[0]) === 2) {
                    const side: PieceSide = currentPos[0] - toPos[0] === 2 ? "Queen" : "King"
                    return RayCasting.canCastle(side, this.pieceColor)
                }

                return (Math.abs(toPos[0] - currentPos[0]) === 1 && Math.abs(toPos[1] - currentPos[1]) == 0) || 
                       (Math.abs(toPos[0] - currentPos[0]) === 0 && Math.abs(toPos[1] - currentPos[1]) == 1) ||
                       (Math.abs(toPos[0] - currentPos[0]) === 1 && Math.abs(toPos[1] - currentPos[1]) == 1)
            case "Pawn":
                const dir = this.pieceColor === "White" ? 1 : -1
                const colDiff = toPos[0] - currentPos[0]
                const rowDiff = toPos[1] - currentPos[1]
                const startRow = this.pieceColor === "White" ? 1 : 6

                // Diagonal capture: must be 1 step diagonally and enemy must be present
                if (Math.abs(colDiff) === 1 && rowDiff === dir) {
                    return toSquare.hasPiece() && toSquare.getPiece()!.getPieceColor() !== this.pieceColor
                }

                // Forward move: column must not change and square must be empty
                if (colDiff !== 0 || toSquare.hasPiece()) { return false }
                if (rowDiff === dir) { return true }
                if (rowDiff === dir * 2 && currentPos[1] === startRow) { return true }

                return false           
        }
    }

    override onInitialize(engine: Engine): void {
        this.graphics.add(PieceImages[this.pieceColor][this.pieceType].toSprite());
    }
}