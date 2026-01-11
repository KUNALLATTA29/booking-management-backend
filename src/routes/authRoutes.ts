import { Router, Request, Response } from 'express';
import { authService, RegisterDTO, LoginDTO } from '../services/authService';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body as RegisterDTO;

    if (!email || !password || !role) {
      res.status(400).json({ 
        error: 'Bad Request', 
        message: 'Email, password, and role are required' 
      });
      return;
    }

    if (role !== 'organizer' && role !== 'customer') {
      res.status(400).json({ 
        error: 'Bad Request', 
        message: 'Role must be either "organizer" or "customer"' 
      });
      return;
    }

    const user = await authService.register({ email, password, role });
    res.status(201).json(user);
  } catch (error) {
    if (error instanceof Error && error.message === 'Email already registered') {
      res.status(409).json({ error: 'Conflict', message: error.message });
      return;
    }
    res.status(500).json({ error: 'Internal Server Error', message: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as LoginDTO;

    if (!email || !password) {
      res.status(400).json({ 
        error: 'Bad Request', 
        message: 'Email and password are required' 
      });
      return;
    }

    const result = await authService.login({ email, password });
    res.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid credentials') {
      res.status(401).json({ error: 'Unauthorized', message: error.message });
      return;
    }
    res.status(500).json({ error: 'Internal Server Error', message: 'Login failed' });
  }
});

export default router;
