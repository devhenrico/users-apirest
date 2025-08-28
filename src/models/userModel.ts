import { randomUUID } from "node:crypto";
import { z } from "zod";

export const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
});

export const createUserSchema = userSchema.omit({ id: true }).extend({
  password: z.string().min(5),
});

export const updateUserSchema = createUserSchema.partial();

export const userResponseSchema = userSchema.omit({ password: true });

export type User = z.infer<typeof userSchema>;
export type CreateUserRequest = z.infer<typeof createUserSchema>;
export type UpdateUserRequest = z.infer<typeof updateUserSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;

const users: User[] = [];

export const createUser = (data: CreateUserRequest): User => {
  const user = { id: randomUUID(), ...data };
  users.push(user);
  return user;
};

export const findAllUsers = () => users;
export const findUserById = (id: string) => users.find((u) => u.id === id);
export const findUserByEmail = (email: string, excludeId?: string) =>
  users.find((u) => u.email === email && u.id !== excludeId);

export const updateUser = (id: string, data: UpdateUserRequest) => {
  const user = findUserById(id);
  if (!user) return;
  Object.assign(user, data);
  return user;
};

export const deleteUser = (id: string) => {
  const i = users.findIndex((u) => u.id === id);
  return i !== -1 && !!users.splice(i, 1);
};
