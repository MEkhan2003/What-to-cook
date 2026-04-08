const mysql = require('mysql2');

// Log database configuration
console.log('Database Configuration:', {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  database: process.env.DB_NAME || 'recipe_finder_db'
});

// Create a connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'recipe_finder_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Convert pool to use promises
const promisePool = pool.promise();

// Test database connection
const testConnection = async () => {
  console.log('Testing database connection...');
  try {
    const startTime = Date.now();
    const [rows] = await promisePool.query('SELECT 1');
    const duration = Date.now() - startTime;
    
    console.log('Database connection successful:', {
      responseTime: `${duration}ms`,
      connectionPool: {
        threadId: pool.threadId,
        connectionLimit: pool.config.connectionLimit,
        queueLimit: pool.config.queueLimit
      }
    });
    
    // Test database existence
    const [databases] = await promisePool.query('SELECT DATABASE() as current_db');
    console.log('Connected to database:', databases[0].current_db);
    
    return true;
  } catch (error) {
    console.error('Database connection failed:', {
      message: error.message,
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      host: pool.config.host,
      user: pool.config.user,
      database: pool.config.database
    });
    return false;
  }
};

// Helper function to execute queries
const query = async (queryString, params = []) => {
  console.log('==== DATABASE QUERY START ====');
  console.log('Executing query:', queryString);
  console.log('With parameters:', params);
  
  try {
    const startTime = Date.now();
    const [rows, fields] = await promisePool.query(queryString, params);
    const duration = Date.now() - startTime;
    
    console.log('Query successful:', {
      rowsAffected: Array.isArray(rows) ? rows.length : rows.affectedRows,
      duration: `${duration}ms`
    });
    
    if (rows.insertId) {
      console.log('Inserted record ID:', rows.insertId);
    }
    
    console.log('==== DATABASE QUERY END ====');
    return [rows, fields];
  } catch (error) {
    console.error('Query error:', {
      message: error.message,
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      sqlMessage: error.sqlMessage
    });
    throw error;
  }
};

// Create database tables if they don't exist
const initializeTables = async () => {
  try {
    // Users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Recipes table
    await query(`
      CREATE TABLE IF NOT EXISTS recipes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        ingredients TEXT NOT NULL,
        instructions TEXT NOT NULL,
        cooking_time INT,
        servings INT,
        image_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // User preferences table
    await query(`
      CREATE TABLE IF NOT EXISTS user_preferences (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        dietary_restrictions TEXT,
        allergies TEXT,
        cuisine_preferences TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Favorite recipes table
    await query(`
      CREATE TABLE IF NOT EXISTS favorite_recipes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        recipe_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
        UNIQUE KEY unique_favorite (user_id, recipe_id)
      )
    `);

    // Recipe ratings table
    await query(`
      CREATE TABLE IF NOT EXISTS recipe_ratings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        recipe_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        review TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
        UNIQUE KEY unique_rating (user_id, recipe_id)
      )
    `);

    console.log('Database tables initialized successfully');
  } catch (error) {
    console.error('Error initializing database tables:', error);
    throw error;
  }
};

module.exports = {
  pool: promisePool,
  query,
  testConnection,
  initializeTables
};