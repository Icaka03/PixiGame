import { Graphics, Sprite, Container, TilingSprite } from "pixi.js";

// your setup code here
export function initPixi() {
  const container = new Container();

  const sprite = new Sprite();
  const graphics = new Graphics();
  const tiling = new TilingSprite();

  container.addChild(sprite, graphics, tiling);

  return container;
}
