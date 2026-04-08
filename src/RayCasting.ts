    import { Engine, Vector, Ray, vec, RayCastHit } from "excalibur"
    import { BoardSquare } from "./BoardSquare"
    import { PieceColor, PieceSide } from "./Piece"
    import { board } from "./Board"

    interface RayCastRules {
        directions: Vector[],
        isDiagonal: boolean,
        distance: number
    }

    export class RayCasting {
        public static Up = Vector.Up
        public static Down = Vector.Down
        public static Left = Vector.Left
        public static Right = Vector.Right
        public static UpRight = vec(1, -1)
        public static UpLeft = vec(-1, -1)
        public static DownRight = vec(1, 1)
        public static DownLeft = vec(-1, 1)

        public static shadowRules: Record<string, RayCastRules[]> = {
            Rook: [
                {
                    directions: [this.Up, this.Down, this.Left, this.Right],
                    isDiagonal: false,
                    distance: Infinity
                }
            ],
            Bishop: [
                {
                    directions: [this.UpLeft, this.UpRight, this.DownLeft, this.DownRight],
                    isDiagonal: true,
                    distance: Infinity
                }
            ],
            Queen: [
                {
                    directions: [this.Up, this.Down, this.Left, this.Right],
                    isDiagonal: false,
                    distance: Infinity
                },
                {
                    directions: [this.UpLeft, this.UpRight, this.DownLeft, this.DownRight],
                    isDiagonal: true,
                    distance: Infinity
                }
            ],
            King: [
                {
                    directions: [this.Up, this.Down, this.Left, this.Right],
                    isDiagonal: false,
                    distance: 1
                },
                {
                    directions: [this.UpLeft, this.UpRight, this.DownLeft, this.DownRight],
                    isDiagonal: true,
                    distance: 1
                }        
            ],
            Knight: [
                {
                    directions: [vec(1, -0.5), vec(1, 0.5), vec(-1, -0.5), vec(-1, 0.5), vec(0.5, -1), vec(0.5, 1), vec(-0.5, -1), vec(-0.5, 1)],
                    isDiagonal: false,
                    distance: 2
                }
            ],
            Pawn: [
                {
                    directions: [this.Up],
                    isDiagonal: false,
                    distance: 1
                },
                {
                    directions: [this.UpLeft, this.UpRight],
                    isDiagonal: true,
                    distance: 1
                }
            ]
        }

        public static canCastle(side: PieceSide, color: PieceColor) {
            const kingPiece = color === "White" ? board.getSquare(4, 0).getPiece() : board.getSquare(4, 7).getPiece()
            const rookCol = side === "Queen" ? 0 : 7
            const rookRow = color === "White" ? 0 : 7
            const rookPiece = board.getSquare(rookCol, rookRow).getPiece()
            const middleCols = side === "Queen" ? [1, 2, 3] : [5, 6]
            if (kingPiece?.getPieceType() !== "King" || kingPiece.hasMoved || rookPiece?.getPieceType() !== "Rook" || rookPiece.hasMoved) {
                return false
            }
            for (const middleCol of middleCols) {
                if (board.getSquare(middleCol, rookRow).getPiece()) {
                    return false
                }
            }

            return true
        }

        public static sendRays(engine: Engine, square: BoardSquare) {
            const rules: RayCastRules[] = this.shadowRules[square.getPiece()?.getPieceType() as string].map(r => ({
                ...r,
                directions: [...r.directions]
            }))

            if (square.getPiece()?.getPieceType() === "Pawn") {
                const piece = square.getPiece()!
                rules[0].directions = piece.getPieceColor() === "White" ? [this.Up] : [this.Down]
                rules[0].distance = piece.hasMoved ? 1 : 2
                rules[1].directions = piece.getPieceColor() === "White" ? [this.UpLeft, this.UpRight] : [this.DownLeft, this.DownRight]
            }
            if (square.getPiece()?.getPieceType() === "King") {
                if (this.canCastle("King", square.getPiece()?.getPieceColor()!)) {
                    rules[0].directions.splice(rules[0].directions.indexOf(this.Right), 1)
                    rules.push({
                        directions: [this.Right],
                        distance: 2,
                        isDiagonal: false
                    })
                }
                if (this.canCastle("Queen", square.getPiece()?.getPieceColor()!)) {
                    rules[0].directions.splice(rules[0].directions.indexOf(this.Left), 1)
                    rules.push({
                        directions: [this.Left],
                        distance: 2,
                        isDiagonal: false
                    })
                }
            }

            for (const rule of rules) {
                for (const dir of rule.directions) {
                    square.rayHit = false
                    const ray = new Ray(vec(square.getPiece()!.globalPos.x, square.getPiece()!.globalPos.y), dir)
                    engine.currentScene.physics.rayCast(ray, {
                        searchAllColliders: true,
                        maxDistance: rule.distance * 16,
                        filter: (potentialHit: RayCastHit) => {
                            if (potentialHit.distance !== 0 && potentialHit.body.owner?.name !== "Game Board") {
                                if (potentialHit.body.owner instanceof BoardSquare) {
                                    const hit = potentialHit.body.owner
                                    // For diagonal rays, only process squares that share the source
                                    // square's color — this filters out off-axis collider hits.
                                    const isValidDiagonalSquare = !rule.isDiagonal || square.getColor() === hit.getColor()
                                    if (square.getPiece()?.getPieceType() === "Knight") {
                                        if (!hit.hasPiece() && potentialHit.distance > 20) {
                                            hit.addShadow()
                                        } 
                                        else if (hit.hasPiece() && hit !== square && potentialHit.distance > 20) {
                                            const isEnemy = hit.getPiece()!.getPieceColor() !== square.getPiece()!.getPieceColor()
                                            if (isEnemy) {
                                                hit.addShadow()
                                            }
                                        }
                                    }
                                    else if (!hit.hasPiece() && !square.rayHit && isValidDiagonalSquare) {
                                        if (square.getPiece()?.getPieceType() !== "Pawn" || !rule.isDiagonal) {
                                            hit.addShadow()
                                        }
                                    } 
                                else if (hit.hasPiece() && hit !== square) {
                                        const isEnemy = hit.getPiece()!.getPieceColor() !== square.getPiece()!.getPieceColor()
                                        const isPawnForward = square.getPiece()?.getPieceType() === "Pawn" && !rule.isDiagonal

                                        // Pawns cannot capture forward — skip shadow entirely for that case
                                        if (!isPawnForward && isEnemy && !square.rayHit && isValidDiagonalSquare) {
                                            hit.addShadow()
                                        }

                                        if (isValidDiagonalSquare) {
                                            square.rayHit = true
                                        }
                                    }
                                }
                            }
                            return true
                        }
                    })
                }
            }
        }
    }