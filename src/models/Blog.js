import mongoose from 'mongoose';

const BlogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    excerpt: {
      type: String,
      required: [true, 'Excerpt is required'],
      maxlength: [500, 'Excerpt cannot exceed 500 characters']
    },
    content: {
      type: String,
      required: [true, 'Content is required']
    },
    image: {
      type: String,
      required: [true, 'Image URL is required']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    readTime: {
      type: Number,
      required: [true, 'Read time is required'],
      min: [1, 'Read time must be at least 1 minute']
    },
    comments: {
      type: [{
        userName: {
          type: String,
          required: true,
          trim: true
        },
        email: {
          type: String,
          trim: true
        },
        content: {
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
      }],
      default: [],
      _id: true
    },
    likes: {
      type: [String],
      default: []
    },
    likeCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Middleware to sync likeCount with likes array length
BlogSchema.pre('save', function(next) {
  if (this.isModified('likes')) {
    this.likeCount = this.likes.length;
  }
  next();
});

// Indexes
BlogSchema.index({ title: 'text', content: 'text', excerpt: 'text' });
BlogSchema.index({ category: 1 });
BlogSchema.index({ date: -1 });

export default mongoose.model('Blog', BlogSchema);

