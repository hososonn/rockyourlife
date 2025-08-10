import Database from 'better-sqlite3';

const db = new Database('rockyourlife.db');

db.exec(`CREATE TABLE IF NOT EXISTS artists (
    id INTEGER PRIMARY KEY,
    artistname TEXT NOT NULL UNIQUE,
    official_site_url TEXT
    );
`);



const info = db.prepare(`INSERT INTO artists (artistname, official_site_url) VALUES(?,?)`).run('THE ORAL CIGARETTES','https://theoralcigarettes.com/');

console.log(info.lastInsertRowid);