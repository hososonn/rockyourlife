
const clientId = process.env.SPOTIFY_CLIENT_ID!;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;
console.log('Spotify Client ID:', process.env.SPOTIFY_CLIENT_ID);
let cachedToken: string | null = null;       // 取得済みのトークンを保存
let tokenExpiresAt = 0;                       // トークンの有効期限（UNIXタイムミリ秒）

export async function getAccessToken(): Promise<string> {
  const now = Date.now();

  if (cachedToken && now < tokenExpiresAt) {
    // キャッシュのトークンがまだ有効なら使う
    return cachedToken;
  }

  // トークン取得リクエスト（SpotifyのAPIにPOST）
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization:
        'Basic ' + Buffer.from(clientId + ':' + clientSecret).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    throw new Error('Failed to get Spotify access token');
  }

  const data = await response.json();

  // 新しいトークンを保存し、有効期限をセット
  cachedToken = data.access_token;
  tokenExpiresAt = now + (data.expires_in - 60) * 1000; // 60秒マージンを引く

  return cachedToken!;
}
