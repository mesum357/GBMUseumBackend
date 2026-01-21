import Hero from '../models/Hero.js';

export const getHeroes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const heroes = await Hero.find()
      .sort({ position: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Hero.countDocuments();

    res.json({
      success: true,
      data: heroes,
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

export const getHeroById = async (req, res, next) => {
  try {
    const hero = await Hero.findById(req.params.id);

    if (!hero) {
      res.status(404).json({
        success: false,
        message: 'Hero not found'
      });
      return;
    }

    res.json({
      success: true,
      data: hero
    });
  } catch (error) {
    next(error);
  }
};

export const getHeroesByCategory = async (req, res, next) => {
  try {
    const heroes = await Hero.find({ category: req.params.category })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: heroes
    });
  } catch (error) {
    next(error);
  }
};

export const searchHeroes = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
      return;
    }

    const heroes = await Hero.find({
      $text: { $search: query }
    }).sort({ score: { $meta: 'textScore' } });

    res.json({
      success: true,
      data: heroes
    });
  } catch (error) {
    next(error);
  }
};

export const createHero = async (req, res, next) => {
  try {
    const hero = await Hero.create(req.body);

    res.status(201).json({
      success: true,
      data: hero
    });
  } catch (error) {
    next(error);
  }
};

export const updateHero = async (req, res, next) => {
  try {
    const hero = await Hero.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!hero) {
      res.status(404).json({
        success: false,
        message: 'Hero not found'
      });
      return;
    }

    res.json({
      success: true,
      data: hero
    });
  } catch (error) {
    next(error);
  }
};

export const deleteHero = async (req, res, next) => {
  try {
    const hero = await Hero.findByIdAndDelete(req.params.id);

    if (!hero) {
      res.status(404).json({
        success: false,
        message: 'Hero not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Hero deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const reorderHeroes = async (req, res, next) => {
  try {
    const { heroIds } = req.body;

    if (!heroIds || !Array.isArray(heroIds)) {
      res.status(400).json({
        success: false,
        message: 'heroIds array is required'
      });
      return;
    }

    // Update positions based on array order
    const updatePromises = heroIds.map((id, index) =>
      Hero.findByIdAndUpdate(id, { position: index }, { new: true })
    );

    await Promise.all(updatePromises);

    res.json({
      success: true,
      message: 'Heroes reordered successfully'
    });
  } catch (error) {
    next(error);
  }
};

