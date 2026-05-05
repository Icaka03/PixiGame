import { useState } from "react";
import { Link } from "react-router-dom";
import HeroOne from "../assets/HeroOne.png";
import HeroTwo from "../assets/HeroTwo.png";
import HeroThree from "../assets/HeroThree.png";
import { useAppDispatch } from "../utils/hooks";
import { setName, setHero } from "../store/Userslice";

const heroes = [
  { id: 1, img: HeroOne, label: "Hero I" },
  { id: 2, img: HeroTwo, label: "Hero II" },
  { id: 3, img: HeroThree, label: "Hero III" },
];

export default function Home() {
  const dispatch = useAppDispatch();
  const [name, setNameLocal] = useState("");
  const [selectedHero, setSelectedHero] = useState<number | null>(null);
  const [error, setError] = useState("");

  const handleStart = () => {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (selectedHero === null) {
      setError("Please select a hero.");
      return;
    }
    dispatch(setName(name.trim()));
    dispatch(setHero(selectedHero));
  };

  return (
    <div className="flex items-center justify-center w-full h-screen">
      <div className="flex flex-col items-center justify-center gap-6 w-275 h-152 rounded-2xl bg-[#2c2c2a]">
        <h1 className="text-[#c6613f] font-black text-6xl tracking-widest">
          HERO SHOOTER
        </h1>
        {/* Name input */}
        <div className="flex flex-col gap-1 w-70">
          <label className="text-white text-lg font-medium">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setNameLocal(e.target.value);
              setError("");
            }}
            placeholder="Enter your name"
            className="bg-transparent border border-white/30 rounded-lg px-6 py-2 text-white placeholder-white/40 focus:outline-none focus:border-white/70 transition"
          />
        </div>

        {/* Hero selection */}
        <div className="flex gap-4">
          {heroes.map((hero) => (
            <button
              key={hero.id}
              onClick={() => {
                setSelectedHero(hero.id);
                setError("");
              }}
              className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition cursor-pointer ${
                selectedHero === hero.id
                  ? "border-[#c6613f]"
                  : "border-transparent"
              }`}
            >
              <img
                src={hero.img}
                alt={hero.label}
                className="w-16 h-16 object-contain"
              />
              <span className="text-white/60 text-nm">{hero.label}</span>
            </button>
          ))}
        </div>

        {/* Error */}
        {error && <p className="text-red-400 text-nm">{error}</p>}

        {/* Start button */}
        {name.trim() && selectedHero !== null ? (
          <Link to="/instructions" onClick={handleStart}>
            <button className="px-11 py-3 rounded-lg text-white text-[20px] font-semibold transition hover:opacity-90 active:scale-95 cursor-pointer bg-[#c6613f]">
              Start Game
            </button>
          </Link>
        ) : (
          <button
            onClick={handleStart}
            className="px-11 py-3 rounded-lg text-white text-[20px] font-semibold transition hover:opacity-90 active:scale-95 cursor-pointer bg-[#c6613f]"
          >
            Start Game
          </button>
        )}
      </div>
    </div>
  );
}
