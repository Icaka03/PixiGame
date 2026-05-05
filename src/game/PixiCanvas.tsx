import { useEffect, useRef } from "react";
import {
  Application,
  Graphics,
  Sprite,
  Container,
  Assets,
  TilingSprite,
} from "pixi.js";
import "pixi.js";
import { initDevtools } from "@pixi/devtools";
import { useAppDispatch, useAppSelector } from "../utils/hooks";
import { increment } from "../store/Scoreslice";
import HeroOne from "../assets/HeroOne.png";
import HeroTwo from "../assets/HeroTwo.png";
import HeroThree from "../assets/HeroThree.png";
import Zombie from "../assets/Zombie.png";
import Background from "../assets/background.jpg";
import { useNavigate } from "react-router-dom";

const SPEED = 2;
const PLAYER_RADIUS = 25;
const BULLET_SPEED = 7;
const BULLET_LENGTH = 12;
const ENEMY_RADIUS = 22;
const ENEMY_SPEED = 1;
const SPAWN_INTERVAL = 700; // ms

export default function PixiCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const appRef = useRef<Application | null>(null);
  const score = useAppSelector((state) => state.counter.value);
  const name = useAppSelector((state) => state.user.name);
  const heroIdnex = useAppSelector((state) => state.user.hero);
  console.log(name);
  console.log(heroIdnex);
  console.log(score);
  const dispatch = useAppDispatch();
  useEffect(() => {
    let mounted = true;
    const keys: Record<string, boolean> = {};
    const bullets: { gfx: Graphics; vx: number; vy: number }[] = [];
    const enemies: Container[] = [];
    const mouse = { x: 0, y: 0 };
    let gameOver = false;
    let spawnTimer: ReturnType<typeof setInterval> | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    (async () => {
      const app = new Application();

      await app.init({
        resizeTo: containerRef.current!,

        antialias: true,
      });
      initDevtools({ app });

      if (!mounted) {
        app.destroy(true, { children: true });
        return;
      }

      appRef.current = app;
      containerRef.current!.appendChild(app.canvas);

      const bgTexture = await Assets.load(Background);

      const background = new TilingSprite({
        texture: bgTexture,
        width: app.screen.width,
        height: app.screen.height,
      });

      app.stage.addChildAt(background, 0);

      // — Mouse tracking —
      app.stage.eventMode = "static";
      app.stage.hitArea = app.screen;
      app.stage.on("pointermove", (e) => {
        mouse.x = e.global.x;
        mouse.y = e.global.y;
      });

      // — Player —

      const player = new Container();

      const body = new Graphics();
      body.circle(0, 0, PLAYER_RADIUS);
      body.fill(0x4a90e2);
      player.addChild(body);
      player.x = app.screen.width / 2;
      player.y = app.screen.height / 2;
      // choose texture based on heroIndex
      let texture = HeroOne;
      if (heroIdnex === 2) texture = HeroTwo;
      if (heroIdnex === 3) texture = HeroThree;

      const loadedTexture = await Assets.load(texture);
      const playerSprite = new Sprite(loadedTexture);

      playerSprite.anchor.set(0.5);
      playerSprite.width = PLAYER_RADIUS * 2;
      playerSprite.height = PLAYER_RADIUS * 2;
      playerSprite.x = 0;
      playerSprite.y = 0;

      // add sprite ON TOP of circle
      player.addChild(playerSprite);

      app.stage.addChild(player);

      // — Helpers —
      const dist = (ax: number, ay: number, bx: number, by: number) =>
        Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);

      const spawnEnemy = async () => {
        if (gameOver) return;

        const edge = Math.floor(Math.random() * 4); // 0 top 1 right 2 bottom 3 left
        let x = 0;
        let y = 0;

        if (edge === 0) {
          x = Math.random() * app.screen.width;
          y = -ENEMY_RADIUS;
        }
        if (edge === 1) {
          x = app.screen.width + ENEMY_RADIUS;
          y = Math.random() * app.screen.height;
        }
        if (edge === 2) {
          x = Math.random() * app.screen.width;
          y = app.screen.height + ENEMY_RADIUS;
        }
        if (edge === 3) {
          x = -ENEMY_RADIUS;
          y = Math.random() * app.screen.height;
        }

        const enemyContainer = new Container();

        // keep circle for hitbox (optional: hide it later)
        const body = new Graphics();
        body.circle(0, 0, ENEMY_RADIUS);
        body.fill(0xe24a4a);
        enemyContainer.addChild(body);

        // load sprite
        const enemyTexture = await Assets.load(Zombie);
        const enemySprite = new Sprite(enemyTexture);

        enemySprite.anchor.set(0.5);
        enemySprite.width = ENEMY_RADIUS * 2;
        enemySprite.height = ENEMY_RADIUS * 2;

        enemyContainer.addChild(enemySprite);

        enemyContainer.x = x;
        enemyContainer.y = y;

        app.stage.addChild(enemyContainer);
        enemies.push(enemyContainer);
      };

      spawnTimer = setInterval(spawnEnemy, SPAWN_INTERVAL);

      // — Shoot on space —
      const onSpace = (e: KeyboardEvent) => {
        if (e.code !== "Space" || gameOver) return;
        e.preventDefault();

        const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        const gfx = new Graphics();
        gfx.moveTo(0, 0);
        gfx.lineTo(BULLET_LENGTH, 0);
        gfx.stroke({ width: 3, color: 0xffd700 });
        gfx.x = player.x;
        gfx.y = player.y;
        gfx.rotation = angle;

        app.stage.addChild(gfx);
        bullets.push({
          gfx,
          vx: Math.cos(angle) * BULLET_SPEED,
          vy: Math.sin(angle) * BULLET_SPEED,
        });
      };

      window.addEventListener("keydown", onSpace);

      // — Ticker —
      app.ticker.add(() => {
        if (gameOver) return;

        // Player movement
        let dx = 0;
        let dy = 0;
        if (keys["ArrowLeft"] || keys["KeyA"]) dx -= 1;
        if (keys["ArrowRight"] || keys["KeyD"]) dx += 1;
        if (keys["ArrowUp"] || keys["KeyW"]) dy -= 1;
        if (keys["ArrowDown"] || keys["KeyS"]) dy += 1;
        if (dx !== 0 && dy !== 0) {
          dx *= 0.707;
          dy *= 0.707;
        }

        player.x += dx * SPEED;
        player.y += dy * SPEED;
        player.x = Math.max(
          PLAYER_RADIUS,
          Math.min(app.screen.width - PLAYER_RADIUS, player.x),
        );
        player.y = Math.max(
          PLAYER_RADIUS,
          Math.min(app.screen.height - PLAYER_RADIUS, player.y),
        );
        player.rotation = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        background.tilePosition.x += 0.05;
        background.tilePosition.y += 0.05;
        // Move enemies toward player
        for (let i = enemies.length - 1; i >= 0; i--) {
          const enemy = enemies[i];
          const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
          enemy.x += Math.cos(angle) * ENEMY_SPEED;
          enemy.y += Math.sin(angle) * ENEMY_SPEED;

          // Enemy hits player → game over
          if (
            dist(enemy.x, enemy.y, player.x, player.y) <
            PLAYER_RADIUS + ENEMY_RADIUS
          ) {
            gameOver = true;
            if (spawnTimer) clearInterval(spawnTimer);
            navigate("/game-over");
            // later: set a React state here to show a game over screen
            return;
          }
        }

        // Move bullets + check collisions
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.gfx.x += b.vx;
          b.gfx.y += b.vy;

          // Cull off-screen bullets
          if (
            b.gfx.x < 0 ||
            b.gfx.x > app.screen.width ||
            b.gfx.y < 0 ||
            b.gfx.y > app.screen.height
          ) {
            app.stage.removeChild(b.gfx);
            b.gfx.destroy();
            bullets.splice(i, 1);
            continue;
          }

          // Bullet hits enemy
          for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (dist(b.gfx.x, b.gfx.y, enemy.x, enemy.y) < ENEMY_RADIUS) {
              // Remove bullet
              app.stage.removeChild(b.gfx);
              b.gfx.destroy();
              bullets.splice(i, 1);

              // Remove enemy
              app.stage.removeChild(enemy);
              enemy.destroy();
              enemies.splice(j, 1);

              // Score
              dispatch(increment());

              break; // bullet is gone, stop checking enemies
            }
          }
        }
      });

      return () => window.removeEventListener("keydown", onSpace);
    })();

    return () => {
      mounted = false;
      if (spawnTimer) clearInterval(spawnTimer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      if (appRef.current) {
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
