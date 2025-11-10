import express from 'express';
import {
  getBooks,
  getBookById,
  getBooksByCategory,
  searchBooks,
  createBook,
  updateBook,
  deleteBook,
  addReview,
  updateReview,
  deleteReview,
  approveReview,
  rejectReview
} from '../controllers/libraryController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadBookFiles } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getBooks);
router.get('/search', searchBooks);
router.get('/category/:category', getBooksByCategory);
router.get('/:id', getBookById);

// Protected routes (admin only)
router.post('/', authenticate, uploadBookFiles, createBook);
router.put('/:id', authenticate, uploadBookFiles, updateBook);
router.delete('/:id', authenticate, deleteBook);

// Review routes (public for adding, protected for updating/deleting/approving/rejecting)
router.post('/:id/reviews', addReview);
router.put('/:id/reviews/:reviewId', authenticate, updateReview);
router.delete('/:id/reviews/:reviewId', authenticate, deleteReview);
router.put('/:id/reviews/:reviewId/approve', authenticate, approveReview);
router.put('/:id/reviews/:reviewId/reject', authenticate, rejectReview);

export default router;

