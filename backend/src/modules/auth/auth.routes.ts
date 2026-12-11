import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middleware/validate.middleware.js';
import { env } from '../../config/env.js';
import { authController } from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.schema.js';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === 'test' ? 1000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many auth attempts, please try again later' },
  },
});

export const authRouter = Router();

authRouter.post('/register', authLimiter, validate({ body: registerSchema }), (req, res) =>
  authController.register(req, res),
);

authRouter.post('/login', authLimiter, validate({ body: loginSchema }), (req, res) =>
  authController.login(req, res),
);
