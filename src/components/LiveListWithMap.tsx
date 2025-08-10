// components/LiveListWithMap.tsx
"use client";

import { useState } from "react";
import LiveList from "./livemenu";  // LiveListはuse client付きの状態ありコンポーネント
import MyMap from "./maps";         // MyMapもuse client

type Live = {
  id: number;
  name: string;
  datetime: string;
  venues: {
    name: string;
    address: string;
  };
};

type Props = {
  lives: Live[];
  filteredlives:Live[];
};


export default function LiveListWithMap({ lives ,filteredlives }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <div className="flex flex-col md:flex-row gap-6 max-w-7xl mx-auto">
      <div className="flex-1">
        <LiveList lives={lives} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      <div className="flex-1 bg-white p-6 rounded-2xl shadow-md mt-10">
        <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">📍 ライブ予定会場マップ</h2>
        <div className="w-full h-[1000px] rounded-xl overflow-hidden shadow-inner">
          <MyMap lives={filteredlives} selectedId={selectedId} />
        </div>
      </div>
    </div>
  );
}
