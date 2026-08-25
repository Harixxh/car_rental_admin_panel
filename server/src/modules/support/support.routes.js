const express = require('express');
const router = express.Router();
const supportController = require('./support.controller');
const { protect } = require('../../shared/middlewares/auth.middleware');

router.get('/', protect, supportController.getContacts);
router.post('/', protect, supportController.createContact);
router.put('/:id', protect, supportController.updateContact);
router.delete('/:id', protect, supportController.deleteContact);

module.exports = router;
