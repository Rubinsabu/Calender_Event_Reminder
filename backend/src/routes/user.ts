import { Router } from 'express';
import { User } from '../models/User';
import { authMiddleware, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// Update user phone number
router.post('/phone', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { phoneNumber } = req.body;
    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { phoneNumber },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ success: true, phoneNumber: user.phoneNumber });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
