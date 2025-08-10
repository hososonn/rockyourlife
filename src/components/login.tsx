"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase2 } from "../lib/supabaseClient";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false); // パスワード表示ON/OFF

  const errorMessagesJP: Record<string, string> = {
    "Invalid login credentials": "ログイン情報が正しくありません。",
    "Email not confirmed": "メールアドレスが確認されていません。",
    "User not found": "ユーザーが見つかりませんでした。",
    "Anonymous sign-ins are disabled": "匿名ログインは無効になっています。",
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase2.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(errorMessagesJP[error.message] || "ログインに失敗しました。");
    } else {
      setMessage("ログインに成功しました！");
      router.push("/"); // ログイン成功後の遷移先
    }
  };

  return (
    <div className="p-4 bg-white rounded shadow-md max-w-sm mx-auto">
      <h2 className="text-lg mb-4 font-bold">ログイン</h2>
      <form onSubmit={handleLogin}>
        <input
          className="border p-2 w-full mb-2"
          type="email"
          placeholder="メールアドレス"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {/* パスワード入力欄 */}
        <div className="relative mb-2">
          <input
            className="border p-2 w-full pr-10"
            type={showPassword ? "text" : "password"}
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示する"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
  
        <button
          type="submit"
          className="bg-red-600 text-white px-4 py-2 rounded w-full"
        >
          ログイン
        </button>
      </form>
      {message && <p className="mt-2 text-sm text-red-600">{message}</p>}
      <p className="mt-4 text-sm text-center text-gray-600">
        アカウントをお持ちでない方は{" "}
        <Link href="/signup" className="text-red-600 underline hover:text-red-800">
          新規登録はこちら
        </Link>
      </p>
    </div>
  );
}
