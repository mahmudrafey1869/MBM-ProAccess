require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Fallback for local development if .env is missing
const connectionString = process.env.DATABASE_URL || 'postgresql://mbm_admin:mbm_password@localhost:5432/mbm_proassess';

const pool = new Pool({
    connectionString,
});

async function initializeDatabase() {
    try {
        console.log('Connecting to PostgreSQL database...');
        // Test connection
        const client = await pool.connect();
        console.log('Successfully connected to Postgres.');

        // Run schema initialization
        const initSqlPath = path.resolve(__dirname, 'init.sql');
        const initSql = fs.readFileSync(initSqlPath, 'utf8');

        console.log('Running init.sql schema...');
        await client.query(initSql);
        console.log('Database schema successfully initialized.');

        client.release();
    } catch (err) {
        console.error('Error initializing PostgreSQL database:', err.message);
        // Do not crash server loop on DB failure, allow it to retry or fail gracefully
    }
}

// Kick off initialization asynchronously
initializeDatabase();

module.exports = {
    pool,
    query: (text, params) => pool.query(text, params),
};
