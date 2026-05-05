import { Link } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../utils/hooks";
import { reset } from "../store/Scoreslice";

export default function GameOver() {
  const dispatch = useAppDispatch();
  const score = useAppSelector((state) => state.counter.value);
  const streak = score / 10;
  const userName = useAppSelector((state) => state.user.name);

  return (
    <div className="flex items-center justify-center w-full h-screen">
      <div className="flex flex-col items-center justify-center gap-8 w-275 h-152 rounded-2xl bg-[#2c2c2a]">
        <h1 className="text-6xl font-black text-[#c6613f] tracking-widest">
          GAME OVER
        </h1>

        <div className="flex flex-col items-center gap-2 text-white">
          <p className="text-2xl font-semibold">{userName}</p>
          <p className="text-lg text-white/60">
            Score: <span className="text-white font-bold">{score}</span>
          </p>
          <p className="text-lg text-white/60">
            Streak: <span className="text-white font-bold">{streak}</span>
          </p>
        </div>

        <Link to="/" onClick={() => dispatch(reset())}>
          <button className="px-10 py-3 rounded-lg text-white font-semibold text-lg bg-[#c6613f] hover:opacity-90 active:scale-95 transition cursor-pointer">
            Start Again
          </button>
        </Link>
      </div>
    </div>
  );
}
