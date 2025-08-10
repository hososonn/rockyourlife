// src/pages/api/test-token.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getAccessToken } from '../../lib/spotifyAuth'; // 自分のlibフォルダに合わせて！

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const token = await getAccessToken();
    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ error: 'トークン取得に失敗しました' });
  }
}
