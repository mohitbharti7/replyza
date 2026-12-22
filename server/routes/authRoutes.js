import { Router } from 'express';
import bcrypt from 'bcryptjs';
import {
  findUserByEmail,
  findUserById,
  findUserByIdWithPassword,
  createUser,
  updateUserProfile,
  updateUserPassword,
  deleteUserAccount,
  getUserCredits
} from '../services/storageService.js';
import { signToken, requireAuth } from '../middleware/authMiddleware.js';
import { authLimiter, sensitiveActionLimiter } from '../middleware/rateLimiter.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/register
 */
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, error: 'Name, email and password must be valid text.' });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ success: false, error: 'Name, email and password are required.' });
    }

    if (cleanName.length > 80) {
      return res.status(400).json({ success: false, error: 'Name cannot exceed 80 characters.' });
    }

    if (cleanEmail.length > 120 || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ success: false, error: 'Password must be between 6 and 128 characters.' });
    }

    const existingUser = await findUserByEmail(cleanEmail);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await createUser({ name: cleanName, email: cleanEmail, passwordHash });
    const userId = newUser.id || newUser._id.toString();

    const token = signToken({ id: userId, email: newUser.email, name: newUser.name });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      data: {
        token,
        user: {
          id: userId,
          name: newUser.name,
          email: newUser.email,
          credits: newUser.credits,
          bonusClaimed: newUser.bonusClaimed
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/auth/register:', error);
    return res.status(500).json({ success: false, error: 'Server error during registration.' });
  }
});

/**
 * POST /api/auth/login
 */
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, error: 'Email and password must be valid text.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password || cleanEmail.length > 120 || password.length > 128) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const user = await findUserByEmail(cleanEmail);
    if (!user) {
      return res.status(400).json({ success: false, error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Invalid email or password.' });
    }

    const userId = user.id || user._id.toString();
    const token = signToken({ id: userId, email: user.email, name: user.name });
    const creditsInfo = await getUserCredits(userId);

    return res.json({
      success: true,
      message: 'Login successful!',
      data: {
        token,
        user: {
          id: userId,
          name: user.name,
          email: user.email,
          credits: creditsInfo?.credits ?? user.credits,
          bonusClaimed: creditsInfo?.bonusClaimed ?? user.bonusClaimed
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/auth/login:', error);
    return res.status(500).json({ success: false, error: 'Server error during login.' });
  }
});

/**
 * GET /api/auth/me
 */
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    const creditsInfo = await getUserCredits(req.user.id);

    return res.json({
      success: true,
      data: {
        user: {
          id: req.user.id,
          name: user.name,
          email: user.email,
          credits: creditsInfo.credits,
          maxCredits: creditsInfo.maxCredits,
          bonusClaimed: creditsInfo.bonusClaimed
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/auth/me:', error);
    return res.status(500).json({ success: false, error: 'Server error retrieving user profile.' });
  }
});

/**
 * PUT /api/auth/profile
 * Update user profile details (e.g. name)
 */
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name } = req.body || {};

    if (!name || typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
      return res.status(400).json({ success: false, error: 'Valid name (1-80 characters) is required.' });
    }

    const updatedUser = await updateUserProfile(req.user.id, { name: name.trim() });
    if (!updatedUser) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    return res.json({
      success: true,
      message: 'Profile updated successfully!',
      data: {
        user: {
          id: req.user.id,
          name: updatedUser.name,
          email: updatedUser.email
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/auth/profile:', error);
    return res.status(500).json({ success: false, error: 'Failed to update profile.' });
  }
});

/**
 * PUT /api/auth/change-password
 * Change password by verifying current password first
 */
router.put('/change-password', sensitiveActionLimiter, requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current password and new password are required.' });
    }

    if (newPassword.length < 6 || newPassword.length > 128) {
      return res.status(400).json({ success: false, error: 'New password must be between 6 and 128 characters.' });
    }

    const user = await findUserByIdWithPassword(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Incorrect current password.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await updateUserPassword(req.user.id, passwordHash);

    return res.json({
      success: true,
      message: 'Password changed successfully!'
    });
  } catch (error) {
    console.error('Error in /api/auth/change-password:', error);
    return res.status(500).json({ success: false, error: 'Failed to change password.' });
  }
});

/**
 * DELETE /api/auth/account
 * Delete user account and associated history
 */
router.delete('/account', sensitiveActionLimiter, requireAuth, async (req, res) => {
  try {
    const deleted = await deleteUserAccount(req.user.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'User account not found.' });
    }

    return res.json({
      success: true,
      message: 'Account deleted successfully.'
    });
  } catch (error) {
    console.error('Error in /api/auth/account:', error);
    return res.status(500).json({ success: false, error: 'Failed to delete account.' });
  }
});

export default router;

