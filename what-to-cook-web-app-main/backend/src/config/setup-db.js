const mysql = require('mysql2/promise');

async function setupDatabase() {
    try {
        // First, try to connect without password
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });

        console.log('Connected to MySQL successfully');

        // Create the database if it doesn't exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS recipe_finder_db`);
        console.log('Database created or already exists');

        // Use the database
        await connection.query(`USE recipe_finder_db`);
        console.log('Using recipe_finder_db');

        // Create users table first (as it's referenced by other tables)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                username VARCHAR(255) UNIQUE NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('Users table created or already exists');

        // Create recipes table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS recipes (
                id VARCHAR(255) PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                ingredients TEXT NOT NULL,
                instructions TEXT NOT NULL,
                image_url VARCHAR(255),
                cooking_time INT,
                servings INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('Recipes table created or already exists');

        // Create user_preferences table
        await connection.query(`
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
        console.log('User preferences table created or already exists');

        // Create favorite_recipes table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS favorite_recipes (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                recipe_id VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_favorite (user_id, recipe_id)
            )
        `);
        console.log('Favorite recipes table created or already exists');

        // Create recipe_ratings table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS recipe_ratings (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                recipe_id VARCHAR(255) NOT NULL,
                rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
                review TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_rating (user_id, recipe_id)
            )
        `);
        console.log('Recipe ratings table created or already exists');

        // Create recipe_comments table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS recipe_comments (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                recipe_id VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        console.log('Recipe comments table created or already exists');

        // Create recipe_comments table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS recipe_comments (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                recipe_id VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        console.log('Recipe comments table created or already exists');

        // Create users table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                username VARCHAR(255) UNIQUE NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('Users table created or already exists');

        // Create a test user
        const testUser = {
            username: 'testuser',
            email: 'test@example.com',
            password: '$2b$10$abcdefghijklmnopqrstuvwxyz' // This is a dummy hashed password
        };

        try {
            await connection.query(
                'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                [testUser.username, testUser.email, testUser.password]
            );
            console.log('Test user created');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                console.log('Test user already exists');
            } else {
                throw error;
            }
        }

        // Verify the database setup
        const [users] = await connection.query('SELECT * FROM users');
        console.log('Current users in database:', users);

        await connection.end();
        console.log('Database setup completed successfully');
        
    } catch (error) {
        console.error('Error setting up database:', error);
        process.exit(1);
    }
}

setupDatabase();
