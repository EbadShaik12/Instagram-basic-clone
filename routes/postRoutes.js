const express = require('express');
const router = express.Router();
const Post = require('../models/postModel');
const upload = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

// Pagination Feed Route
router.get('/feed', requireAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 4;
        const skip = (page - 1) * limit;

        const totalPosts = await Post.countDocuments();
        const totalPages = Math.ceil(totalPosts / limit);

        const posts = await Post.find()
            .populate('user', 'username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.render('index', {
            page: 'feed',
            posts,
            currentPage: page,
            totalPages,
            user: res.locals.user
        });

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Profile Route
router.get('/profile', requireAuth, async (req, res) => {
    try {
        const posts = await Post.find({ user: res.locals.user._id }).sort({ createdAt: -1 });
        res.render('index', { page: 'profile', posts, user: res.locals.user });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Like/Unlike Post Route
router.post('/like/:id', requireAuth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).send('Post not found');
        }

        const userId = res.locals.user._id;
        const index = post.likes.indexOf(userId);

        if (index === -1) {
            post.likes.push(userId);
        } else {
            post.likes.splice(index, 1);
        }

        await post.save();
        res.redirect(req.get('referer') || '/posts/feed');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Render Create Post Form
router.get('/create', requireAuth, (req, res) => {
    res.render('index', { page: 'create' });
});

// Handle Post Creation (with multer upload)
router.post('/create', requireAuth, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('Please upload an image');
        }

        const newPost = new Post({
            caption: req.body.caption,
            image: '/uploads/' + req.file.filename,
            user: res.locals.user._id
        });

        await newPost.save();
        res.redirect('/posts/feed');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error creating post');
    }
});

// Edit Post Page
router.get('/edit/:id', requireAuth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).send('Post not found');
        }

        // Check ownership
        if (post.user.toString() !== res.locals.user._id.toString()) {
            return res.status(403).send('Not authorized to edit this post');
        }

        res.render('index', { page: 'edit', post });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error finding post');
    }
});

// Update Post Route
router.post('/edit/:id', requireAuth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).send('Post not found');
        }

        if (post.user.toString() !== res.locals.user._id.toString()) {
            return res.status(403).send('Not authorized to update this post');
        }

        post.caption = req.body.caption;
        await post.save();

        res.redirect('/posts/feed');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error updating post');
    }
});

// Delete Post Route
router.post('/delete/:id', requireAuth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).send('Post not found');
        }

        if (post.user.toString() !== res.locals.user._id.toString()) {
            return res.status(403).send('Not authorized to delete this post');
        }

        // Remove image file
        const imagePath = path.join(__dirname, '../public', post.image);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        await Post.findByIdAndDelete(req.params.id);
        res.redirect('/posts/feed');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error deleting post');
    }
});

module.exports = router;
