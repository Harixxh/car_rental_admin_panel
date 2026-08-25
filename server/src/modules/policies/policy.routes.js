const express = require('express');
const router = express.Router();
const policyController = require('./policy.controller');
const { protect } = require('../../shared/middlewares/auth.middleware');

router.get('/', protect, policyController.getAllPolicies);
router.get('/:policy_type', protect, policyController.getPolicyByType);
router.put('/:policy_type', protect, policyController.upsertPolicy);

module.exports = router;
