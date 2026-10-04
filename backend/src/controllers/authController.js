const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../middleware/auth');
const logger = require('../utils/logger');

const authController = {
  register: async (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required.' });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
      }

      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const user = new User({
        name,
        email: email.toLowerCase(),
        passwordHash
      });

      await user.save();

      const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
      logger.info('USER_REGISTERED', { userId: user._id, email: user.email });

      return res.status(201).json({
        message: 'Account created successfully',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          targetRole: user.targetRole,
          experienceLevel: user.experienceLevel,
          skills: user.skills
        }
      });
    } catch (err) {
      logger.error('REGISTER_ERROR', err);
      return res.status(500).json({ message: 'Registration failed.', error: err.message });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
      logger.info('USER_LOGGED_IN', { userId: user._id, email: user.email });

      return res.json({
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          targetRole: user.targetRole,
          experienceLevel: user.experienceLevel,
          skills: user.skills
        }
      });
    } catch (err) {
      logger.error('LOGIN_ERROR', err);
      return res.status(500).json({ message: 'Login failed.', error: err.message });
    }
  },

  me: async (req, res) => {
    try {
      return res.json({ user: req.user });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to retrieve profile.', error: err.message });
    }
  },

  updateProfile: async (req, res) => {
    try {
      const { targetRole, experienceLevel, skills } = req.body;
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found.' });

      if (targetRole !== undefined) user.targetRole = targetRole;
      if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
      if (skills !== undefined) user.skills = skills;

      await user.save();
      return res.json({ message: 'Profile updated successfully', user });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to update profile.', error: err.message });
    }
  }
};

module.exports = authController;
