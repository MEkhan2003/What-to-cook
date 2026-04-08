const { query } = require('./db');

async function updateSchema() {
    try {
        // Drop and recreate recipes table with VARCHAR id
        await query(`DROP TABLE IF EXISTS favorite_recipes`);
        await query(`DROP TABLE IF EXISTS recipe_ratings`);
        await query(`DROP TABLE IF EXISTS recipes`);

        // Create recipes table with VARCHAR(255) id
        await query(`
            CREATE TABLE recipes (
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
        console.log('Recipes table recreated');

        // Recreate favorite_recipes table
        await query(`
            CREATE TABLE favorite_recipes (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                recipe_id VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
                UNIQUE KEY unique_favorite (user_id, recipe_id)
            )
        `);
        console.log('Favorite recipes table recreated');

        // Recreate recipe_ratings table
        await query(`
            CREATE TABLE recipe_ratings (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                recipe_id VARCHAR(255) NOT NULL,
                rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
                review TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
                UNIQUE KEY unique_rating (user_id, recipe_id)
            )
        `);
        console.log('Recipe ratings table recreated');

        console.log('Database schema updated successfully');
    } catch (error) {
        console.error('Error updating schema:', error);
        throw error;
    }
}

module.exports = updateSchema;