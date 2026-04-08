const mysql = require('mysql2/promise');

async function checkDatabase() {
    try {
        // Create connection
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'recipe_finder_db'
        });

        console.log('Connected to database successfully');

        // Check tables
        const [tables] = await connection.query('SHOW TABLES');
        console.log('\nTables in database:', tables);

        // Check users table content
        const [users] = await connection.query('SELECT * FROM users');
        console.log('\nUsers in database:', users);

        // Check user_preferences table
        const [preferences] = await connection.query('SELECT * FROM user_preferences');
        console.log('\nUser preferences in database:', preferences);

        // Check recipes table
        const [recipes] = await connection.query('SELECT * FROM recipes');
        console.log('\nRecipes in database:', recipes);

        // Check favorite_recipes table
        const [favorites] = await connection.query('SELECT * FROM favorite_recipes');
        console.log('\nFavorite recipes in database:', favorites);

        await connection.end();
        
    } catch (error) {
        console.error('Error checking database:', error);
    }
}

checkDatabase();
