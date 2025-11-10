import express from 'express';
import {
  getHeroes,
  getHeroById,
  getHeroesByCategory,
  searchHeroes,
  createHero,
  updateHero,
  deleteHero
} from '../controllers/heroController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getHeroes);
router.get('/search', searchHeroes);
router.get('/category/:category', getHeroesByCategory);
router.get('/:id', getHeroById);

// Protected routes (admin only)
router.post('/', authenticate, createHero);
router.put('/:id', authenticate, updateHero);
router.delete('/:id', authenticate, deleteHero);

export default router;

