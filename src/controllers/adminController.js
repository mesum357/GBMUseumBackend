import Blog from '../models/Blog.js';
import Hero from '../models/Hero.js';
import Book from '../models/Library.js';
import { GalleryItem } from '../models/Gallery.js';

export const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalBlogs,
      totalHeroes,
      totalBooks,
      totalGalleryItems,
      recentBlogs,
      recentHeroes
    ] = await Promise.all([
      Blog.countDocuments(),
      Hero.countDocuments(),
      Book.countDocuments(),
      GalleryItem.countDocuments(),
      Blog.find().sort({ createdAt: -1 }).limit(5),
      Hero.find().sort({ createdAt: -1 }).limit(5)
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalBlogs,
          totalHeroes,
          totalBooks,
          totalGalleryItems
        },
        recent: {
          blogs: recentBlogs,
          heroes: recentHeroes
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

