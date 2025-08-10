'use client'

import { useEffect, useState } from 'react'
import { supabase2 } from '@/lib/supabaseClient'
import ArtistImage from '../components/image'


export default function FavoriteArtists() {
  const [favorites, setFavorites] = useState<string[]>([])
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const fetchFavorites = async () => {
      // ログインユーザーID取得
      const { data: { user } } = await supabase2.auth.getUser()
      if (!user) return

      setUserId(user.id)

      // お気に入りアーティストIDを取得
      const { data: favs, error } = await supabase2
        .from('user_favorites')
        .select('artists(spotify_id)')
        .eq('user_id', user.id)

      if (error) {
        console.error('取得エラー:', error)
        return
      }

      const spotifyIds = favs
        ?.map((item) => item.artists?.spotify_id)
        .filter((id): id is string => !!id) // nullを除外しつつ型ガード

        setFavorites(spotifyIds)

    }

    fetchFavorites()
  }, [])

  return (
    <div className="text-center">
      <h2 className="font-serif text-4xl font-bold gap-4 justify-center max-w-3xl mt-10 mb-10">FAVORITE BANDS</h2>
      <ul
        className="
          grid 
          grid-cols-5 
          gap-4 
          justify-center 
          max-w-5xl 
          mx-auto
        "
      >
        {favorites.map((spotifyId) => (
          <li key={spotifyId} className="flex justify-center">
            <div className="w-40 h-40 rounded-xl overflow-hidden shadow">
              <ArtistImage artistId={spotifyId} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
