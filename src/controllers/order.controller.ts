import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { sendResponse } from "../lib/response";
import { OrderStatus } from '../../prisma/generated/prisma/client';
import { AuthRequest } from '../middleware/auth';

export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return sendResponse(res, 401, 'Unauthorized');

    const orders = await prisma.order.findMany({
      where: { userId, isDeleted: false },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: { product: true }
        }
      }
    });
    return sendResponse(res, 200, 'Orders retrieved successfully', orders);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving orders');
  }
};

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { customerName, phone, address, totalAmount, userId, items } = req.body;
    
    // items should be an array of { productId, quantity, price }
    const order = await prisma.order.create({
      data: { 
        customerName, 
        phone, 
        address, 
        totalAmount, 
        userId,
        items: {
          create: items?.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          })) || []
        }
      },
      include: { items: true }
    });
    return sendResponse(res, 201, 'Order created successfully', order);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'Error creating order');
  }
};

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { isDeleted: false },
      include: {
        items: {
          include: { product: true }
        }
      }
    });
    return sendResponse(res, 200, 'Orders retrieved successfully', orders);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving orders');
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const order = await prisma.order.findFirst({
      where: { id, isDeleted: false },
      include: {
        items: {
          include: { product: true }
        }
      }
    });
    if (!order) return sendResponse(res, 404, 'Order not found');
    return sendResponse(res, 200, 'Order retrieved successfully', order);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving order');
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    if (!Object.values(OrderStatus).includes(status)) {
      return sendResponse(res, 400, 'Invalid status');
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });
    return sendResponse(res, 200, 'Order status updated successfully', order);
  } catch (error) {
    return sendResponse(res, 500, 'Error updating order status');
  }
};

// Soft delete
export const deleteOrder = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.order.update({
      where: { id },
      data: { isDeleted: true },
    });
    return sendResponse(res, 200, 'Order deleted successfully');
  } catch (error) {
    return sendResponse(res, 500, 'Error deleting order');
  }
};
