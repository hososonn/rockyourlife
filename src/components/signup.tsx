"use client";

import { useState } from "react";
import { supabase2 } from "../lib/supabaseClient";
import { Eye, EyeOff } from "lucide-react"; // 👁 アイコンを追加（lucide使用）

export default function SignUpForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false); // 👁 表示状態管理
  const [showConfirm, setShowConfirm] = useState(false);   // 👁 確認用も管理

  const handleSignUp = async () => {
    if (password !== confirmPassword) {
      setMessage("エラー: パスワードが一致しません。");
      return;
    }

    const { error } = await supabase2.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: "http://localhost:3000/login",
      },
    });

    const errorMessagesJP: Record<string, string> = {
      "Invalid login credentials": "ログイン情報が正しくありません。",
      "User already registered": "このメールアドレスは既に登録されています。",
      "Password should be at least 6 characters": "パスワードは6文字以上にしてください。",
      "Email not confirmed": "メールアドレスが確認されていません。",
      "Anonymous sign-ins are disabled": "匿名ログインは無効になっています。",
    };

    const getJapaneseErrorMessage = (englishMsg: string): string => {
      return errorMessagesJP[englishMsg] || "エラーが発生しました。";
    };

    if (error) {
      const msg = getJapaneseErrorMessage(error.message);
      setMessage("エラー: " + msg);
    } else {
      setMessage("確認メールを送信しました！");
    }
  };

  return (
    <div className="p-4 bg-white rounded shadow-md max-w-lg mx-auto">
      <h2 className="text-lg mb-4 font-bold">新規登録</h2>

      {/* メールアドレス */}
      <input
        className="border p-2 w-full mb-2"
        type="email"
        placeholder="メールアドレス"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      {/* パスワード */}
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
          className="absolute right-2 top-2 text-gray-500"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      {/* 確認用パスワード */}
      <div className="relative mb-2">
        <input
          className="border p-2 w-full pr-10"
          type={showConfirm ? "text" : "password"}
          placeholder="パスワード（確認）"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <button
          type="button"
          className="absolute right-2 top-2 text-gray-500"
          onClick={() => setShowConfirm(!showConfirm)}
        >
          {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      <button
        onClick={handleSignUp}
        className="bg-red-600 text-white px-4 py-2 rounded w-full"
      >
        登録
      </button>

      {message && <p className="mt-2 text-sm text-gray-700">{message}</p>}
    </div>
  );
}
