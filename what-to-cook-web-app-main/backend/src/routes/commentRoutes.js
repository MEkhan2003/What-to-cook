const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const { authenticate } = require('../middleware/authMiddleware');

// Add a comment to a recipe
router.post('/:recipeId/comments', authenticate, async (req, res) => {
  try {
    const { recipeId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    const commentId = await Comment.create(userId, recipeId, content);
    res.status(201).json({ id: commentId, message: 'Comment added successfully' });
  } catch (error) {
    console.error('Error in comment creation:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Get all comments for a recipe
router.get('/:recipeId/comments', async (req, res) => {
  try {
    const { recipeId } = req.params;
    const comments = await Comment.getByRecipeId(recipeId);
    res.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

module.exports = router;
