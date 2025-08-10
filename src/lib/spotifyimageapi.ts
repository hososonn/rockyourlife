import { getAccessToken } from "./spotifyAuth";

export async function fetchArtistImageUrl(artistId: string): Promise<string | null> {
  try {
    const token = await getAccessToken();

    const res = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      console.error(`Failed to fetch artist data: ${res.status} ${res.statusText}`);
      return null;
    }

    const data = await res.json();

    if (data.images && data.images.length > 0) {
      // 一番大きい画像URLを返す
      return data.images[0].url;
    }

    return null;
  } catch (error) {
    console.error('Error fetching artist image:', error);
    return null;
  }
}
