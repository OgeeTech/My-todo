const User = require('../models/User');
const Joi = require('joi');

const schema = Joi.object({
    username: Joi.string().min(3).max(30).required(),
    password: Joi.string().min(6).required()
});

exports.getRegister = (req, res) => {
    res.render('register', { error: null });
};

exports.getLogin = (req, res) => {
    res.render('login', { error: null });
};

exports.postRegister = async (req, res, next) => {
    try {
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.status(400).render('register', { error: error.message });
        }

        const { username, password } = value;
        const existing = await User.findOne({ username });

        if (existing) {
            return res.status(400).render('register', { error: 'Username already taken' });
        }

        const user = await User.createUser(username, password);
        req.session.userId = user._id;

        res.redirect('/tasks');
    } catch (err) {
        console.error('Error during registration:', err);
        next(err);
    }
};

exports.postLogin = async (req, res, next) => {
    try {
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.status(400).render('login', { error: error.message });
        }

        const { username, password } = value;
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(400).render('login', { error: 'Invalid username or password' });
        }

        const ok = await user.verifyPassword(password);
        if (!ok) {
            return res.status(400).render('login', { error: 'Invalid username or password' });
        }

        req.session.userId = user._id;
        res.redirect('/tasks');
    } catch (err) {
        console.error('Error during login:', err);
        next(err);
    }
};

exports.postLogout = (req, res) => {
    req.session.destroy(() => res.redirect('/login'));
};
