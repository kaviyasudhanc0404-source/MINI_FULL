import { Router } from 'express';
import { PlatformReview } from '../models/PlatformReview.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Submit a platform review (public)
router.post('/', async (req, res) => {
  try {
    const { name, email, role, rating, review } = req.body;
    
    if (!name || !rating || !review) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    
    const newReview = new PlatformReview({
      name,
      email: email || undefined,
      role: role || 'Visitor',
      rating,
      review
    });
    
    await newReview.save();
    
    res.json({ 
      message: 'Thank you for your review! It will be published after admin approval.',
      review: newReview 
    });
  } catch (error: any) {
    console.error('Error submitting platform review:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get published reviews (public)
router.get('/published', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    
    const reviews = await PlatformReview.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(limit);
    
    const stats = await PlatformReview.aggregate([
      { $match: { isPublished: true } },
      { 
        $group: { 
          _id: null, 
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        } 
      }
    ]);
    
    res.json({
      reviews,
      stats: stats[0] || { avgRating: 0, totalReviews: 0 }
    });
  } catch (error: any) {
    console.error('Error fetching published reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all platform reviews (admin only)
router.get('/admin/all', requireAuth, async (req, res) => {
  try {
    if (req.auth!.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    
    const reviews = await PlatformReview.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await PlatformReview.countDocuments();
    
    res.json({
      reviews,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (error: any) {
    console.error('Error fetching all platform reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle publish status (admin only)
router.put('/:id/publish', requireAuth, async (req, res) => {
  try {
    if (req.auth!.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const review = await PlatformReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    review.isPublished = !review.isPublished;
    await review.save();
    
    res.json({ 
      message: `Review ${review.isPublished ? 'published' : 'unpublished'} successfully`,
      review 
    });
  } catch (error: any) {
    console.error('Error toggling publish status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a platform review (admin only)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    if (req.auth!.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const review = await PlatformReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    await review.deleteOne();
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting platform review:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
