'use client'

import { useState, useEffect } from 'react'
import { supabase2 } from "../lib/supabaseClient";
import { Heart } from 'lucide-react' // 例：react-featherのHeartアイコン
import Link from 'next/link'

type Props = {
  artistId: number
}

export default function FavoriteButton({ artistId }: Props) {
  const [userId, setUserId] = useState<string | null>(null)
  const [isFavorited, setIsFavorited] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showLoginMessage, setShowLoginMessage] = useState(false)

  useEffect(() => {
    supabase2.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id)
      } else {
        setUserId(null)
      }
    })
  }, [])

  useEffect(() => {
    if (!userId) return
    const fetchFavorite = async () => {
      const { data, error } = await supabase2
        .from('user_favorites')
        .select('*')
        .eq('user_id', userId)
        .eq('artist_id', artistId)
        .single()
      setIsFavorited(!!data)
      setLoading(false)
    }
    fetchFavorite()
  }, [userId, artistId])

  const toggleFavorite = async () => {
    if (!userId) {
        setShowLoginMessage(true)
      return
    }
    setLoading(true)

    if (isFavorited) {
      const { error } = await supabase2
        .from('user_favorites')
        .delete()
        .eq('user_id', userId)
        .eq('artist_id', artistId)
      if (!error) setIsFavorited(false)
    } else {
      const { error } = await supabase2.from('user_favorites').insert({
        user_id: userId,
        artist_id: artistId,
      })
      if (!error) setIsFavorited(true)
    }
    setLoading(false)
  }

  if (loading) return <button disabled>読み込み中...</button>

  return (
    <div>
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`p-2 rounded-full border transition ${
        isFavorited ? 'bg-red-100 text-red-600' : 'bg-white text-gray-600 hover:text-red-500'
      }`}
      aria-label={isFavorited ? 'お気に入りから削除' : 'お気に入りに追加'}
    >
      <Heart size={28} fill={isFavorited ? 'currentColor' : 'none'} />
    </button>
    {showLoginMessage && (
        <p className="mt-2 text-sm text-gray-600">
          お気に入り機能を使うにはログインしてください
          <Link href="/login" className="text-red-600 underline ml-1">
            ログインはこちら←
          </Link>
        </p>
      )}
      </div>
  )
}
