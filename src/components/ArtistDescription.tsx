'use client';

import React, { useState } from 'react';
import FavoriteButton from '../components/favorite'

type ArtistDescriptionProps = {
  id: number;
  name: string;
  imageurl?: string;
  officialSiteUrl?: string;
};

export default function ArtistDescription({
  id,
  name,
  imageurl,
  officialSiteUrl,
}: ArtistDescriptionProps) {
  const [isFavorited, setIsFavorited] = useState(false);

  return (
    <section className="relative mt-10 max-w-5xl mx-auto p-4 rounded shadow-md overflow-hidden">
      {/* 背景ぼかし画像 */}
      {imageurl
 && (
        <div
          className="absolute inset-0 bg-cover bg-center filter blur-md opacity-50"
          style={{ backgroundImage: `url(${imageurl
    
          })` }}
          aria-hidden="true"
        />
      )}

      {/* 前景コンテンツ */}
      <div className="relative flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-4 sm:space-y-0">
        {imageurl
 && (
          <img
            src={imageurl
        
            }
            alt={`${name}の画像`}
            className="w-full sm:w-64 h-auto sm:h-64 rounded object-cover flex-shrink-0"
          />
        )}

        <div className="flex flex-col">
          <h2 className="text-2xl font-bold mb-2">{name}</h2>
          <h3 className="text-sm text-gray-700 mb-3">
            Please check their official website below to get tickets for their lives!!
          </h3>

          {officialSiteUrl && (
            <a
              href={officialSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-1 bg-blue-200 text-blue-800 rounded hover:bg-blue-300 transition"
            >
              OFFICIAL WEBSITE
            </a>
          )}

          <div className="mt-4">
            <FavoriteButton artistId={id}/>
          </div>
        </div>
      </div>
    </section>
  );
}


