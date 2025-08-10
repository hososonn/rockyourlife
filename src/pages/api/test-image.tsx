// src/pages/api/artist-image.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { fetchArtistImageUrl } from '../../lib/spotifyimageapi';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (typeof id !== 'string') {
    res.status(400).json({ error: 'アーティストIDが必要です' });
    return;
  }

  try {
    const imageUrl = await fetchArtistImageUrl(id);
    res.status(200).json({ imageUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message || '画像取得エラー' });
  }
}
