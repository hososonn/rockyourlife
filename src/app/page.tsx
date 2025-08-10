"use client";

import { useState } from "react";
import { useRouter } from "next/navigation"; 
import HorizontalScroll from "@/components/scroll"; 
import Footer from "../components/footer";

export default function Home(){
  const [searchText, setSearchText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    if (!searchText.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/search?name=${encodeURIComponent(searchText)}`);
      const data = await res.json();

      if (data.length > 0) {
        const artistId = data[0].id; // 最初の1件に遷移
        router.push(`/artists/${artistId}`);
      } else {
        setErrorMsg("アーティストが見つかりませんでした");
      }
    } catch (error) {
      console.error("検索エラー:", error);
      setErrorMsg("エラーが発生しました");
    }
    setLoading(false);
  }
  return (
    <>
    <div className="relative bg-[url('/audience-1867754_1920.jpg')] bg-top bg-cover bg-fixed min-h-screen">
      <div className="absolute inset-0 bg-black/10 z-0" />

      <div className="relative z-10">
        {/*見出し*/}
        <header className="pt-5 text-center mb-0">
          <img 
            src="/Copilot_20250608_172243 (2).png" 
            alt="ROCK YOUR LIFE!!" 
            className="mx-auto"
            style={{ width: '30rem', height: '15rem' }} // fontFamilyは画像なら不要です
          />
        </header>

    
          <main>
            <form 
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row justify-center mt-5 px-4 sm:px-0 max-w-xl mx-auto"
            >
              <input
               type="text"
               placeholder="ロックバンド🎸"
               value={searchText}
               onChange={(e) => setSearchText(e.target.value)}
               className="w-full sm:w-auto flex-grow px-4 py-2 border border-black rounded-t-none sm:rounded-l-full sm:rounded-r-none shadow-sm focus:outline-none max-w-full"
              />
              <button className="mt-4 sm:mt-0 sm:ml-0 px-4 py-2 bg-blue-500 text-white rounded-b-none sm:rounded-r-full sm:rounded-l-none hover:bg-blue-600 whitespace-nowrap">
                検索
              </button>
            </form>

            {errorMsg && (
            <p className="text-center text-red-600 mt-2">{errorMsg}</p>
            )}
            <div className="left-0 w-full whitespace-nowrap md:static md:overflow-visible sm:overflow-visible overflow-hidden"style={{ height: '150px',marginTop: '10px' }}>
              <HorizontalScroll/>
            </div>
          </main>
      </div>
    </div>
    <Footer />
    </>
  );
}