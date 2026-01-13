const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');

        // Create tables
        db.run(`CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      type TEXT,
      data_json TEXT,
      timestamp INTEGER
    )`, (err) => {
            if (err) {
                console.error('Error creating table assessments', err.message);
            }
        });

        db.run(`CREATE TABLE IF NOT EXISTS comparative_assessments (
      id TEXT PRIMARY KEY,
      data_json TEXT,
      timestamp INTEGER
    )`, (err) => {
            if (err) {
                console.error('Error creating table comparative_assessments', err.message);
            }
        });
    }
});

module.exports = db;
