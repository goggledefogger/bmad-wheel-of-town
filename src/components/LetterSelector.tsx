"use client";

import { Button } from "@/components/ui/button";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

type LetterSelectorProps = {
  onSelect: (letter: string) => void;
  disabledLetters: string[];
};

export function LetterSelector({ onSelect, disabledLetters }: LetterSelectorProps) {
  return (
    <div className="grid grid-cols-9 gap-2">
      {alphabet.map((letter) => (
        <Button
          key={letter}
          variant="outline"
          size="sm"
          onClick={() => onSelect(letter)}
          disabled={disabledLetters.includes(letter)}
          className={`uppercase ${disabledLetters.includes(letter) ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {letter}
        </Button>
      ))}
    </div>
  );
}
