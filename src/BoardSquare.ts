import { Actor, Engine, vec, Vector } from "excalibur";
import { BoardImages } from "./resources";
import { Piece } from "./Piece";
import { GameVariables } from "./GameVariables";
import { Shadow } from "./Shadow";
import { board } from "./Board";
import { RayCasting } from "./RayCasting";

export type SquareColor = "Light" | "Dark";

export class BoardSquare extends Actor {
    private squareColor: SquareColor;
    public getColor() { return this.squareColor }

    private arrayPos: [number, number];
    public getArrayPos() { return this.arrayPos }

    private containedPiece: Piece | null = null;
    public getPiece() { return this.containedPiece }
    public hasPiece(): boolean { return this.containedPiece !== null }

    private shadow: Shadow | null = null;
    public hasShadow(): boolean { return this.shadow !== null }
    public rayHit: boolean = false;

    constructor(squareColor: SquareColor, pos: Vector, arrayPos: [number, number]) {
        super({
            pos,          
            height: 16,
            width: 16,
            anchor: vec(0, 0),
        });

        this.squareColor = squareColor;
        this.arrayPos = arrayPos;
    }

    public assignPiece(piece: Piece) {
        this.addChild(piece)
        this.containedPiece = piece
    }

    private selectPiece() {
        GameVariables.clicked = true
        GameVariables.clickedPiece = this.containedPiece
        GameVariables.clickedSquare = this
    }

    public addShadow() {
        this.shadow = new Shadow(vec(8, 8))
        this.addChild(this.shadow)
    }
    public removeShadow() {
        if (this.shadow) {
            this.removeChild(this.shadow)
            this.shadow = null
        }
    }

    override onInitialize(engine: Engine): void {
        this.graphics.use(BoardImages[this.squareColor].toSprite());

        // Hover
        this.on("pointerenter", () => {
            if (this.hasShadow()) {
                this.shadow?.darken()
            }
        })
        this.on("pointerleave", () => {
            if (this.hasShadow()) {
                this.shadow?.reset()
            }
        })

        // Move piece
        this.on("pointerdown", () => {
            // Select piece
            if (!GameVariables.clicked) {
                if (this.hasPiece()) {
                    this.selectPiece()
                    RayCasting.sendRays(engine, this)

                    // TODO: Calculate valid moves and change valid move selection to simply check if the desired move w/ in valid moves
                }
            } 
            // Switch piece selection
            else if (this.hasPiece() && this.containedPiece!.getPieceColor() === GameVariables.clickedPiece!.getPieceColor()) {
                this.selectPiece()

                board.removeShadows()
                RayCasting.sendRays(engine, this)
            } 
            // Valid move
            else if (GameVariables.clickedPiece?.canMove(GameVariables.clickedSquare!, this) && this.hasShadow()) { 
    if (this.hasPiece()) {
        this.removeChild(this.containedPiece!)
    }
    GameVariables.clickedSquare?.removeChild(GameVariables.clickedPiece!)
    GameVariables.clickedSquare!.containedPiece = null
    GameVariables.clickedPiece.hasMoved = true
    this.assignPiece(GameVariables.clickedPiece!)

    // Handle castling rook movement
    const piece = GameVariables.clickedPiece
    const fromPos = GameVariables.clickedSquare!.getArrayPos()
    const toPos = this.getArrayPos()
    if (piece.getPieceType() === "King" && Math.abs(toPos[0] - fromPos[0]) === 2) {
        const row = fromPos[1]
        const isKingside = toPos[0] > fromPos[0]
        const rookFromCol = isKingside ? 7 : 0
        const rookToCol = isKingside ? 5 : 3

        const rookFromSquare = board.getSquare(rookFromCol, row)
        const rookToSquare = board.getSquare(rookToCol, row)
        const rook = rookFromSquare.getPiece()!

        rookFromSquare.removeChild(rook)
        rookFromSquare.containedPiece = null
        rook.hasMoved = true
        rookToSquare.assignPiece(rook)
    }

    GameVariables.clicked = false
    GameVariables.clickedSquare = null
    GameVariables.clickedPiece = null

    board.removeShadows()
}
            // else : invalid move, do nothing — keeps selection active
        })
    }
}