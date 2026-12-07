// src/servicos/conta.js — as conversas do portal com a API sobre a CONTA
import { api } from "./api";

// POST /auth/login -> { token, usuario }; 401 se e-mail ou senha não conferem
export async function login(email, senha) {
  const resposta = await api.post("/auth/login", { email, senha });
  return resposta.data;
}

// POST /auth/registro -> o usuário criado (sempre ALUNO); 400 ou 409 lançam
export async function registrar(dados) {
  const resposta = await api.post("/auth/registro", dados);
  return resposta.data;
}

// GET /me -> o usuário do token
export async function buscarUsuarioLogado() {
  const resposta = await api.get("/me");
  return resposta.data;
}

// GET /me/inscricoes
// -> [{ id, criadaEm, evento: { id, titulo, data, local } }]
export async function listarMinhasInscricoes() {
  const resposta = await api.get("/me/inscricoes");
  return resposta.data;
}

// DESAFIO (Aula 12): DELETE /me/inscricoes/:id -> nada (204); 404 se não for sua
export async function cancelarInscricao(id) {
  await api.delete(`/me/inscricoes/${id}`);
}