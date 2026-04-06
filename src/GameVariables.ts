import { BoardSquare } from "./BoardSquare";
import { Piece } from "./Piece";

export class GameVariables {
    public static clicked = false;
    public static clickedPiece: Piece | null = null;
    public static clickedSquare: BoardSquare | null = null;
}