import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GalleryItem, GalleryCategory } from '../models/Gallery.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getGalleryItems = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const items = await GalleryItem.find()
      .populate('category', 'name description icon color')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await GalleryItem.countDocuments();

    res.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getGalleryItemById = async (req, res, next) => {
  try {
    const item = await GalleryItem.findById(req.params.id)
      .populate('category', 'name description icon color');

    if (!item) {
      res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
      return;
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

export const getGalleryCategories = async (_req, res, next) => {
  try {
    const categories = await GalleryCategory.find().sort({ name: 1 });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

export const getItemsByCategory = async (req, res, next) => {
  try {
    const items = await GalleryItem.find({ category: req.params.categoryId })
      .populate('category', 'name description icon color')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

export const searchGalleryItems = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
      return;
    }

    const items = await GalleryItem.find({
      $text: { $search: query }
    })
      .populate('category', 'name description icon color')
      .sort({ score: { $meta: 'textScore' } });

    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

export const createGalleryItem = async (req, res, next) => {
  try {
    // Validate required fields
    if (!req.body.title || !req.body.imageName || !req.body.category) {
      res.status(400).json({
        success: false,
        message: 'Title, image name, and category are required'
      });
      return;
    }

    // Handle file upload - image is required for new items
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'Image file is required'
      });
      return;
    }

    // Construct the URL for the uploaded image
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const imageSrc = `${baseUrl}/uploads/gallery/${req.file.filename}`;

    // Build item data
    const itemData = {
      title: req.body.title,
      imageName: req.body.imageName || req.body.title,
      description: req.body.description || '',
      src: imageSrc,
      alt: req.body.alt || req.body.imageName || req.body.title,
      type: req.body.type || 'image',
      category: req.body.category,
      tags: req.body.tags ? (Array.isArray(req.body.tags) ? req.body.tags : JSON.parse(req.body.tags)) : [],
      year: req.body.year ? parseInt(req.body.year) : undefined,
      location: req.body.location,
      photographer: req.body.photographer
    };

    const item = await GalleryItem.create(itemData);

    // Populate category before returning
    await item.populate('category', 'name description icon color');

    res.status(201).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

export const updateGalleryItem = async (req, res, next) => {
  try {
    // Handle file upload if new image is provided
    let updateData = { ...req.body };
    
    if (req.file) {
      // Construct the URL for the uploaded image
      const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
      updateData.src = `${baseUrl}/uploads/gallery/${req.file.filename}`;
      
      // Delete old image file if exists
      const oldItem = await GalleryItem.findById(req.params.id);
      if (oldItem && oldItem.src && oldItem.src.includes('/uploads/gallery/')) {
        const oldFilename = oldItem.src.split('/').pop();
        const oldFilePath = path.join(__dirname, '../../uploads/gallery', oldFilename);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
    }

    // Parse tags if it's a string
    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = JSON.parse(updateData.tags);
    }

    // Parse year if it's a string
    if (updateData.year && typeof updateData.year === 'string') {
      updateData.year = parseInt(updateData.year);
    }

    const item = await GalleryItem.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name description icon color');

    if (!item) {
      res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
      return;
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

export const deleteGalleryItem = async (req, res, next) => {
  try {
    const item = await GalleryItem.findById(req.params.id);

    if (!item) {
      res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
      return;
    }

    // Delete the image file if it exists
    if (item.src && item.src.includes('/uploads/gallery/')) {
      try {
        const filename = item.src.split('/').pop();
        const filePath = path.join(__dirname, '../../uploads/gallery', filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (fileError) {
        console.error('Error deleting file:', fileError);
        // Continue with deletion even if file deletion fails
      }
    }

    await GalleryItem.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Gallery item deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const category = await GalleryCategory.create(req.body);

    res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await GalleryCategory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!category) {
      res.status(404).json({
        success: false,
        message: 'Category not found'
      });
      return;
    }

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await GalleryCategory.findByIdAndDelete(req.params.id);

    if (!category) {
      res.status(404).json({
        success: false,
        message: 'Category not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

