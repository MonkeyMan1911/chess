import { Actor, Circle, Color, Engine, Vector } from "excalibur";

export class Shadow extends Actor {
    constructor(pos: Vector) {
        super({
            pos,
        })
    }

    public darken() {
        this.graphics.use(new Circle({
            radius: 5.5,
            color: new Color(80, 80, 80, 0.5)
        }))    
    }

    public reset() {
        this.graphics.use(new Circle({
            radius: 5.5,
            color: new Color(100, 100, 100, 0.5)
        }))
    }

    override onInitialize(engine: Engine): void {
        this.graphics.use(new Circle({
            radius: 5.5,
            color: new Color(100, 100, 100, 0.5)
        }))
    }
}