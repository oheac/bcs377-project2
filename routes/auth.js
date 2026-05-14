const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Sign up page
router.get('/signup', (req, res) => {
    res.render('signup');
});

// Sign up handler
router.post('/signup', async (req, res) => {
    try {
        const { username, email, password, confirmPassword } = req.body;

        // Validate input
        if (!username || !email || !password || !confirmPassword) {
            return res.render('signup', { error: 'All fields are required' });
        }

        if (password !== confirmPassword) {
            return res.render('signup', { error: 'Passwords do not match' });
        }

        // Check if user exists
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.render('signup', { error: 'Email or username already exists' });
        }

        // Create new user
        const user = new User({ username, email, password });
        await user.save();

        // Set session
        req.session.userId = user._id;
        req.session.username = user.username;

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.render('signup', { error: 'Error creating account' });
    }
});

// Sign in page
router.get('/signin', (req, res) => {
    res.render('signin');
});

// Sign in handler
router.post('/signin', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('signin', { error: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.render('signin', { error: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.render('signin', { error: 'Invalid email or password' });
        }

        // Set session
        req.session.userId = user._id;
        req.session.username = user.username;

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.render('signin', { error: 'Error signing in' });
    }
});

// Sign out
router.get('/signout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error(err);
        }
        res.redirect('/signin');
    });
});

module.exports = router;
