import TopBar from '../../components/topbar';
import Userprofile from '../../components/Userprofile';
import FavoriteArtists from '../../components/FavoriteArtists';
import LiveRecords from '@/components/liverecord';
import Footer from "../../components/footer";

export default function Mypage(){
      return (
        <div className='bg-white min-h-screen'>
          <TopBar />
          <Userprofile />
          <FavoriteArtists />
          <LiveRecords />
          <Footer />
        </div>
      );
}
