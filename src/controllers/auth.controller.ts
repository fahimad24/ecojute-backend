import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { sendResponse } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return sendResponse(res, 401, 'Unauthorized');

    const user = await prisma.user.findUnique({
      where: { id: userId, isDeleted: false },
      select: { id: true, name: true, email: true, role: true }
    });

    if (!user) return sendResponse(res, 404, 'User not found');
    return sendResponse(res, 200, 'User retrieved successfully', user);
  } catch (error) {
    return sendResponse(res, 500, 'Internal server error');
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return sendResponse(res, 400, 'User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    return sendResponse(res, 201, 'User registered successfully', {
      id: user.id,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error('Register error:', error);
    return sendResponse(res, 500, 'Internal server error');
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findFirst({ where: { email, isDeleted: false } });
    if (!user) {
      return sendResponse(res, 401, 'Invalid credentials');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return sendResponse(res, 401, 'Invalid credentials');
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'super-secret',
      { expiresIn: '1d' }
    );

    return sendResponse(res, 200, 'Login successful', {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return sendResponse(res, 500, 'Internal server error');
  }
};
