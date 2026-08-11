const express = require('express');
const router = express.Router();
const userController = require('./user.controller');
const { protect } = require('../../shared/middlewares/auth.middleware');

router.get('/', protect, userController.getAllUsers);
router.post('/', protect, userController.createUser);
router.put('/:id', protect, userController.updateUser);
router.delete('/:id', protect, userController.deleteUser);
router.post('/:id/block', protect, userController.blockUser);
router.post('/:id/unblock', protect, userController.unblockUser);

module.exports = router;
