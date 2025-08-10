'use client'

import { useState, useRef, ChangeEvent } from "react";
import { supabase2 } from "../lib/supabaseClient";
import { useSupabaseUser } from "../hooks/useSupabaseUser";
import { Edit2 } from "lucide-react";

type LiveRecord = {
  event_id: number;
  event_name: string;
  event_datetime: string;
  artist_id: number;
  artist_name: string;
  venue_id: number;
  venue_name: string;
  photo_url?: string;
};

type LiveSetlist = {
  song_title: string;
  song_order: number;
};

type LiveRecordCardProps = {
  event: LiveRecord;
  setlist: LiveSetlist[];
  imageUrl?: string;
  onUploadSuccess?: (url: string) => void;
  expanded?: boolean;
};

export default function LiveRecordCard({ event, setlist, imageUrl,onUploadSuccess, expanded = false}: LiveRecordCardProps) {
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [localImageUrl, setLocalImageUrl] = useState<string | undefined>(imageUrl);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const user = useSupabaseUser();

  // 例: ファイルアップロード部分の修正例

const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!user) {
      setErrorMessage("ログインしてください");
      return;
    }
  
    const file = e.target.files?.[0];
    if (!file) return;
  
    setUploading(true);
    setErrorMessage(null);
    setPreviewUrl(URL.createObjectURL(file));
  
    try {
        const ext = file.name.split('.').pop()?.toLowerCase();
        let uploadFile = file;
    
        // HEICをJPEGに変換
        if (ext === 'heic') {
          const heic2any = (await import('heic2any')).default;
          const converted = await heic2any({ blob: file, toType: 'image/jpeg' });
          const convertedBlob = Array.isArray(converted) ? converted[0] : converted;
          uploadFile = new File([convertedBlob], file.name.replace(/\.heic$/i, '.jpg'), {
            type: 'image/jpeg'
          });
        }
    
        setPreviewUrl(URL.createObjectURL(uploadFile));
      // ユーザーIDを取得
      const userId = user.id;
      const uploadExt = uploadFile.name.split('.').pop()?.toLowerCase();
  
      // ファイル名の先頭にユーザーIDを付与
      const fileName = `${userId}.live_${event.event_id}.${uploadExt}`;
  
      // Supabase Storageへアップロード
      const { error: uploadError } = await supabase2.storage
        .from("liverecords")
        .upload(fileName, uploadFile, {
          upsert: true,
          contentType: uploadFile.type,
        });
  
      if (uploadError) throw uploadError;
  
      // 公開URL取得
      const { data } = supabase2.storage.from("liverecords").getPublicUrl(fileName);
      const publicUrl = data.publicUrl;

      const publicUrlWithTimestamp = `${data.publicUrl}?t=${Date.now()}`;
  
      // DBのliverecordsテーブルにphoto_urlを更新
      const { error: updateError } = await supabase2
        .from("liverecords")
        .update({ photo_url: publicUrl })
        .eq("event_id", event.event_id)
        .eq("user_id", user.id);
  
      if (updateError) throw updateError;
  
      setLocalImageUrl(publicUrlWithTimestamp);
      setPreviewUrl(null);
  
      if (onUploadSuccess) onUploadSuccess(publicUrl);
    } catch (error: any) {
      setErrorMessage(error.message || "アップロードでエラーが発生しました");
    } finally {
      setUploading(false);
    }
  };
  

  return (
    <div className="max-w-md mx-full bg-white rounded-lg shadow-md overflow-hidden mb-6">
      <div className="relative w-full h-48 bg-gray-100 flex items-center justify-center">
          {previewUrl ? (
            <img src={previewUrl} alt="プレビュー画像" className="w-full h-full object-cover" />
          ) : localImageUrl ? (
            <>
              <img src={localImageUrl} alt={`${event.event_name}の写真`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={triggerFileInput}
                disabled={uploading}
                aria-label="画像を編集"
                className="absolute top-2 right-2 bg-black bg-opacity-50 rounded-full p-1 hover:bg-opacity-75 transition"
              >
                <Edit2 className="w-6 h-6 text-white" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={triggerFileInput}
              disabled={uploading}
              className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-3xl font-bold text-gray-600 hover:bg-gray-400 transition"
              aria-label="画像をアップロード"
            >
              +
            </button>
          )}
        
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
        
          {uploading && (
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center text-white font-semibold">
              アップロード中...
            </div>
          )}
        </div>

      <div className="p-4">
        <h3 className="text-xl font-semibold mb-1">{event.event_name}</h3>
        {expanded && (
        <div>
        <p className="text-gray-700 mb-1">アーティスト: {event.artist_name}</p>
        <p className="text-gray-700 mb-1">会場: {event.venue_name}</p>
        <p className="text-gray-700 mb-3">
          {new Date(event.event_datetime.replace(/([+-]\d{2}:\d{2}|Z)$/, '')).toLocaleString()}
        </p>
        
        <div>
          <h4 className="font-semibold mb-2">セットリスト</h4>
          <ol className="list-decimal list-inside space-y-1">
            {setlist.map((song, i) => (
              <li key={i}>{song.song_title}</li>
            ))}
          </ol>
        </div>

        {errorMessage && (
          <p className="mt-2 text-sm text-red-600 font-semibold">{errorMessage}</p>
        )}
      </div>
      )}
    </div>
    </div>
  );
}

  