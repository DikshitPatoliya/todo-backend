const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'todo_db',
  user: process.env.DB_USER || process.env.USER || 'postgres',
  password: process.env.DB_PASSWORD || undefined,
});

// Initialize database schema
const initDatabase = async () => {
  try {
    // Test connection first
    await pool.query('SELECT NOW()');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS todos (
        id SERIAL PRIMARY KEY,
        text VARCHAR(500) NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Add created_at column if table exists but column doesn't
    await pool.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name='todos' AND column_name='created_at'
        ) THEN
          ALTER TABLE todos ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        END IF;
      END $$;
    `);
    
    console.log('Database schema initialized');
  } catch (error) {
    if (error.code === '28000' || error.code === '3D000') {
      console.error('\n❌ Database connection error:');
      console.error(`   ${error.message}`);
      console.error('\n💡 Troubleshooting:');
      console.error('   1. Make sure PostgreSQL is running: brew services start postgresql@14');
      console.error('   2. Create the database: createdb todo_db');
      console.error(`   3. Check your .env file or use default user: ${process.env.USER || 'your_username'}`);
      console.error('   4. On macOS, the default user is usually your system username, not "postgres"\n');
    }
    throw error;
  }
};

module.exports = { pool, initDatabase };

