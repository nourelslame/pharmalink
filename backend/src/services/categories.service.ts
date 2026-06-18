import { Category, ICategory } from '../models/Category';
import { ApiError } from '../utils/ApiError';

export const getCategories = async () => {
  return Category.find().populate('parentCategory');
};

export const getCategoryById = async (id: string) => {
  const category = await Category.findById(id).populate('parentCategory');
  if (!category) {
    throw new ApiError(404, 'NOT_FOUND', 'Category not found');
  }
  return category;
};

export const createCategory = async (data: Partial<ICategory>) => {
  const existing = await Category.findOne({ slug: data.slug });
  if (existing) {
    throw new ApiError(409, 'CONFLICT', 'Category slug already exists');
  }
  return Category.create(data);
};

export const updateCategory = async (id: string, data: Partial<ICategory>) => {
  const category = await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!category) {
    throw new ApiError(404, 'NOT_FOUND', 'Category not found');
  }
  return category;
};

export const deleteCategory = async (id: string) => {
  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    throw new ApiError(404, 'NOT_FOUND', 'Category not found');
  }
  return category;
};
