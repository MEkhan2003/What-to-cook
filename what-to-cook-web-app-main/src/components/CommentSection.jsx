import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Input,
  Button,
  Avatar,
  useToast,
  Divider
} from '@chakra-ui/react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const CommentSection = ({ recipeId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const { user } = useAuth();
  const toast = useToast();

  useEffect(() => {
    loadComments();
  }, [recipeId]);

  const loadComments = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/recipes/${recipeId}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Error loading comments:', error);
      toast({
        title: 'Error',
        description: 'Failed to load comments',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleSubmitComment = async () => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'Please log in to comment',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/recipes/${recipeId}/comments`,
        { content: newComment },
        { headers: { Authorization: `Bearer ${user.token}` }}
      );
      setNewComment('');
      loadComments();
      toast({
        title: 'Success',
        description: 'Comment added successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error posting comment:', error);
      toast({
        title: 'Error',
        description: 'Failed to post comment',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box p={4}>
      <Text fontSize="xl" fontWeight="bold" mb={4}>
        Comments
      </Text>
      
      {/* Comment Input */}
      <HStack mb={6}>
        <Input
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          disabled={!user}
        />
        <Button
          colorScheme="teal"
          onClick={handleSubmitComment}
          disabled={!user || !newComment.trim()}
        >
          Post
        </Button>
      </HStack>

      {/* Comments List */}
      <VStack spacing={4} align="stretch">
        {comments.map((comment) => (
          <Box key={comment.id} p={4} borderWidth="1px" borderRadius="md">
            <HStack mb={2}>
              <Avatar size="sm" name={comment.username} />
              <Text fontWeight="bold">{comment.username}</Text>
              <Text fontSize="sm" color="gray.500">
                {new Date(comment.created_at).toLocaleDateString()}
              </Text>
            </HStack>
            <Text>{comment.content}</Text>
          </Box>
        ))}
      </VStack>
    </Box>
  );
};

export default CommentSection;
