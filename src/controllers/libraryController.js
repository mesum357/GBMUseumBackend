import Book from '../models/Library.js';

export const getBooks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const includeAllReviews = req.query.includeAllReviews === 'true';

    let books = await Book.find()
      .sort({ year: -1 })
      .skip(skip)
      .limit(limit);

    // If not admin, filter out non-approved reviews
    if (!includeAllReviews) {
      books = books.map(book => {
        const bookObj = book.toObject();
        bookObj.reviews = bookObj.reviews.filter(review => review.status === 'approved');
        return bookObj;
      });
    }

    const total = await Book.countDocuments();

    res.json({
      success: true,
      data: books,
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

export const getBookById = async (req, res, next) => {
  try {
    const includeAllReviews = req.query.includeAllReviews === 'true';
    let book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    // If not admin, filter out non-approved reviews
    if (!includeAllReviews) {
      const bookObj = book.toObject();
      bookObj.reviews = bookObj.reviews.filter(review => review.status === 'approved');
      book = bookObj;
    }

    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

export const getBooksByCategory = async (req, res, next) => {
  try {
    const books = await Book.find({ category: req.params.category })
      .sort({ year: -1 });

    res.json({
      success: true,
      data: books
    });
  } catch (error) {
    next(error);
  }
};

export const searchBooks = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
      return;
    }

    const books = await Book.find({
      $text: { $search: query }
    }).sort({ score: { $meta: 'textScore' } });

    res.json({
      success: true,
      data: books
    });
  } catch (error) {
    next(error);
  }
};

export const createBook = async (req, res, next) => {
  try {
    const files = req.files;
    
    const bookData = {
      title: req.body.title,
      author: req.body.author,
      category: req.body.category,
      year: parseInt(req.body.year),
      description: req.body.description,
      pages: parseInt(req.body.pages) || 0,
    };

    // Handle uploaded files
    if (files.coverImage && files.coverImage[0]) {
      const filename = files.coverImage[0].filename;
      bookData.cover = `/uploads/images/${filename}`;
    } else if (req.body.cover) {
      bookData.cover = req.body.cover; // URL provided
    }

    if (files.pdfFile && files.pdfFile[0]) {
      const filename = files.pdfFile[0].filename;
      bookData.pdfUrl = `/uploads/pdfs/${filename}`;
    } else if (req.body.pdfUrl) {
      bookData.pdfUrl = req.body.pdfUrl; // URL provided
    }

    const book = await Book.create(bookData);

    res.status(201).json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

export const updateBook = async (req, res, next) => {
  try {
    const files = req.files;
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    // Update fields
    if (req.body.title) book.title = req.body.title;
    if (req.body.author) book.author = req.body.author;
    if (req.body.category) book.category = req.body.category;
    if (req.body.year) book.year = parseInt(req.body.year);
    if (req.body.description) book.description = req.body.description;
    if (req.body.pages !== undefined) book.pages = parseInt(req.body.pages) || 0;

    // Handle uploaded files
    if (files.coverImage && files.coverImage[0]) {
      const filename = files.coverImage[0].filename;
      book.cover = `/uploads/images/${filename}`;
    } else if (req.body.cover) {
      book.cover = req.body.cover;
    }

    if (files.pdfFile && files.pdfFile[0]) {
      const filename = files.pdfFile[0].filename;
      book.pdfUrl = `/uploads/pdfs/${filename}`;
    } else if (req.body.pdfUrl) {
      book.pdfUrl = req.body.pdfUrl;
    }

    await book.save();

    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const addReview = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    const { userName, email, rating, comment } = req.body;

    if (!userName || !rating || !comment) {
      res.status(400).json({
        success: false,
        message: 'User name, rating, and comment are required'
      });
      return;
    }

    book.reviews.push({
      userName,
      email,
      rating: parseInt(rating),
      comment,
      date: new Date(),
      status: 'pending'
    });

    await book.save();

    res.status(201).json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

export const approveReview = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    const review = book.reviews.find(r => r._id?.toString() === req.params.reviewId);

    if (!review) {
      res.status(404).json({
        success: false,
        message: 'Review not found'
      });
      return;
    }

    review.status = 'approved';
    await book.save();

    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

export const rejectReview = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    const review = book.reviews.find(r => r._id?.toString() === req.params.reviewId);

    if (!review) {
      res.status(404).json({
        success: false,
        message: 'Review not found'
      });
      return;
    }

    review.status = 'rejected';
    await book.save();

    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    const review = book.reviews.find(r => r._id?.toString() === req.params.reviewId);

    if (!review) {
      res.status(404).json({
        success: false,
        message: 'Review not found'
      });
      return;
    }

    Object.assign(review, req.body);
    await book.save();

    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404).json({
        success: false,
        message: 'Book not found'
      });
      return;
    }

    const reviewIndex = book.reviews.findIndex(r => r._id?.toString() === req.params.reviewId);
    
    if (reviewIndex === -1) {
      res.status(404).json({
        success: false,
        message: 'Review not found'
      });
      return;
    }

    book.reviews.splice(reviewIndex, 1);
    await book.save();

    res.json({
      success: true,
      message: 'Review deleted successfully',
      data: book
    });
  } catch (error) {
    next(error);
  }
};

