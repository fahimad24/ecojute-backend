import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendResponse } from '../lib/response';

export const getAdminStats = async (req: Request, res: Response) => {
  try {
    const [totalProducts, totalOrders, totalUsers, revenueResult] = await Promise.all([
      prisma.product.count({ where: { isDeleted: false } }),
      prisma.order.count({ where: { isDeleted: false } }),
      prisma.user.count({ where: { isDeleted: false } }),
      prisma.order.aggregate({
        where: { isDeleted: false, status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true }
      })
    ]);

    const totalRevenue = revenueResult._sum.totalAmount || 0;

    return sendResponse(res, 200, 'Stats retrieved', {
      totalProducts,
      totalOrders,
      totalUsers,
      totalRevenue
    });
  } catch (error) {
    console.error('Stats error:', error);
    return sendResponse(res, 500, 'Error retrieving stats');
  }
};

export const getRecentOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: { select: { name: true, email: true } } }
    });
    return sendResponse(res, 200, 'Recent orders retrieved', orders);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving recent orders');
  }
};
