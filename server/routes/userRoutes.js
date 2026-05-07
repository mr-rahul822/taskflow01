const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser, changePassword } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateProfileValidation, changePasswordValidation } = require('../utils/validators');

router.get('/', protect, getUsers);
router.get('/:id', protect, getUser);
router.put('/:id', protect, updateProfileValidation, validate, updateUser);
router.put('/:id/password', protect, changePasswordValidation, validate, changePassword);

module.exports = router;
