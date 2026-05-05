import { Link } from "react-router-dom";

export default function Instructions() {
  return (
    <div className="flex items-center justify-center w-full h-screen">
      <div className="flex flex-col items-center justify-center gap-8 w-275 h-152 rounded-2xl bg-[#2c2c2a]">
        <h1 className="text-6xl font-black text-[#c6613f] tracking-widest">
          HOW TO PLAY
        </h1>

        <div className="flex flex-col items-center gap-5 text-white">
          <div className="flex flex-col items-center gap-1">
            <p className="text-white/40 text-xs uppercase tracking-widest font-semibold">
              Movement
            </p>
            <p className="text-xl font-medium">
              Arrow keys or{" "}
              <span className="inline-flex gap-1">
                {["W", "A", "S", "D"].map((k) => (
                  <kbd
                    key={k}
                    className="px-2 py-1 rounded-md bg-white/10 border border-white/20 text-sm font-mono font-bold"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </p>
          </div>

          <div className="w-48 h-px bg-white/10" />

          <div className="flex flex-col items-center gap-1">
            <p className="text-white/40 text-xs uppercase tracking-widest font-semibold">
              Shoot
            </p>
            <p className="text-xl font-medium">
              Aim with your{" "}
              <span className="text-[#c6613f] font-bold">mouse</span> and press{" "}
              <kbd className="px-3 py-1 rounded-md bg-white/10 border border-white/20 text-sm font-mono font-bold">
                SPACE
              </kbd>
            </p>
          </div>

          <div className="w-48 h-px bg-white/10" />

          <div className="flex flex-col items-center gap-1">
            <p className="text-white/40 text-xs uppercase tracking-widest font-semibold">
              Goal
            </p>
            <p className="text-xl font-medium">
              Shoot the{" "}
              <span className="text-[#e63946] font-bold">red enemies</span>{" "}
              before they reach you
            </p>
          </div>
        </div>

        <Link to="/game">
          <button className="px-10 py-3 rounded-lg text-white font-semibold text-lg bg-[#c6613f] hover:opacity-90 active:scale-95 transition cursor-pointer">
            Start
          </button>
        </Link>
      </div>
    </div>
  );
}
