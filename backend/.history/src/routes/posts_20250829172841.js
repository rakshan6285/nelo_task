import express from 'express';
import Post from '../models/Post.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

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
router.patch('/:id', auth, async (req, res) => {
  try {
    const { title, content } = req.body;

    // Find post
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    // Check ownership
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    // Update only provided fields
    if (title) post.title = title;
    if (content) post.content = content;

    await post.save();

    res.json({
      id: post._id,
      title: post.title,
      content: post.content,
      authorId: post.author,
      updatedAt: post.updatedAt,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ DELETE - Delete Post (only by author)
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    // Check ownership
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;


export default router;
