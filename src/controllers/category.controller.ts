import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendResponse } from '../lib/response';

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, description, image } = req.body;
    const category = await prisma.category.create({
      data: { name, description, image },
    });
    return sendResponse(res, 201, 'Category created successfully', category);
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return sendResponse(res, 400, 'Category with this name already exists');
    }
    return sendResponse(res, 500, 'Error creating category');
  }
};

export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isDeleted: false },
    });
    return sendResponse(res, 200, 'Categories retrieved successfully', categories);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving categories');
  }
};

export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
    });
    if (!category) return sendResponse(res, 404, 'Category not found');
    return sendResponse(res, 200, 'Category retrieved successfully', category);
  } catch (error) {
    return sendResponse(res, 500, 'Error retrieving category');
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, description, image } = req.body;
    const category = await prisma.category.update({
      where: { id },
      data: { name, description, image },
    });
    return sendResponse(res, 200, 'Category updated successfully', category);
  } catch (error) {
    return sendResponse(res, 500, 'Error updating category');
  }
};

// Soft delete
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) return sendResponse(res, 404, 'Category not found');

    await prisma.category.update({
      where: { id },
      data: { 
        isDeleted: true,
        name: `${category.name}_deleted_${Date.now()}`,
        description: null,
        image: null
      },
    });
    return sendResponse(res, 200, 'Category deleted successfully');
  } catch (error) {
    return sendResponse(res, 500, 'Error deleting category');
  }
};
