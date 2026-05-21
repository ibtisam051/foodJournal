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
        email TEXT,
        password TEXT
      );`
    );

    // If a UNIQUE index on users.email exists from a previous schema,
    // drop it so email is no longer constrained to be unique.
    try {
      const indexListStmt = await db.prepareAsync("PRAGMA index_list('users')");
      try {
        const indexListResult = await indexListStmt.executeAsync();
        for await (const idxRow of indexListResult) {
          // idxRow.unique is 1 for unique indexes
          if (idxRow.unique === 1 || String(idxRow.unique) === '1') {
            const indexName = idxRow.name;
            // Check the indexed columns
            const indexInfoStmt = await db.prepareAsync(`PRAGMA index_info('${indexName}')`);
            try {
              const indexInfoResult = await indexInfoStmt.executeAsync();
              for await (const infoRow of indexInfoResult) {
                if (infoRow.name === 'email') {
                  // Drop the unique index that enforces uniqueness on email
                  await db.execAsync(`DROP INDEX IF EXISTS ${indexName}`);
                  break;
                }
              }
            } finally {
              try { await indexInfoStmt.finalizeAsync(); } catch (e) { /* ignore */ }
            }
          }
        }
      } finally {
        try { await indexListStmt.finalizeAsync(); } catch (e) { /* ignore */ }
      }
    } catch (e) {
      // Non-fatal: if introspection fails, continue without dropping index
      console.warn('Index introspection failed:', e);
    }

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

const isUniqueConstraintError = (error) => {
  const rawMessage = String(error?.message || error?.toString() || '').toLowerCase();
  const causeMessage = String(error?.cause?.message || error?.cause || '').toLowerCase();
  return [rawMessage, causeMessage].some((message) =>
    message.includes('unique constraint failed') || message.includes('users.email')
  );
};

const executeSql = async (query, params = []) => {
  let statement;
  let executionError;

  try {
    if (!isInitialized) {
      await initDatabase();
    }

    statement = await db.prepareAsync(query);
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
  } catch (error) {
    executionError = error;
    if (!isUniqueConstraintError(error)) {
      console.error('SQL execution error:', error);
    }
    throw error;
  } finally {
    if (statement) {
      try {
        await statement.finalizeAsync();
      } catch (finalizeError) {
        if (!executionError) {
          const finalizeMessage = String(finalizeError?.message || '').toLowerCase();
          if (!finalizeMessage.includes('already finalized')) {
            console.warn('Statement finalize failed:', finalizeError);
          }
        }
      }
    }
  }
};

export { initDatabase, executeSql };