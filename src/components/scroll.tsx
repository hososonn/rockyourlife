import { artists } from "@/data/artistsdata";
import ArtistCard from "./ArtistCard";

export default function HorizontalScroll() {
    return (
      <>
        <style jsx>{`
          .scroll-container {
            white-space: nowrap;
            width: 100vw;
            height:10;
            margin-top:100px;
            
          }
          .scroll-content {
            display: inline-block;
            animation: scroll 20s linear infinite;
          }
          .scroll-content > div {
            display: inline-block;
            margin-right: 2rem;
            width: 150px;
            height: 150px;
            background: none;
            color: white;
            line-height: 150px;
            text-align: center;
            border-radius: 8px;
            user-select: none;
            font-weight: bold;

            /*ホバー*/
            transition: transform 0.3s ease;
          }

           .scroll-content > div:hover {
            transform: scale(1.3);
            z-index: 50; /* 前に出す（オプション） */
           }

          @keyframes scroll {
            0% {
              transform: translateX(0vw);
            }
            100% {
              transform: translateX(-200vw);
            }
          }
        `}</style>
        <div className="scroll-container">
          <div className="scroll-content">
            {artists.concat(artists).map((artist, i) => (
              <div key={`${artist.name}-${i}`} style={{ display: 'inline-block' }}>
                <ArtistCard artist={artist} />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }
  