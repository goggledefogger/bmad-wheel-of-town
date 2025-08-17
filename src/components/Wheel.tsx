"use client";

import { useState } from "react";

const segments = [
  { value: 500, color: "bg-green-500" },
  { value: 100, color: "bg-red-500" },
  { value: 900, color: "bg-blue-500" },
  { value: 250, color: "bg-yellow-500" },
  { value: "BANKRUPT", color: "bg-gray-800 text-white" },
  { value: 600, color: "bg-purple-500" },
  { value: 300, color: "bg-indigo-500" },
  { value: 700, color: "bg-pink-500" },
];

export function Wheel({ onSpinEnd }: { onSpinEnd: (value: number | "BANKRUPT") => void }) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    const newRotation = rotation + Math.floor(Math.random() * 360) + 1800; // Spin multiple times
    setRotation(newRotation);
    setTimeout(() => {
      setSpinning(false);
      const segmentIndex = Math.floor((newRotation % 360) / (360 / segments.length));
      onSpinEnd(segments[segmentIndex].value);
    }, 4000); // Corresponds to the transition duration
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative w-64 h-64 rounded-full border-4 border-gray-800 overflow-hidden transition-transform duration-4000 ease-out"
        style={{ transform: `rotate(${rotation}deg)` }}
        onClick={spinWheel}
      >
        {segments.map((segment, index) => (
          <div
            key={index}
            className={`absolute w-1/2 h-1/2 origin-bottom-right flex items-center justify-center ${segment.color}`}
            style={{
              transform: `rotate(${index * (360 / segments.length)}deg)`,
              clipPath: "polygon(0 0, 100% 0, 100% 100%)",
            }}
          >
            <span
              className="transform -rotate-45 text-lg font-bold"
            >
              {segment.value}
            </span>
          </div>
        ))}
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 border-gray-800"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-red-600"></div>
    </div>
  );
}
