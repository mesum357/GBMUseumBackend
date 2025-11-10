import mongoose from 'mongoose';

const GalleryCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required']
    },
    icon: {
      type: String,
      required: true
    },
    color: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const GalleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    imageName: {
      type: String,
      required: [true, 'Image name is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required']
    },
    src: {
      type: String,
      required: [true, 'Source URL is required']
    },
    alt: {
      type: String,
      required: [true, 'Alt text is required']
    },
    type: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
      required: [true, 'Type is required']
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GalleryCategory',
      required: [true, 'Category is required']
    },
    tags: {
      type: [String],
      default: []
    },
    year: {
      type: Number,
      min: [1000, 'Year must be a valid year']
    },
    location: {
      type: String,
      trim: true
    },
    photographer: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes
GalleryItemSchema.index({ title: 'text', description: 'text', tags: 'text' });
GalleryItemSchema.index({ category: 1 });
GalleryItemSchema.index({ type: 1 });

export const GalleryCategory = mongoose.model('GalleryCategory', GalleryCategorySchema);
export const GalleryItem = mongoose.model('GalleryItem', GalleryItemSchema);

