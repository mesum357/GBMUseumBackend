import Blog from '../models/Blog.js';

export const getBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const includeAllComments = req.query.includeAllComments === 'true';

    let blogs = await Blog.find()
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    // If not admin, filter out non-approved comments
    if (!includeAllComments) {
      blogs = blogs.map(blog => {
        const blogObj = blog.toObject();
        blogObj.comments = blogObj.comments.filter(comment => comment.status === 'approved');
        return blogObj;
      });
    }

    const total = await Blog.countDocuments();

    res.json({
      success: true,
      data: blogs,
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

export const getBlogById = async (req, res, next) => {
  try {
    const includeAllComments = req.query.includeAllComments === 'true';
    let blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    // If not admin, filter out non-approved comments
    if (!includeAllComments) {
      const blogObj = blog.toObject();
      blogObj.comments = blogObj.comments.filter(comment => comment.status === 'approved');
      blog = blogObj;
    }

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

export const getBlogsByCategory = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ category: req.params.category })
      .sort({ date: -1 });

    res.json({
      success: true,
      data: blogs
    });
  } catch (error) {
    next(error);
  }
};

export const searchBlogs = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
      return;
    }

    const blogs = await Blog.find({
      $text: { $search: query }
    }).sort({ score: { $meta: 'textScore' } });

    res.json({
      success: true,
      data: blogs
    });
  } catch (error) {
    next(error);
  }
};

export const createBlog = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.image = `/uploads/blogs/${req.file.filename}`;
    }
    
    const blog = await Blog.create(req.body);

    res.status(201).json({
      success: true,
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

export const updateBlog = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.image = `/uploads/blogs/${req.file.filename}`;
    }

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Blog deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    const { userName, email, content } = req.body;

    if (!userName || !content) {
      res.status(400).json({
        success: false,
        message: 'User name and content are required'
      });
      return;
    }

    blog.comments.push({
      userName,
      email,
      content,
      date: new Date(),
      status: 'pending'
    });

    await blog.save();

    res.status(201).json({
      success: true,
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

export const approveComment = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    const comment = blog.comments.find(c => c._id?.toString() === req.params.commentId);

    if (!comment) {
      res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
      return;
    }

    comment.status = 'approved';
    await blog.save();

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

export const rejectComment = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    const comment = blog.comments.find(c => c._id?.toString() === req.params.commentId);

    if (!comment) {
      res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
      return;
    }

    comment.status = 'rejected';
    await blog.save();

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

// Like/Unlike blog post
export const toggleLike = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    // Get user identifier - priority: authenticated user ID > clientId from body > IP address
    let userIdentifier;
    if (req.user && req.user._id) {
      userIdentifier = `user_${req.user._id.toString()}`;
    } else if (req.body.clientId) {
      userIdentifier = `client_${req.body.clientId}`;
    } else {
      // Use IP address as fallback identifier
      const ip = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for']?.split(',')[0] || 'unknown';
      userIdentifier = `ip_${ip}`;
    }

    // Check if user already liked this post
    const likedIndex = blog.likes.indexOf(userIdentifier);
    const isLiked = likedIndex !== -1;

    if (isLiked) {
      // Unlike: remove from likes array
      blog.likes.splice(likedIndex, 1);
      blog.likeCount = blog.likes.length; // Use array length for accuracy
    } else {
      // Like: add to likes array
      blog.likes.push(userIdentifier);
      blog.likeCount = blog.likes.length; // Use array length for accuracy
    }

    await blog.save();

    res.json({
      success: true,
      data: {
        liked: !isLiked,
        likeCount: blog.likeCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get like status for a blog post
export const getLikeStatus = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
      return;
    }

    // Get user identifier - priority: authenticated user ID > clientId from query > IP address
    let userIdentifier;
    if (req.user && req.user._id) {
      userIdentifier = `user_${req.user._id.toString()}`;
    } else if (req.query.clientId) {
      userIdentifier = `client_${req.query.clientId}`;
    } else {
      const ip = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for']?.split(',')[0] || 'unknown';
      userIdentifier = `ip_${ip}`;
    }

    const isLiked = blog.likes.includes(userIdentifier);

    res.json({
      success: true,
      data: {
        liked: isLiked,
        likeCount: blog.likeCount || blog.likes.length
      }
    });
  } catch (error) {
    next(error);
  }
};

