// src/servicos/api.js — o ÚNICO arquivo do front que sabe onde a API mora
import axios from "axios";

// uma instância do axios com o endereço-base já configurado:
// api.get("/eventos") vira GET http://localhost:3001/eventos
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // vem do .env.development
});

// NOVO (Aula 12): o nome da "gaveta" do navegador onde o token fica guardado.
// O prefixo evita colisão com outros sistemas abertos em localhost
const CHAVE_TOKEN = "ubm-eventos:token";

// NOVO (Aula 12): as três operações sobre o token guardado.
// O localStorage sobrevive ao F5 e ao fechar a aba; guarda SÓ texto
export function lerToken() {
  return localStorage.getItem(CHAVE_TOKEN); // null quando não há token
}

export function guardarToken(token) {
  localStorage.setItem(CHAVE_TOKEN, token);
}

export function apagarToken() {
  localStorage.removeItem(CHAVE_TOKEN);
}

// NOVO (Aula 12): o INTERCEPTOR DE REQUISIÇÃO — roda ANTES de cada pedido
// sair do navegador. Havendo token, anexa o crachá no cabeçalho; as páginas
// e os serviços nem ficam sabendo (nenhum deles muda uma linha)
api.interceptors.request.use((config) => {
  const token = lerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // o formato da RFC 6750
  }
  return config; // devolve a configuração: sem este return, o pedido não sai
});

// NOVO (Aula 10, Etapa 4): transforma QUALQUER erro do axios numa lista
// de mensagens prontas para a tela — um tratamento só, para todo o front
export function mensagensDeErro(erro) {
  // sem resposta: a API está fora do ar (ou o endereço está errado)
  if (!erro.response) {
    return ["Não foi possível falar com a API."];
  }
  // 400: a API mandou a lista do que corrigir
  if (erro.response.data?.detalhes) {
    return erro.response.data.detalhes;
  }
  // 404, 409, 500...: a API mandou uma frase em "erro"
  return [erro.response.data?.erro ?? "Erro inesperado."];
}