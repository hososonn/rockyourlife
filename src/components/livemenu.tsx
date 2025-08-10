"use client";

import { useState } from "react";
import { format } from "date-fns";
import Setlist from "../components/setlists";
import { useSupabaseUser } from '../hooks/useSupabaseUser';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Live = {
  id: number;
  name: string;
  datetime: string;
  venues: {
    name: string;
    address: string;
  };
};

type LiveListProps = {
  lives: Live[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export default function LiveList({ lives, selectedId, onSelect }: LiveListProps) {
  const [showUpcoming, setShowUpcoming] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null); // 🔑 追加
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const user = useSupabaseUser();
  const router = useRouter();

  const now = new Date();
  const filteredLives = lives.filter((live) => {
    const liveDate = new Date(live.datetime);
    return showUpcoming ? liveDate >= now : liveDate < now;
  });

  const sortedLives = showUpcoming
    ? filteredLives.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
    : filteredLives.sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime());

  const totalPages = Math.ceil(sortedLives.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedLives = sortedLives.slice(startIndex, startIndex + itemsPerPage);

  return (
    <section className="relative mt-10 max-w-5xl mx-auto p-4 rounded bg-white rounded-2xl shadow-md">
      <h1 className="text-2xl mb-6 text-gray-800" style={{ fontFamily: "slipknot", fontWeight: "bold" }}>
        Live Lists 
      </h1>

      <div className="flex space-x-4 mb-4">
        <button
          onClick={() => {
            setShowUpcoming(true);
            setCurrentPage(1);
          }}
          className={`px-4 py-2 -mb-px border-b-4 transition-colors duration-200 ${
            showUpcoming ? "border-red-600 text-red-600" : "border-transparent text-gray-500"
          }`}
        >
          近日予定
        </button>
        <button
          onClick={() => {
            setShowUpcoming(false);
            setCurrentPage(1);
          }}
          className={`px-4 py-2 -mb-px border-b-4 transition-colors duration-200 ${
            !showUpcoming ? "border-red-600 text-red-600" : "border-transparent text-gray-500"
          }`}
        >
          過去
        </button>
      </div>

      {sortedLives.length === 0 ? (
        <p className="text-gray-500">該当するライブがありません。</p>
      ) : (
        <>
          <ul className="space-y-3">
            {displayedLives.map((live) => {
              const isoStringLocal = live.datetime.replace(/([+-]\d{2}:\d{2}|Z)$/, '');
              const isExpanded = expandedId === live.id;
              const isSelected = selectedId === live.id;

              return (
                <li
                  key={live.id}
                  onClick={() => {
                    onSelect(live.id);
                    setExpandedId((prev) => (prev === live.id ? null : live.id));
                  }}
                  className={`border-b pb-4 rounded-lg px-2 transition-colors duration-150 cursor-pointer ${
                    isSelected ? "bg-green-100 border border-green-400 shadow-md" : "hover:bg-gray-100"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    {/* 左側：日付とタイトル */}
                    <div className="flex items-center">
                      <div className="flex flex-col items-center mr-4 w-12" style={{ fontFamily: "brico" }}>
                        <span className="text-sm text-gray-600">{format(isoStringLocal, "M月")}</span>
                        <span className="text-3xl font-bold text-red-600">{format(isoStringLocal, "d")}</span>
                        <span className="text-sm text-gray-600">{format(isoStringLocal, "yyyy")}</span>
                      </div>
                      <div>
                        <div className="text-xl" style={{ fontFamily: "brico" }}>
                          {live.name}
                        </div>
                        <div className="text-sm text-gray-600 truncate max-w-sm">
                          {live.venues.name} / {format(isoStringLocal, "HH:mm")}
                        </div>
                      </div>
                    </div>
                  
                    {/* 右側：ボタン */}
                    <div className="flex justify-end space-x-2 mt-10">
                      {!showUpcoming && (
                        <button
                          onClick={async (e) => {
                            e.stopPropagation()
                            
                            if (!user) {
                              alert("ログインしてください");
                              router.push('/login');
                              return;
                            }
                            
                            const { data, error } = await supabase
                            .from('liverecords')
                            .insert([
                              {
                                event_id: live.id,
                                user_id: user.id, // ← ここでログイン中のユーザーIDを使用
                                created_at: new Date().toISOString(),
                              },
                            ]);
                      
                          if (error) {
                            alert("エラーが発生しました：" + error.message);
                          } else {
                            alert(`ライブ「${live.name}」を記録しました`);
                          }
                          }}
                          className="px-1 py-1 bg-white-600 text-white rounded hover:scale-150 hover:bg-white-700 transition-transform duration-200 text-lg"
                        >
                          🖊️
                        </button>
                      )}
                    
                      {showUpcoming && (
                        <button
                          onClick={async (e) => {
                            e.stopPropagation()

                            if (!user) {
                              alert("ログインしてください");
                              router.push('/login');
                              return;
                            }
                            
                            const { data, error } = await supabase
                            .from('liverecords')
                            .insert([
                              {
                                event_id: live.id,
                                user_id: user.id, // ← ここでログイン中のユーザーIDを使用
                                created_at: new Date().toISOString(),
                              },
                            ]);
                      
                          if (error) {
                            alert("エラーが発生しました：" + error.message);
                          } else {
                            alert(`ライブ「${live.name}」を参戦予定に追加`)
                          }
                          }}
                          className="px-1 py-1 bg-white-600 text-white rounded hover:scale-150 hover:bg-white-700 transition-transform duration-200 text-lg"
                        >
                          🎟️
                        </button>
                      )}
                    </div>
                    </div>



                  {/* 👇 展開部分 */}
                  {isExpanded && !showUpcoming && (
                    <div className="mt-4 p-3 rounded bg-gray-50 border text-sm text-gray-700">
                      <p><strong>会場名:</strong> {live.venues.name}</p>
                      <p><strong>住所:</strong> {live.venues.address}</p>
                      <p><strong>日時:</strong> {format(isoStringLocal, "yyyy年M月d日 HH:mm")}</p>
                      <Setlist eventId={live.id} />
                      {/* 必要なら他の情報を追加 */}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {totalPages > 1 && (
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded-md border ${
                    currentPage === page
                      ? "bg-red-500 text-white border-red-500"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

