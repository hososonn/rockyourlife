// pages/api/search.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from "@/lib/supabaseClient";

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
  const name = req.query.name;

  const { data, error } = await supabase
    .from("artists")
    .select("*")
    .ilike("artistname", `%${name}%`); // 部分一致検索（PostgreSQL互換）

  if (error) {
    return res.status(500).json({ error: "検索失敗" });
  }

  res.status(200).json(data); // [{ id, artistname, ... }]
}
