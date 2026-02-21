const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const postRoutes = require('./postRoutes');
const { checkUser } = require('../middleware/auth');

router.use(checkUser);
router.use('/', authRoutes);
router.use('/posts', postRoutes);

router.get('/', (req, res) => {
    if (res.locals.user) {
        res.redirect('/posts/feed');
    } else {
        res.render('index', { page: 'home' });
    }
});

module.exports = router;
