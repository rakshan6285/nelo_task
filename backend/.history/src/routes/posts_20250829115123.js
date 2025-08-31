import express from 'express';
import Post from '../models/Post.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Public: list posts with pagination (newest first)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Post.find().populate('author', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Post.countDocuments()
    ]);

    res.json({
      data: items.map(p => ({
        id: p._id,
        title: p.title,
        content: p.content,
        author: p.author?.name || 'Unknown',
        authorId: p.author?._id,
        createdAt: p.createdAt
      })),
      page, limit, total
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const p = await Post.findById(req.params.id).populate('author', 'name email');
    if (!p) return res.status(404).json({ message: 'Not found' });
    res.json({
      id: p._id,
      title: p.title,
      content: p.content,
      author: p.author?.name || 'Unknown',
      authorId: p.author?._id,
      createdAt: p.createdAt
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Protected: create post
router.post('/', auth, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });
    const p = await Post.create({ title, content, author: req.user.id });
    res.status(201).json({ id: p._id, title: p.title, content: p.content, authorId: req.user.id, createdAt: p.createdAt });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
