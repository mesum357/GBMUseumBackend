import mongoose from 'mongoose';

const AchievementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  year: {
    type: String
  }
}, { _id: false });

const HeroSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    lifespan: {
      type: String,
      required: [true, 'Lifespan is required']
    },
    bio: {
      type: String,
      required: [true, 'Bio is required']
    },
    excerpt: {
      type: String,
      required: [true, 'Excerpt is required'],
      maxlength: [300, 'Excerpt cannot exceed 300 characters']
    },
    thumbnail: {
      type: String,
      required: [true, 'Thumbnail is required']
    },
    images: {
      type: [String],
      default: []
    },
    achievements: {
      type: [AchievementSchema],
      default: []
    },
    category: {
      type: String,
      enum: ['freedom-fighter', 'military', 'educator', 'cultural', 'political', 'religious'],
      required: [true, 'Category is required']
    },
    position: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Indexes
HeroSchema.index({ name: 'text', bio: 'text', excerpt: 'text' });
HeroSchema.index({ category: 1 });

export default mongoose.model('Hero', HeroSchema);

