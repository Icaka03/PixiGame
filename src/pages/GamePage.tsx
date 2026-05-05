import { useEffect, useRef } from "react";
import gsap from "gsap";
import PixiCanvas from "../game/PixiCanvas";
import { useAppSelector } from "../utils/hooks";

const heroThemes = [
  { name: "Deadpool", color: "#632610" },
  { name: "Daredevil", color: "#e63946" },
  { name: "Captain America", color: "#4a90e2" },
];

const streakColors = ["#ffd700", "#ff6b35", "#e63946", "#a855f7", "#22d3ee"];

export default function GamePage() {
  const score = useAppSelector((state) => state.counter.value);
  const heroIndex = useAppSelector((state) => state.user.hero);
  const userName = useAppSelector((state) => state.user.name);
  const getScoreColor = (score: number) => {
    if (score >= 200) return "#ff00ff";
    if (score >= 150) return "#ff6b35";
    if (score >= 100) return "#a855f7";
    if (score >= 50) return "#22d3ee";
    return "#ffffff";
  };
  const streak = score / 10;
  const hero = heroThemes[heroIndex - 1];
  const streakRef = useRef<HTMLParagraphElement>(null);
  const colorIndexRef = useRef(0);

  useEffect(() => {
    if (!streakRef.current || streak === 0) return;

    const el = streakRef.current;
    const color = streakColors[colorIndexRef.current % streakColors.length];
    colorIndexRef.current += 1;

    gsap.killTweensOf(el);

    gsap
      .timeline()
      .to(el, {
        scale: 1.6,
        color,
        duration: 0.2,
        ease: "back.out(2)",
      })
      .to(el, {
        scale: 1,
        color: "#ffffff",
        duration: 0.4,
        ease: "power2.out",
      });
  }, [streak]);

  return (
    <div>
      <div className="my-10">
        <h1
          className="text-center text-7xl font-black"
          style={{ color: hero?.color ?? "#ffffff" }}
        >
          HERO SHOOTER
        </h1>
      </div>

      <div className="w-275 mx-auto flex justify-between items-center text-white mb-3 px-4">
        <p
          ref={streakRef}
          className="font-bold text-2xl inline-block origin-center w-1/3 text-center"
          style={{ willChange: "transform, color" }}
        >
          {streak} streak
        </p>

        <p
          className="text-2xl font-semibold w-1/3 text-center transition-colors duration-500"
          style={{ color: getScoreColor(score) }}
        >
          {score} score
        </p>

        <p
          className="text-2xl font-semibold w-1/3 text-center"
          style={{ color: hero?.color ?? "#ffffff" }}
        >
          Hero: {hero?.name ?? "Unknown"}
        </p>
        <p className="text-2xl font-semibold w-1/3 text-center text-white">
          UserName: {userName}
        </p>
      </div>

      <div className="w-275 mx-auto h-152 border-2 border-white">
        <PixiCanvas />
      </div>
    </div>
  );
}
