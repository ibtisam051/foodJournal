import * as SQLite from 'expo-sqlite';

let db;
let isInitialized = false;

const initDatabase = async () => {
  try {
    if (isInitialized) return db;

    db = await SQLite.openDatabaseAsync('FoodJournal.db');
    await db.execAsync('PRAGMA journal_mode = WAL');
    await db.execAsync('PRAGMA foreign_keys = ON');

    await db.execAsync(
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT
      );`
    );

    await db.execAsync(
      `CREATE TABLE IF NOT EXISTS journals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        image TEXT,
        description TEXT,
        date TEXT,
        category TEXT,
        FOREIGN KEY(userId) REFERENCES users(id)
      );`
    );

    isInitialized = true;
    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

const executeSql = async (query, params = []) => {
  try {
    if (!isInitialized) {
      await initDatabase();
    }

    const statement = await db.prepareAsync(query);
    try {
      const result = params.length > 0
        ? await statement.executeAsync(params)
        : await statement.executeAsync();

      const rows = [];
      for await (const row of result) {
        rows.push(row);
      }

      return {
        rows: {
          _array: rows,
          length: rows.length,
        },
        insertId: result.lastInsertRowId,
        rowsAffected: result.changes,
      };
    } finally {
      if (statement) {
        try {
          await statement.finalizeAsync();
        } catch (finalizeError) {
          const message = String(finalizeError?.message || '').toLowerCase();
          if (
            !message.includes('unique constraint failed') &&
            !message.includes('already finalized')
          ) {
            console.warn('Statement finalize failed:', finalizeError);
          }
        }
      }
    }
  } catch (error) {
    console.error('SQL execution error:', error);
    throw error;
  }
};

export { initDatabase, executeSql };