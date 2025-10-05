const Task = require('../models/Task');
const Joi = require('joi');

const taskSchema = Joi.object({
    title: Joi.string().min(1).max(200).required(),
    description: Joi.string().allow('', null)
});

exports.listTasks = async (req, res, next) => {
    try {
        // Default filter: show all except deleted
        let filter = { user: req.session.userId, status: { $ne: 'deleted' } };

        // Status filter
        let filterStatus = req.query.status || 'all';
        if (filterStatus === 'pending') filter.status = 'pending';
        if (filterStatus === 'completed') filter.status = 'completed';

        // Sort filter
        let sortOption = req.query.sort || 'newest';
        let sortQuery = {};

        if (sortOption === 'oldest') sortQuery.createdAt = 1;
        else if (sortOption === 'az') sortQuery.title = 1;
        else if (sortOption === 'za') sortQuery.title = -1;
        else sortQuery.createdAt = -1; // newest first (default)

        // Fetch
        const tasks = await Task.find(filter).sort(sortQuery);

        // Render page with selected filters
        res.render('index', {
            tasks,
            filterStatus,
            sortOption
        });
    } catch (err) {
        next(err);
    }
};

exports.createTask = async (req, res, next) => {
    try {
        const { error, value } = taskSchema.validate(req.body);
        if (error)
            return res.status(400).render('index', {
                error: error.message,
                tasks: []
            });

        await Task.create({ user: req.session.userId, ...value });
        res.redirect('/tasks');
    } catch (err) {
        next(err);
    }
};

exports.completeTask = async (req, res, next) => {
    try {
        await Task.updateOne(
            { _id: req.params.id, user: req.session.userId },
            { status: 'completed' }
        );
        res.redirect('/tasks');
    } catch (err) {
        next(err);
    }
};

exports.deleteTask = async (req, res, next) => {
    try {
        await Task.updateOne(
            { _id: req.params.id, user: req.session.userId },
            { status: 'deleted' }
        );
        res.redirect('/tasks');
    } catch (err) {
        next(err);
    }
};

exports.restoreTask = async (req, res, next) => {
    try {
        await Task.updateOne(
            { _id: req.params.id, user: req.session.userId },
            { status: 'pending' }
        );
        res.redirect('/tasks');
    } catch (err) {
        next(err);
    }
};
