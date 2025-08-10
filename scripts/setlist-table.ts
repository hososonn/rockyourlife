import Database from "better-sqlite3";
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse';

const db = new Database('rockyourlife.db');
db.pragma('foreign_keys = ON')

db.exec(`
    CREATE TABLE IF NOT EXISTS setlists(
    id INTEGER PRIMARY KEY,
    event_id INTEGER NOT NULL,
    song_id INTEGER NOT NULL,
    position INTEGER NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (song_id) REFERENCES songs(id),
    UNIQUE (event_id, position)
    )`);


const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO setlists (event_id,song_id,position) VALUES (?,?,?)
  `);
  
  const csvFilePath = path.resolve(__dirname, 'setlist_table.csv');
  const parser = parse({ columns: true, trim: true });
  
  fs.createReadStream(csvFilePath)
    .pipe(parser)
    .on('data', (row) => {
      const event_id = Number(row.event_id);
      const song_id = Number(row.song_id);
      const position = Number(row.position);
  
      try {
        insertStmt.run(event_id,song_id,position);
      } catch (error) {
        console.error('挿入エラー:', error, '対象行:', row);
      }
    })
    .on('end', () => {
      console.log('CSVからのインポート完了！');
    });
