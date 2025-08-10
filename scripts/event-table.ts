import Database from "better-sqlite3";
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse';

const db = new Database('rockyourlife.db');
db.pragma('foreign_keys = ON')

db.exec(`
    CREATE TABLE IF NOT EXISTS events(
    id INTEGER PRIMARY KEY,
    artist_id INTEGER NOT NULL,
    venue_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    datetime TEXT NOT NULL,
    oneman_bool INTEGER NOT NULL,
    FOREIGN KEY (artist_id) REFERENCES artists(id),
    FOREIGN KEY (venue_id) REFERENCES venues(id),
    UNIQUE (name,datetime)
    )`);


const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO events (artist_id,venue_id,name,datetime,oneman_bool) VALUES (?,?,?,?,?)
  `);
  
  const csvFilePath = path.resolve(__dirname, 'event-table.csv');
  const parser = parse({ columns: true, trim: true });
  
  fs.createReadStream(csvFilePath)
    .pipe(parser)
    .on('data', (row) => {
      const artist_id = Number(row.artist_id);
      const venue_id = Number(row.venue_id);
      const name = row.name;
      const datetime = row.datetime;
      const oneman_bool = Number(row.oneman_bool);
  
      try {
        insertStmt.run(artist_id, venue_id,name,datetime,oneman_bool);
      } catch (error) {
        console.error('挿入エラー:', error, '対象行:', row);
      }
    })
    .on('end', () => {
      console.log('CSVからのインポート完了！');
    });
