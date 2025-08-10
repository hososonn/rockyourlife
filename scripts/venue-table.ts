import Database from "better-sqlite3";
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse';

const db = new Database('rockyourlife.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS venues(
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    address TEXT NOT NULL
    )`);


const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO venues (name, address) VALUES (?, ?)
  `);
  
  const csvFilePath = path.resolve(__dirname, 'venue-table.csv');
  const parser = parse({ columns: true, trim: true });
  
  fs.createReadStream(csvFilePath)
    .pipe(parser)
    .on('data', (row) => {
      const name = row.name;
      const address = row.address;
  
      try {
        insertStmt.run(name, address);
      } catch (error) {
        console.error('挿入エラー:', error, '対象行:', row);
      }
    })
    .on('end', () => {
      console.log('CSVからのインポート完了！');
    });