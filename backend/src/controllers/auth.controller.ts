import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dbPromise from '../db/database';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export const login = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;
  const db = await dbPromise;

  try {
    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const passwordIsValid = await bcrypt.compare(password, user.password);

    if (!passwordIsValid) {
      res.status(401).json({ message: 'Invalid Password' });
      return;
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, {
      expiresIn: 86400 // 24 hours
    });

    res.status(200).json({
      id: user.id,
      username: user.username,
      accessToken: token
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error', error });
  }
};
