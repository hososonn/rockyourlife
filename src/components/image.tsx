import { useEffect, useState } from 'react';

type Props = {
  artistId: string;
};

export default function ArtistImage({ artistId }: Props) {
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    fetch(`/api/test-image?id=${artistId}`)
      .then(res => res.json())
      .then(data => setImageUrl(data.imageUrl));
  }, [artistId]);

  return imageUrl ? (
    <img src={imageUrl} alt="Artist" style={{ maxWidth: '100%' }} />
  ) : null;
}

