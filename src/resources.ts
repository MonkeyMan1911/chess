import { ImageSource, Loader } from "excalibur";

export const PieceImages = {
	Black: {
		Pawn: new ImageSource("./images/pieces/black_pawn.png"),
		Rook: new ImageSource("./images/pieces/black_rook.png"),
		Knight: new ImageSource("./images/pieces/black_knight.png"),
		Bishop: new ImageSource("./images/pieces/black_bishop.png"),
		Queen: new ImageSource("./images/pieces/black_queen.png"),
		King: new ImageSource("./images/pieces/black_king.png"),
	},
	White: {
		Pawn: new ImageSource("./images/pieces/white_pawn.png"),
		Rook: new ImageSource("./images/pieces/white_rook.png"),
		Knight: new ImageSource("./images/pieces/white_knight.png"),
		Bishop: new ImageSource("./images/pieces/white_bishop.png"),
		Queen: new ImageSource("./images/pieces/white_queen.png"),
		King: new ImageSource("./images/pieces/white_king.png"),
	}
} as const;
export const BoardImages = {
	Light: new ImageSource("./images/board/light_square.png"),
	Dark: new ImageSource("./images/board/dark_square.png"),
} as const;


export const loader = new Loader();
for (const res of Object.values(BoardImages)) {
	loader.addResource(res);
}
for (const color of Object.values(PieceImages)) {
	for (const img of Object.values(color)) {
		loader.addResource(img);
	}	
}
