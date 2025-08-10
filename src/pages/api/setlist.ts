// /pages/api/setlist.ts
import { supabase } from "@/lib/supabaseClient";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const eventId = Number(req.query.event_id);

  if (!eventId) {
    return res.status(400).json({ error: "event_id is required" });
  }

  const { data, error } = await supabase.rpc('get_setlist_by_event', { p_event_id: eventId });

  if (error) {
    console.error("Supabase RPC エラー:", error);
    return res.status(500).json({ error: "Failed to fetch setlist" });
  }

  // dataは配列で返ってくるので、1件だけの想定なら先頭を返すなど
  if (!data || data.length === 0) {
    return res.status(404).json({ error: "Setlist not found" });
  }

  // data[0].setlist に曲リストのJSONが入っている想定
  return res.status(200).json(data[0].setlist);
}

