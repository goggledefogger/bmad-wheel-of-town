"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Wheel } from "@/components/Wheel";
import { LetterSelector } from "@/components/LetterSelector";

type GameState = {
  id: string;
  masked: string;
  category: string;
  bank: number;
  total: number;
  status: "IN_PROGRESS"|"WON"|"LOST";
};

export default function Page() {
  const [game, setGame] = useState<GameState| null>(null);
  const [busy, setBusy] = useState(false);
  const [letter, setLetter] = useState("");
  const [solve, setSolve] = useState("");
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [spinResult, setSpinResult] = useState<number | "BANKRUPT" | null>(null);

  const handleSpinEnd = (value: number | "BANKRUPT") => {
    setSpinResult(value); // Store the result to display it
    if (value === "BANKRUPT") {
      setGame(prevGame => prevGame ? { ...prevGame, bank: 0 } : null);
    } else {
      setGame(prevGame => prevGame ? { ...prevGame, bank: prevGame.bank + value } : null);
    }
  };

  async function startNew() {
    setBusy(true);
    const res = await fetch("/api/game/new", { method: "POST" });
    const data = await res.json();
    setGame(data);
    setBusy(false);
  }

  async function spin() {
    if (!game) return;
    setBusy(true);
    const res = await fetch("/api/game/spin", { method: "POST" });
    const data = await res.json();
    // alert("Spin: " + data.outcome); // Removed alert to allow animation to be seen
    setGame(data.game);
    setBusy(false);
  }

  async function guessLetter(selectedLetter: string) {
    if (!game) return;
    setBusy(true);
    const res = await fetch("/api/game/guess", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ letter: selectedLetter }),
    });
    const data = await res.json();
    setGame(data.game);
    setGuessedLetters([...guessedLetters, selectedLetter]);
    setBusy(false);
  }

  async function solvePuzzle() {
    if (!game || !solve) return;
    setBusy(true);
    const res = await fetch("/api/game/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guess: solve }),
    });
    const data = await res.json();
    setGame(data.game);
    setSolve("");
    setBusy(false);
  }

  useEffect(() => { startNew(); }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Wheel of Fortune (v1)</h1>
      <div className="text-sm opacity-70">Category: {game?.category ?? "—"}</div>

      <Wheel onSpinEnd={handleSpinEnd} />

      {spinResult !== null && (
        <div className="text-center text-lg font-semibold">
          {spinResult === "BANKRUPT" ? "BANKRUPT!" : `You won $${spinResult}!`}
        </div>
      )}

      <Card>
        <CardContent className="p-6">
          <div className="font-mono text-3xl tracking-widest text-center">
            {game?.masked ?? ""}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button disabled={busy} onClick={startNew}>New Game</Button>
        <Button disabled={busy || !game} onClick={spin}>Spin</Button>
      </div>

      <LetterSelector onSelect={guessLetter} disabledLetters={guessedLetters} />

      <div className="flex items-center gap-2">
        <Input placeholder="Solve the puzzle" value={solve}
               onChange={(e) => setSolve(e.target.value)} />
        <Button disabled={busy || !solve} onClick={solvePuzzle}>Solve</Button>
      </div>

      <div className="text-sm flex gap-6">
        <span>Bank: <b>${game?.bank ?? 0}</b></span>
        <span>Total: <b>${game?.total ?? 0}</b></span>
        <span>Status: <b>{game?.status ?? "—"}</b></span>
      </div>
    </div>
  );
}
