const mysql = require('mysql2/promise');

async function verifyDatabaseSetup() {
    try {
        // Create connection
        console.log('Attempting to connect to database...');
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'recipe_finder_db'
        });
        console.log('Successfully connected to database');

        // Check if users table exists
        const [tables] = await connection.query('SHOW TABLES LIKE "users"');
        if (tables.length === 0) {
            console.log('Users table does not exist! Creating it...');
            await connection.query(`
                CREATE TABLE users (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    username VARCHAR(255) UNIQUE NOT NULL,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            `);
            console.log('Users table created successfully');
        } else {
            console.log('Users table exists');
            // Check table structure
            const [columns] = await connection.query('SHOW COLUMNS FROM users');
            console.log('Users table structure:', columns);
        }

        // Check existing users
        const [users] = await connection.query('SELECT id, username, email, created_at FROM users');
        console.log('\nExisting users:', users);

        await connection.end();
    } catch (error) {
        console.error('Database verification error:', error);
    }
}

// Run the verification
verifyDatabaseSetup();
