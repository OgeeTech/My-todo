const express = require('express');
const expressLayouts = require('express-ejs-layouts'); // <-- make sure you installed this
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const logger = require('./config/logger');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const errorHandler = require('./middlewares/errorHandler');

const app = express(); // ✅ declare app first!

// ✅ View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts); // must come AFTER express() and before routes
app.set('layout', 'layout'); // sets default layout file (layout.ejs)

// ✅ Middleware
app.use(helmet());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve static CSS/JS
app.use(morgan('dev'));

// ✅ Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'dev',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// ✅ Custom logger
app.use((req, res, next) => {
    logger.info('http_request', { method: req.method, url: req.originalUrl });
    next();
});

// ✅ Routes
app.use('/', authRoutes);
app.use('/tasks', taskRoutes);

// ✅ Home route
app.get('/', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    res.redirect('/tasks');
});

// ✅ Global error handler
app.use(errorHandler);

module.exports = app;
