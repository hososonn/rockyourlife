'use client';

import { useState,useEffect } from 'react';
import { useAuth } from "../components/AuthProvider";
import { Bell, UserCircle, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function TopBar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const { session } = useAuth();

  const isLoggedIn = !!session;
  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-4 py-2 bg-white text-black shadow border border-gray-300 space-y-2 sm:space-y-0">
        {/* ロゴ */}
        <div className="flex justify-between items-center w-full sm:w-auto">
          <Link href="/">
            <Image
              src="/Copilot_20250608_172243 (2).png"
              alt="ROCK YOUR LIFE!!"
              width={100}
              height={40}
              priority
            />
          </Link>

          {isSearchOpen && (
            <div className="sm:hidden flex-1 mx-2">
              <form className="flex w-full">
                <input
                  type="text"
                  placeholder="アーティスト検索..."
                  className="flex-grow px-4 py-1 rounded-l-full bg-gray-100 border border-black focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-1 rounded-r-full bg-black text-white border border-black hover:bg-gray-800 transition"
                >
                  検索
                </button>
              </form>
            </div>
        )}

          {/* スマホ: 検索ボタンとログイン */}
          <div className="flex sm:hidden items-center space-x-3">
            {/* 検索バー表示ON/OFF切り替えボタン */}
            <button onClick={() => setIsSearchOpen((prev) => !prev)}>
              <Search />
            </button>
            {!isLoggedIn && (
              <Link href="/login">
              <button className="px-3 py-1 border border-black rounded text-sm">
                ログイン
              </button>
            </Link>
            )}
          </div>
        </div>

        {/* PC: 検索バー */}
        <div className="hidden sm:flex flex-1 mx-6 max-w-md">
          <form className="flex w-full">
            <input
              type="text"
              placeholder="アーティスト検索..."
              className="flex-grow w-full px-4 py-0.5 rounded-l-full bg-gray-100 text-black placeholder-gray-500 border border-black focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-0.5 rounded-r-full bg-black text-white border border-black hover:bg-gray-800 transition"
            >
              検索
            </button>
          </form>
        </div>

        {/* PC: 通知 & ユーザー */}
        <div className="hidden sm:flex items-center space-x-4">
          {isLoggedIn ? (
            <>
              <button className="hover:text-gray-600">
                <Bell />
              </button>
              <Link href={'/Mypage'}>
              <button className="flex flex-col items-center text-sm text-gray-800 hover:text-red-600">
                <UserCircle size={28} />
                <span className='mt-1'>マイページ</span>
              </button>
              </Link>
            </>
          ) : (
              <Link href="/login">
                <button className="px-4 py-1 border border-black rounded hover:bg-black hover:text-white transition">
                  ログイン
                </button>
              </Link>

          )}
        </div>
      </header>
    </>
  );
}


