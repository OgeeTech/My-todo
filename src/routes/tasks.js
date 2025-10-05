const express = require('express');
const router = express.Router();
const { ensureLoggedIn } = require('../middlewares/authMiddleware');
const taskController = require('../controllers/taskController');

router.use(ensureLoggedIn);

// UI route - list & create form
router.get('/', taskController.listTasks);

// create task
router.post('/', taskController.createTask);

// mark completed
router.post('/:id/complete', taskController.completeTask);

// soft-delete
router.post('/:id/delete', taskController.deleteTask);

// optional: restore from deleted to pending (if you want)
router.post('/:id/restore', taskController.restoreTask);

module.exports = router;
