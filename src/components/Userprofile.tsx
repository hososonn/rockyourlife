'use client'

import { useEffect, useState, ChangeEvent } from 'react';
import { supabase2 } from '@/lib/supabaseClient';
import { Dialog } from '@headlessui/react';
import LogoutButton from '../components/logout';


export default function UserProfile() {
  const [user, setUser] = useState<any>(null)
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  
  // --- ▼ 改善点：新しいStateを追加 ---
  const [newAvatarFile, setNewAvatarFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null) // 画像プレビュー用URL
  const [isLoading, setIsLoading] = useState(false) // ローディング状態
  const [errorMessage, setErrorMessage] = useState('') // エラーメッセージ

  useEffect(() => {
    const fetchUser = async () => {
      const { data: authUser } = await supabase2.auth.getUser()
      if (authUser?.user) {
        const { data } = await supabase2
          .from('users')
          .select('username, avatar_url')
          .eq('id', authUser.user.id)
          .single()
        setUser(authUser.user)
        setUsername(data?.username || '')
        // --- ▼ 改善点：キャッシュ回避のため初期表示時もタイムスタンプを付与 ---
        if (data?.avatar_url) {
          setAvatarUrl(`${data.avatar_url}?t=${new Date().getTime()}`)
        }
      }
    }
    fetchUser()
  }, [])
  
  // --- 改善点：モーダルを開くときの処理 ---
  const openModal = () => {
    setIsOpen(true)
    setErrorMessage('') // エラーメッセージをリセット
  }
  
  // --- 改善点：モーダルを閉じるときの処理 ---
  const closeModal = () => {
    setIsOpen(false)
    setNewAvatarFile(null) // 選択したファイルをリセット
    setPreviewUrl(null)    // プレビューURLをリセット
  }

  // --- 改善点：「保存」ボタンが押された時の処理をここに集約 ---
  const handleUpdateProfile = async () => {
    if (!user) return

    setIsLoading(true)
    setErrorMessage('')

    try {
      let publicUrl = avatarUrl // 現在のURLをデフォルト値とする
      let updates: { username: string; avatar_url?: string } = { username }

      if (newAvatarFile) {
        const fileExt = newAvatarFile.name.split('.').pop()
        const fileName = `${user.id}.${fileExt}`
        const filePath = fileName

        const { error: uploadError } = await supabase2.storage
          .from('avatars')
          .upload(filePath, newAvatarFile, { upsert: true, contentType: newAvatarFile.type })

        if (uploadError) throw uploadError

        const { data } = supabase2.storage.from('avatars').getPublicUrl(filePath)
        
        // --- ▼ 改善点：キャッシュ回避のためURLにタイムスタンプを付与 ---
        const newUrlWithTimestamp = `${data.publicUrl}?t=${new Date().getTime()}`
        publicUrl = newUrlWithTimestamp
        updates.avatar_url = newUrlWithTimestamp // DBに保存するURLもタイムスタンプ付きに
      }

      const { error: updateError } = await supabase2
        .from('users')
        .update(updates)
        .eq('id', user.id)

      if (updateError) throw updateError

      setAvatarUrl(publicUrl)
      alert('プロフィールを更新しました！')
      closeModal()

    } catch (error: any) {
      setErrorMessage(error.message || 'エラーが発生しました')
    } finally {
      setIsLoading(false)
    }
  }

  // --- 改善点：ファイル選択時にプレビューURLを生成 ---
  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const heic2any = require('heic2any')
    const file = e.target.files?.[0];
    if (!file) return;
  
    const ext = file.name.split('.').pop()?.toLowerCase();
  
    if (ext === 'heic') {
      try {
        const converted = await heic2any({ blob: file, toType: 'image/jpeg' });
        // converted は Blob | Blob[] の可能性あり
  
        // Blob配列だったら先頭を使う
        const convertedBlob = Array.isArray(converted) ? converted[0] : converted;
  
        const convertedFile = new File(
          [convertedBlob],
          file.name.replace(/\.heic$/i, '.png'),
          { type: 'image/png' }
        );
  
        setNewAvatarFile(convertedFile);
        setPreviewUrl(URL.createObjectURL(convertedFile));
      } catch (error) {
        setErrorMessage('HEIC画像の変換に失敗しました');
      }
    } else {
      setNewAvatarFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };


  return (
    <div className="w-full bg-white shadow p-20">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-9">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-50 h-50 rounded-full object-cover" />
          ) : (
            <div className="w-24 h-24 bg-gray-300 rounded-full" />
          )}
          <p className="text-5xl font-bold flex flex-col">
            {username || 'ユーザー名未設定'}
            <span className='text-sm mt-5'>
              <LogoutButton />
            </span>
          </p>
        </div>
    
        <button
          onClick={openModal}
          className="text-sm bg-blue-600 text-white font-bold px-4 py-2 rounded-full shadow transition-transform transform hover:scale-110 hover:shadow-lg"
        >
          編集
        </button>
      </div>
    
      {/* モーダル */}
      <Dialog open={isOpen} onClose={closeModal} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="bg-white p-6 rounded max-w-sm w-full shadow-xl">
            <Dialog.Title className="text-lg font-bold mb-4">プロフィール編集</Dialog.Title>

            {/* --- ▼ 改善点：プレビュー表示機能 --- */}
            <div className="mb-4 text-center">
              <img
                src={previewUrl || avatarUrl || 'https://via.placeholder.com/150'}
                alt="Avatar Preview"
                className="w-24 h-24 rounded-full object-cover mx-auto"
              />
            </div>
    
            <label className="block text-sm mb-2">ユーザー名</label>
            <input
              type="text"
              className="w-full border px-3 py-2 rounded mb-4"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <label className="block text-sm mb-2">プロフィール画像</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border file:border-gray-400 file:text-sm file:font-semibold file:bg-white file:text-gray-700 hover:file:bg-gray-100"
            />

            {/* --- ▼ 改善点：エラーメッセージ表示 --- */}
            {errorMessage && (
              <p className="text-sm text-red-600 bg-red-100 p-2 rounded mb-4">{errorMessage}</p>
            )}
    
            <div className="flex justify-end space-x-2">
              <button onClick={closeModal} className="px-4 py-2 text-gray-600 hover:underline">
                キャンセル
              </button>
              <button
                onClick={handleUpdateProfile}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-300"
              >
                {isLoading ? '保存中...' : '保存'}
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  )
}