const mysql = require('mysql2');
const pool = require('../config/db');

class Comment {
  static async create(userId, recipeId, content) {
    const query = `
      INSERT INTO recipe_comments (user_id, recipe_id, content)
      VALUES (?, ?, ?)
    `;
    try {
      const [result] = await pool.execute(query, [userId, recipeId, content]);
      return result.insertId;
    } catch (error) {
      console.error('Error creating comment:', error);
      throw error;
    }
  }

  static async getByRecipeId(recipeId) {
    const query = `
      SELECT c.*, u.username
      FROM recipe_comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.recipe_id = ?
      ORDER BY c.created_at DESC
    `;
    try {
      const [comments] = await pool.execute(query, [recipeId]);
      return comments;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  }
}

module.exports = Comment;
