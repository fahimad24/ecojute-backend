import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendResponse } from '../lib/response';

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, price, size, material, categoryId, images, features } = req.body;
    const product = await prisma.product.create({
      data: { name, description, price, size, material, categoryId, images, features },
    });
    return sendResponse(res, 201, 'Product created successfully', product);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'Error creating product');
  }
};

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const search = req.query.search as string;
    const categoryId = req.query.category as string;
    
    const whereClause: any = { isDeleted: false };
    
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: { category: true },
    });
    return sendResponse(res, 200, 'Products retrieved successfully', products);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving products');
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const product = await prisma.product.findFirst({
      where: { id, isDeleted: false },
      include: { category: true },
    });
    if (!product) return sendResponse(res, 404, 'Product not found');
    return sendResponse(res, 200, 'Product retrieved successfully', product);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving product');
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, description, price, size, material, categoryId, images, features } = req.body;
    const product = await prisma.product.update({
      where: { id },
      data: { name, description, price, size, material, categoryId, images, features },
    });
    return sendResponse(res, 200, 'Product updated successfully', product);
  } catch (error) {
    return sendResponse(res, 500, 'Error updating product');
  }
};

// Soft delete
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.product.update({
      where: { id },
      data: { isDeleted: true },
    });
    return sendResponse(res, 200, 'Product deleted successfully');
  } catch (error) {
    return sendResponse(res, 500, 'Error deleting product');
  }
};
