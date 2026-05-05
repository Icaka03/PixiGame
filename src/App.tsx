import { BrowserRouter, Routes, Route } from "react-router-dom";
import GamePage from "./pages/GamePage";
import Home from "./pages/Home";
import GameOver from "./pages/GameOver";
import Instructions from "./pages/Instructions";
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/game" element={<GamePage />} />
        <Route path="/" element={<Home />} />
        <Route path="/game-over" element={<GameOver />} />
        <Route path="/instructions" element={<Instructions />} />
      </Routes>
    </BrowserRouter>
  );
}
