import { useRouter } from 'next/navigation'
import { supabase2 } from '@/lib/supabaseClient'

export default function LogoutButton() {
  const router = useRouter()

  const handleLogout = async () => {
    const { error } = await supabase2.auth.signOut()
    if (error) {
      alert('ログアウトに失敗しました')
      return
    }
    router.push('/') // ログアウト後にトップページへリダイレクト
  }

  return (
    <button
      onClick={handleLogout}
      className="bg-blue-600 text-white px-2 py-1 rounded hover:bg-red-700 transition"
    >
      ログアウト
    </button>
  )
}
