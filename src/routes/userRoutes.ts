import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
  getAllUsers,
  getUserById,
  createUserHandler,
  updateUserHandler,
  deleteUserHandler,
} from "../controllers/userController";
import { createUserSchema, updateUserSchema } from "../models/userModel";

const idParam = z.object({ id: z.string().uuid() });
const baseResponse = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  message: z.string().optional(),
  error: z.string().optional(),
});

export async function userRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    "/",
    {
      schema: {
        tags: ["users"],
        summary: "Listar usuários",
        response: { 200: baseResponse },
      },
    },
    getAllUsers
  );

  server.get(
    "/:id",
    {
      schema: {
        tags: ["users"],
        summary: "Buscar usuário por ID",
        params: idParam,
        response: { 200: baseResponse, 404: baseResponse },
      },
    },
    getUserById
  );

  server.post(
    "/",
    {
      schema: {
        tags: ["users"],
        summary: "Criar usuário",
        body: createUserSchema,
        response: { 201: baseResponse, 409: baseResponse },
      },
    },
    createUserHandler
  );

  server.put(
    "/:id",
    {
      schema: {
        tags: ["users"],
        summary: "Atualizar usuário",
        params: idParam,
        body: updateUserSchema,
        response: { 200: baseResponse, 404: baseResponse, 409: baseResponse },
      },
    },
    updateUserHandler
  );

  server.delete(
    "/:id",
    {
      schema: {
        tags: ["users"],
        summary: "Deletar usuário",
        params: idParam,
        response: { 200: baseResponse, 404: baseResponse },
      },
    },
    deleteUserHandler
  );
}
