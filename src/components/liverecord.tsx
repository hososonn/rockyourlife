'use client'

import { useEffect, useState } from "react";
import { supabase2 } from "../lib/supabaseClient";
import { useSupabaseUser } from "../hooks/useSupabaseUser";
import LiveRecordCard from "../components/LiveRecordCard";

type LiveRecord = {
  event_id: number;
  event_name: string;
  event_datetime: string;
  artist_id: number;
  artist_name: string;
  venue_id: number;
  venue_name: string;
  // 必要なら他のカラムも追加
};

type LiveSetlist = {
    song_title: string;
    song_order: number;
    event_id: number;
}

export default function LiveRecords() {
  const user = useSupabaseUser();
  const [records, setRecords] = useState<any[]>([]);
  const [events, setevents] = useState<LiveRecord[]>([]);
  const [setlists, setsetlists] = useState<LiveSetlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandAll, setExpandAll] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchRecords = async () => {
      setLoading(true);

      const { data: records, error: records_error } = await supabase2
        .from("liverecords")
        .select("*")
        .eq("user_id", user.id);

      if (records_error) {
        console.error("recordsデータ取得エラー:", records_error.message);
      }

      if (!records || records.length === 0) {
        console.error("ライブデータが見つかりません");
        setLoading(false);
        return;
      }

      setRecords(records);


      const eventIds = records.map(r => r.event_id);

      const {data: events, error: events_error} = await supabase2
       .rpc("get_event_details_basic",{event_id_input: eventIds});

       if (events_error){
        console.error("セットリスト取得エラー:", events_error.message);
       } else {
        setevents(events || []);
       }

       const {data: setlists, error: setlists_error} = await supabase2
       .rpc("get_event_setlist",{event_id_input: eventIds});

       if (setlists_error){
        console.error("セットリスト取得エラー:", setlists_error.message);
       } else {
        setsetlists(setlists || []);
       }

      setLoading(false);
    };

    fetchRecords();
  }, [user]);

  if (loading) return <p>読み込み中...</p>;
  if (events.length === 0) return <p>まだライブ記録がありません。</p>;

  const today = new Date();

  const filteredSortedEvents = events
  .filter(event => new Date(event.event_datetime) < today)
  .sort((a, b) => new Date(b.event_datetime).getTime() - new Date(a.event_datetime).getTime());

  const upcomingEvents = events
  .filter(event => new Date(event.event_datetime) >= today)
  .sort((a, b) => new Date(a.event_datetime).getTime() - new Date(b.event_datetime).getTime()); // 昇順（近い順）

  const uniqueUpcomingEvents = Array.from(
    new Map(
      upcomingEvents.map((event) => [
        `${event.event_name}_${event.event_datetime}`, // ← ユニークなキー
        event,                                          // ← 値
      ])
    ).values()
  );
  


  return (
    <div className="text-center">
      <div className="flex items-center justify-between max-w-5xl mx-auto mt-10 mb-6 px-4">
      <h2 className="font-serif text-4xl font-bold gap-4 justify-center max-w-3xl mt-10 mb-10">
        LIVE SCHEDULE
      </h2>
      </div>

      {uniqueUpcomingEvents.length > 0 && (
        <div className="mb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {upcomingEvents.map((event) => {
              const matchedRecord = records.find(r => r.event_id === event.event_id);
              return (
                <LiveRecordCard
                  key={event.event_id}
                  event={event}
                  setlist={setlists.filter(s => s.event_id === event.event_id)}
                  imageUrl={matchedRecord?.photo_url}
                  expanded={expandAll}
                />
              );
            })}
          </div>
        </div>
      )}



      <div className="flex items-center justify-between max-w-5xl mx-auto mt-10 mb-6 px-4">
      <h2 className="font-serif text-4xl font-bold gap-4 justify-center max-w-3xl mt-10 mb-10">
        LIVE RECORDS
      </h2>
      <button
        onClick={() => setExpandAll((prev) => !prev)}
        className="px-4 py-2 bg-blue-500 text-white rounded font-bold hover:bg-blue-600 whitespace-nowrap"
      >
        {expandAll ? 'セットリストを閉じる' : 'セットリストを見る'}
      </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
        {filteredSortedEvents.map((event) => {
          const matchedRecord = records.find(r => r.event_id === event.event_id);
          return (
            <LiveRecordCard
              key={event.event_id}
              event={event}
              setlist={setlists.filter(s => s.event_id === event.event_id)}
              imageUrl={matchedRecord?.photo_url}
              expanded={expandAll} //
            />
          );
        })}
      </div>
    </div>    
  );
}  