const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const maxAge = 3 * 24 * 60 * 60;
const createToken = (id) => {
    return jwt.sign({ id }, 'super_secret_key', {
        expiresIn: maxAge
    });
};

router.get('/register', (req, res) => {
    res.render('index', { page: 'register', error: null });
});

router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = await User.create({ username, email, password: hashedPassword });
        const token = createToken(user._id);
        res.cookie('jwt', token, { httpOnly: true, maxAge: maxAge * 1000 });
        res.redirect('/posts/feed');
    } catch (err) {
        res.render('index', { page: 'register', error: 'Failed to register. Username or email might be taken.' });
    }
});

router.get('/login', (req, res) => {
    res.render('index', { page: 'login', error: null });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user) {
            const auth = await bcrypt.compare(password, user.password);
            if (auth) {
                const token = createToken(user._id);
                res.cookie('jwt', token, { httpOnly: true, maxAge: maxAge * 1000 });
                return res.redirect('/posts/feed');
            }
        }
        res.render('index', { page: 'login', error: 'Incorrect email or password' });
    } catch (err) {
        res.render('index', { page: 'login', error: 'Login failed' });
    }
});

router.get('/logout', (req, res) => {
    res.cookie('jwt', '', { maxAge: 1 });
    res.redirect('/');
});

module.exports = router;
