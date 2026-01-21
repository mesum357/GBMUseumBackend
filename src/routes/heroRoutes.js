import express from 'express';
import {
  getHeroes,
  getHeroById,
  getHeroesByCategory,
  searchHeroes,
  createHero,
  updateHero,
  deleteHero,
  reorderHeroes
} from '../controllers/heroController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getHeroes);
router.get('/search', searchHeroes);
router.get('/category/:category', getHeroesByCategory);
router.get('/:id', getHeroById);

// Protected routes (admin only)
router.put('/reorder', authenticate, reorderHeroes);
router.post('/', authenticate, createHero);
router.put('/:id', authenticate, updateHero);
router.delete('/:id', authenticate, deleteHero);

export default router;

