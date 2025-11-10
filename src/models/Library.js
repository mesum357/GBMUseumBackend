import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true
  },
  rating: {
    type: Number,
    required: true,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  comment: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  }
}, { _id: true });

const BookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [1000, 'Year must be a valid year'],
      max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
    },
    description: {
      type: String,
      required: [true, 'Description is required']
    },
    cover: {
      type: String,
      required: [true, 'Cover image is required']
    },
    pages: {
      type: Number,
      default: 0,
      min: [0, 'Pages cannot be negative']
    },
    pdfUrl: {
      type: String,
      required: [true, 'PDF URL is required']
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5']
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: [0, 'Review count cannot be negative']
    },
    reviews: {
      type: [ReviewSchema],
      default: []
    },
    contentPages: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Indexes
BookSchema.index({ title: 'text', description: 'text', author: 'text' });
BookSchema.index({ category: 1 });
BookSchema.index({ year: -1 });

// Calculate average rating before saving
BookSchema.pre('save', function(next) {
  const book = this;
  if (book.reviews && Array.isArray(book.reviews) && book.reviews.length > 0) {
    const totalRating = book.reviews.reduce((sum, review) => sum + review.rating, 0);
    book.rating = totalRating / book.reviews.length;
    book.reviewCount = book.reviews.length;
  }
  next();
});

export default mongoose.model('Book', BookSchema);

