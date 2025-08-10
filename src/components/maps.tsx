import { useState, useEffect, useRef } from "react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "1000px",
  borderRadius: "1rem",
};

type Lives = {
    id: number;
    name: string;
    datetime: string;
    venues: {
      name: string;
      address: string;
    };
  };

type Props = {
  lives:Lives[];
  selectedId: number | null;
};

type LocationWithId = {
    id: number;
    lat: number;
    lng: number;
  };

const center = { lat: 39.4161, lng: 137.0364 };

export default function MyMap({ lives,selectedId}: Props) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const [locations, setLocations] = useState<LocationWithId[]>([]);
  const mapRef = useRef<google.maps.Map | null>(null);

  // ジオコーディングで住所を緯度経度に変換
  useEffect(() => {
    async function fetchAllCoordinates() {
      const results = await Promise.all(
        lives.map(async (live) => {
          const res = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
              live.venues.address
            )}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
          );
          const data = await res.json();
          if (data.results && data.results[0]) {
            return {
              id: live.id,  // 元のライブIDをセット（lives配列が必要）
              lat: data.results[0].geometry.location.lat,
              lng: data.results[0].geometry.location.lng,
            }
          } else {
            console.warn("住所が見つかりませんでした:", live.venues.address);
            return null;
          }
        })
      );

      // nullは除外してセット
      setLocations(results.filter((loc): loc is LocationWithId => loc !== null));
    }

    fetchAllCoordinates();
  }, [lives]);

  if (!isLoaded) return <div>Loading Map...</div>;
  if (locations.length === 0) return <div>住所を読み込み中...</div>;

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center} // とりあえず最初の場所
      zoom={6}            // 適当な初期ズーム
    >
      {locations.map((loc) => (
        <Marker key={loc.id} position={loc} 
        icon={{
            url:
              loc.id === selectedId
                ? "http://maps.google.com/mapfiles/ms/icons/red-dot.png"  // 選択中は赤
                : "http://maps.google.com/mapfiles/ms/icons/blue-dot.png", // 通常は青/>
        }}
        animation={
            loc.id === selectedId
              ? window.google.maps.Animation.BOUNCE
              : undefined
          }
        />
      ))}
    </GoogleMap>
  );
}

