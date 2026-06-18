import { User, IUser } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { hashPassword } from '../utils/bcrypt';

export const getProfile = async (id: string) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
  return user;
};

export const updateProfile = async (id: string, data: Partial<IUser>) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');

  if (data.fullName) user.fullName = data.fullName;
  if (data.phone) user.phone = data.phone;
  if (data.preferredLanguage) user.preferredLanguage = data.preferredLanguage;
  if (data.avatar) user.avatar = data.avatar;

  await user.save();
  return user;
};

export const changePassword = async (id: string, password: string) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');

  user.password = await hashPassword(password);
  await user.save();
};

export const getAllUsers = async (query: any) => {
  const { role, isActive, search, page = 1, limit = 20 } = query;
  const filter: any = {};

  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    User.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    },
  };
};

export const updateUserStatus = async (id: string, isActive: boolean) => {
  const user = await User.findByIdAndUpdate(id, { isActive }, { new: true });
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
  return user;
};
