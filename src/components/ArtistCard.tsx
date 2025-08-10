import ArtistImage from './image';
import Link from 'next/link';

type Artist = {
  name: string;
  artistid: string;
};

export default function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <Link href={`/artists/1`}>
      <div className="flex flex-col items-center space-y-2">
        <div className="w-24 h-24 overflow-hidden rounded-lg">
          <ArtistImage artistId={artist.artistid} />
        </div>
        <span className="text-white text-base z-1 font-bold whitespace-normal break-words">{artist.name}</span>
      </div>
    </Link>
  );
}
