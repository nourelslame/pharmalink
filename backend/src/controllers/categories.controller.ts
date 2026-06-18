import { Request, Response } from 'express';
import * as categoriesService from '../services/categories.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getCategories = async (req: Request, res: Response) => {
  const categories = await categoriesService.getCategories();
  res.json(new ApiResponse(categories));
};

export const getCategoryById = async (req: Request, res: Response) => {
  const category = await categoriesService.getCategoryById(req.params.id);
  res.json(new ApiResponse(category));
};

export const createCategory = async (req: AuthenticatedRequest, res: Response) => {
  const category = await categoriesService.createCategory(req.body);
  res.status(201).json(new ApiResponse(category, 'Category created successfully'));
};

export const updateCategory = async (req: AuthenticatedRequest, res: Response) => {
  const category = await categoriesService.updateCategory(req.params.id, req.body);
  res.json(new ApiResponse(category, 'Category updated successfully'));
};

export const deleteCategory = async (req: AuthenticatedRequest, res: Response) => {
  await categoriesService.deleteCategory(req.params.id);
  res.json(new ApiResponse(null, 'Category deleted successfully'));
};
