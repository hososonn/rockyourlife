// app/[id]/page.tsx

import TopBar from '../../../components/topbar';
import ArtistDescription from '../../../components/ArtistDescription';
import LiveListWithMap from '../../../components/LiveListWithMap';  // これをクライアントコンポーネント化してまとめる
import { supabase } from '../../../lib/supabaseClient';
import Footer from "../../../components/footer";

type Props = {
  params: { id: string }
}


export default async function App({ params }: Props) {
  const { data, error } = await supabase
    .from('artists')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !data) {
    return <p>アーティストが見つかりませんでした</p>;
  }

  const res = await fetch(`http://127.0.0.1:3000/api/test-image?id=${data.spotify_id}`);
  const json = await res.json();
  const imageurl = json.imageUrl || '';

  const { data: eventsdata, error: eventserror } = await supabase
    .rpc('get_events_with_venue', { p_artist_id: params.id });

  if (eventserror) {
    return <p>ライブ情報の取得に失敗しました</p>;
  }

  // 今日から2ヶ月後の日付を計算
const now = new Date();
const twoMonthsLater = new Date();
twoMonthsLater.setMonth(now.getMonth() + 10);

// 2ヶ月以内のライブにフィルター
const filteredEvents = (eventsdata ?? []).filter((event: any) => {
  const eventDate = new Date(event.datetime);
  return eventDate >= now && eventDate <= twoMonthsLater;
});


  return (
    <div className='bg-gray-200 min-h-screen'>
      <TopBar />
      <ArtistDescription
        id={data.id}
        name={data.artistname}
        imageurl={imageurl}
        officialSiteUrl={data.official_site_url}
      />
      {/* 下記コンポーネントに全て状態管理を任せる */}
      <LiveListWithMap lives={eventsdata ?? []} filteredlives={filteredEvents}/>
      <Footer />
    </div>
  );
}

