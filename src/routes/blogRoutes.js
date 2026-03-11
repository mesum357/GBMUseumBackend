import express from 'express';
import {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  getBlogsByCategory,
  searchBlogs,
  addComment,
  approveComment,
  rejectComment,
  toggleLike,
  getLikeStatus
} from '../controllers/blogController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadBlogImage } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getBlogs);
router.get('/search', searchBlogs);
router.get('/category/:category', getBlogsByCategory);
router.get('/:id', getBlogById);
router.get('/:id/like-status', getLikeStatus);
router.post('/:id/comments', addComment);
router.post('/:id/like', toggleLike);

// Protected routes (admin only)
router.post('/', authenticate, uploadBlogImage, createBlog);
router.put('/:id', authenticate, uploadBlogImage, updateBlog);
router.delete('/:id', authenticate, deleteBlog);
router.put('/:id/comments/:commentId/approve', authenticate, approveComment);
router.put('/:id/comments/:commentId/reject', authenticate, rejectComment);

export default router;

