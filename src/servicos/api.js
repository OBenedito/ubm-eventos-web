import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export function mensagensDeErro(erro) {
  if (!erro.response) {
    return ["Não foi possível falar com a API."];
  }
  if (erro.response.data?.detalhes) {
    return erro.response.data.detalhes;
  }
  return [erro.response.data?.erro ?? "Erro inesperado."];
}
