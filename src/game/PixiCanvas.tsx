import { useEffect, useRef } from "react";
import {
  Application,
  Graphics,
  Sprite,
  Container,
  Assets,
  TilingSprite,
} from "pixi.js";
// removed: import "pixi.js"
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
const SPAWN_INTERVAL = 700;

export default function PixiCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const appRef = useRef<Application | null>(null);

  const heroIdnex = useAppSelector((state) => state.user.hero);
  const dispatch = useAppDispatch();

  useEffect(() => {
    let mounted = true;
    let cancelled = false;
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

      if (cancelled || !mounted) {
        app.destroy(true, { children: true });
        return;
      }

      // devtools only in dev — this is what breaks Vercel in prod
      if (import.meta.env.DEV) {
        const { initDevtools } = await import("@pixi/devtools");
        initDevtools({ app });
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

      let heroTexturePath = HeroOne;
      if (heroIdnex === 2) heroTexturePath = HeroTwo;
      if (heroIdnex === 3) heroTexturePath = HeroThree;

      const loadedTexture = await Assets.load(heroTexturePath);
      const playerSprite = new Sprite(loadedTexture);
      playerSprite.anchor.set(0.5);
      playerSprite.width = PLAYER_RADIUS * 2;
      playerSprite.height = PLAYER_RADIUS * 2;
      player.addChild(playerSprite);
      app.stage.addChild(player);

      // — Helpers —
      const dist = (ax: number, ay: number, bx: number, by: number) =>
        Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);

      // pre-load zombie texture once, reuse for all enemies
      const zombieTexture = await Assets.load(Zombie);

      const spawnEnemy = () => {
        if (gameOver) return;

        const edge = Math.floor(Math.random() * 4);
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

        const enemyBody = new Graphics();
        enemyBody.circle(0, 0, ENEMY_RADIUS);
        enemyBody.fill(0xe24a4a);
        enemyContainer.addChild(enemyBody);

        const enemySprite = new Sprite(zombieTexture); // reuse loaded texture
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

        for (let i = enemies.length - 1; i >= 0; i--) {
          const enemy = enemies[i];
          const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
          enemy.x += Math.cos(angle) * ENEMY_SPEED;
          enemy.y += Math.sin(angle) * ENEMY_SPEED;

          if (
            dist(enemy.x, enemy.y, player.x, player.y) <
            PLAYER_RADIUS + ENEMY_RADIUS
          ) {
            gameOver = true;
            if (spawnTimer) clearInterval(spawnTimer);
            navigate("/game-over");
            return;
          }
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.gfx.x += b.vx;
          b.gfx.y += b.vy;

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

          for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (dist(b.gfx.x, b.gfx.y, enemy.x, enemy.y) < ENEMY_RADIUS) {
              app.stage.removeChild(b.gfx);
              b.gfx.destroy();
              bullets.splice(i, 1);
              app.stage.removeChild(enemy);
              enemy.destroy();
              enemies.splice(j, 1);
              dispatch(increment());
              break;
            }
          }
        }
      });

      // return inner cleanup for onSpace
      return () => window.removeEventListener("keydown", onSpace);
    })();

    return () => {
      cancelled = true;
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
