import express from 'express';
import {
  getGalleryItems,
  getGalleryItemById,
  getGalleryCategories,
  getItemsByCategory,
  searchGalleryItems,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/galleryController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadGalleryImage } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/items', getGalleryItems);
router.get('/items/search', searchGalleryItems);
router.get('/items/category/:categoryId', getItemsByCategory);
router.get('/items/:id', getGalleryItemById);
router.get('/categories', getGalleryCategories);

// Protected routes (admin only)
router.post('/items', authenticate, uploadGalleryImage, createGalleryItem);
router.put('/items/:id', authenticate, uploadGalleryImage, updateGalleryItem);
router.delete('/items/:id', authenticate, deleteGalleryItem);
router.post('/categories', authenticate, createCategory);
router.put('/categories/:id', authenticate, updateCategory);
router.delete('/categories/:id', authenticate, deleteCategory);

export default router;

