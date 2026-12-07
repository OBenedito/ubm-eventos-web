// src/servicos/eventos.js — uma função para cada conversa com a API
import { api } from "./api";

// GET /eventos -> a lista de eventos
export async function listarEventos() {
  const resposta = await api.get("/eventos");
  return resposta.data;
}

// GET /eventos/:id -> um evento
export async function buscarEvento(id) {
  const resposta = await api.get(`/eventos/${id}`);
  return resposta.data;
}

// POST /eventos -> o evento criado, já com o id do banco
export async function criarEvento(evento) {
  const resposta = await api.post("/eventos", evento);
  return resposta.data;
}

// DELETE /eventos/:id -> 204, não há nada a devolver
export async function excluirEvento(id) {
  await api.delete(`/eventos/${id}`);
}

// ALTERADO (Aula 12): sem corpo — quem se inscreve é o dono do token,
// que o interceptor anexa ao pedido
export async function inscrever(eventoId) {
  const resposta = await api.post(`/eventos/${eventoId}/inscricoes`);
  return resposta.data;
}

// DESAFIO (Aula 10): GET /eventos/:id/inscricoes -> [{ id, nome, criadaEm }]
export async function listarInscritos(eventoId) {
  const resposta = await api.get(`/eventos/${eventoId}/inscricoes`);
  return resposta.data;
}