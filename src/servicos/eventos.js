import { api } from "./api";

export async function listarEventos() {
  const resposta = await api.get("/eventos");
  return resposta.data;
}

export async function buscarEvento(id) {
  const resposta = await api.get(`/eventos/${id}`);
  return resposta.data;
}

export async function criarEvento(evento) {
  const resposta = await api.post("/eventos", evento);
  return resposta.data;
}

export async function excluirEvento(id) {
  await api.delete(`/eventos/${id}`);
}

export async function inscrever(eventoId, inscricao) {
  const resposta = await api.post(`/eventos/${eventoId}/inscricoes`, inscricao);
  return resposta.data;
}

export async function listarInscritos(id) {
  const resposta = await api.get(`/eventos/${id}/inscricoes`);
  return resposta.data;
}