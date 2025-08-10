"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Song = {
  song_id: number;
  title: string;
  position: number;
};

type SetlistProps = {
  eventId: number;
};

export default function Setlist({ eventId }: SetlistProps) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId) return;
  
    setLoading(true);
    setError(null);
  
    async function fetchSetlist() {
      try {
        const { data, error } = await supabase.rpc("get_setlist_by_event", { p_event_id: eventId });
        if (error) {
          setError(error.message);
          setSongs([]);
        } else if (data && data.length > 0) {
          setSongs(data[0].setlist || []);
        } else {
          setSongs([]);
        }
      } catch (e: any) {
        setError(e.message);
        setSongs([]);
      } finally {
        setLoading(false);
      }
    }
  
    fetchSetlist();
  }, [eventId]);
  

  if (loading) return <p>読み込み中...</p>;
  if (error) return <p className="text-red-600">エラー: {error}</p>;
  if (songs.length === 0) return <p>セットリストがありません。</p>;

  return (
    <div className="p-4 bg-gray-50 rounded-md shadow-inner mt-4">
      <h3 className="text-lg font-semibold mb-2">セットリスト🎸</h3>
      <ol className="list-decimal list-inside space-y-1">
        {songs.map((song) => (
          <li key={song.song_id}>
            <span style={{ color: "red", fontWeight:"bold"}}>{song.title}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
