import type { FastifyRequest, FastifyReply } from "fastify";
import {
  createUser,
  findAllUsers,
  findUserById,
  updateUser,
  deleteUser,
  findUserByEmail,
  type CreateUserRequest,
  type UpdateUserRequest,
  type UserResponse,
} from "../models/userModel";

const handleError = (reply: FastifyReply, error: unknown, msg: string) => {
  reply.log.error(error, msg);
  return reply
    .code(500)
    .send({ success: false, error: "Erro interno do servidor" });
};

export const getAllUsers = async (_: FastifyRequest, reply: FastifyReply) => {
  try {
    const data: UserResponse[] = findAllUsers().map(({ password, ...u }) => u);
    return reply
      .code(200)
      .send({ success: true, data, message: "Usuários listados" });
  } catch (e) {
    return handleError(reply, e, "Erro ao listar");
  }
};

export const getUserById = async (
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    const user = findUserById(req.params.id);
    if (!user)
      return reply
        .code(404)
        .send({ success: false, error: "Usuário não encontrado" });
    const { password, ...data } = user;
    return reply
      .code(200)
      .send({ success: true, data, message: "Usuário encontrado" });
  } catch (e) {
    return handleError(reply, e, "Erro ao buscar");
  }
};

export const createUserHandler = async (
  req: FastifyRequest<{ Body: CreateUserRequest }>,
  reply: FastifyReply
) => {
  try {
    if (findUserByEmail(req.body.email))
      return reply
        .code(409)
        .send({ success: false, error: "Email já cadastrado" });

    const { password, ...data } = createUser(req.body);
    return reply
      .code(201)
      .send({ success: true, data, message: "Usuário criado" });
  } catch (e) {
    return handleError(reply, e, "Erro ao criar");
  }
};

export const updateUserHandler = async (
  req: FastifyRequest<{ Params: { id: string }; Body: UpdateUserRequest }>,
  reply: FastifyReply
) => {
  try {
    if (!findUserById(req.params.id))
      return reply
        .code(404)
        .send({ success: false, error: "Usuário não encontrado" });
    if (req.body.email && findUserByEmail(req.body.email, req.params.id))
      return reply
        .code(409)
        .send({ success: false, error: "Email já cadastrado" });

    const updated = updateUser(req.params.id, req.body);
    if (!updated)
      return reply
        .code(404)
        .send({ success: false, error: "Usuário não encontrado" });

    const { password, ...data } = updated;
    return reply
      .code(200)
      .send({ success: true, data, message: "Usuário atualizado" });
  } catch (e) {
    return handleError(reply, e, "Erro ao atualizar");
  }
};

export const deleteUserHandler = async (
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    if (!deleteUser(req.params.id))
      return reply
        .code(404)
        .send({ success: false, error: "Usuário não encontrado" });

    return reply.code(200).send({ success: true, message: "Usuário deletado" });
  } catch (e) {
    return handleError(reply, e, "Erro ao deletar");
  }
};
