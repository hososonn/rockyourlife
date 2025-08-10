import Database from "better-sqlite3";
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse';

const db = new Database('rockyourlife.db');
db.pragma('foreign_keys = ON')

db.exec(`
    CREATE TABLE IF NOT EXISTS songs(
    id INTEGER PRIMARY KEY,
    artist_id INTEGER NOT NULL,
    title TEXT NOT NULL UNIQUE,
    FOREIGN KEY (artist_id) REFERENCES artists(id)
    )`);


const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO songs (artist_id, title) VALUES (?, ?)
  `);
  
  const csvFilePath = path.resolve(__dirname, 'songs_table.csv');
  const parser = parse({ columns: true, trim: true });
  
  fs.createReadStream(csvFilePath)
    .pipe(parser)
    .on('data', (row) => {
      const id = Number(row.id);
      const artist_id = Number(row.artist_id);
      const title = row.title;
  
      try {
        insertStmt.run(artist_id, title);
      } catch (error) {
        console.error('挿入エラー:', error, '対象行:', row);
      }
    })
    .on('end', () => {
      console.log('CSVからのインポート完了！');
    });



