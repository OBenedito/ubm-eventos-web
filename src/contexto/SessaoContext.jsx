// src/contexto/SessaoContext.jsx — quem está logado, para o portal inteiro (NOVO, Aula 12)
import { createContext, useContext, useEffect, useState } from "react";
import { lerToken, guardarToken, apagarToken } from "../servicos/api";
import { login, registrar, buscarUsuarioLogado } from "../servicos/conta";

// 1. o CONTEXTO: um "canal" que atravessa a árvore de componentes.
// null é o valor de quem lê o canal FORA do provedor (um erro de montagem)
const SessaoContext = createContext(null);

// 2. o PROVEDOR: guarda a sessão e a oferece a todos os componentes de dentro
export function SessaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null); // null = ninguém logado
  // true enquanto confere o token guardado: "ainda não sei quem é você"
  const [carregando, setCarregando] = useState(true);

  // ao abrir o portal (e a cada F5): há token guardado? ele ainda vale?
  useEffect(() => {
    async function restaurarSessao() {
      if (!lerToken()) {
        setCarregando(false); // nenhum token: é um visitante
        return;
      }
      try {
        // o interceptor anexa o token; a API confere assinatura e validade
        setUsuario(await buscarUsuarioLogado());
      } catch {
        apagarToken(); // vencido, adulterado ou usuário apagado: descarta
      } finally {
        setCarregando(false); // agora sabemos: logado ou visitante
      }
    }
    restaurarSessao();
  }, []); // [] = só quando o provedor nasce

  // troca e-mail e senha por um token; os erros (400, 401) sobem para a página
  async function entrar(email, senha) {
    const resposta = await login(email, senha);
    guardarToken(resposta.token); // para os próximos pedidos (e o próximo F5)
    setUsuario(resposta.usuario); // para a tela: o React redesenha quem usa
    return resposta.usuario;
  }

  // NOVO (Aula 12, Etapa 2): cadastra (sempre ALUNO) e já entra com a mesma senha.
  // Se o cadastro falhar (400, 409), o erro sobe e o login nem é tentado
  async function cadastrar(dados) {
    await registrar(dados);
    return entrar(dados.email, dados.senha);
  }

  // logout: sem token guardado, os pedidos voltam a sair sem crachá
  function sair() {
    apagarToken();
    setUsuario(null);
  }

  // o que o canal transmite: dados (usuario, carregando) e ações (entrar, cadastrar, sair)
  const valor = { usuario, carregando, entrar, cadastrar, sair };

  // React 19: o próprio contexto é o componente provedor
  return <SessaoContext value={valor}>{children}</SessaoContext>;
}

// 3. o HOOK: a porta de entrada do canal — useSessao() em vez de useContext(...)
export function useSessao() {
  const sessao = useContext(SessaoContext);
  if (!sessao) {
    // falha CEDO e com uma mensagem clara: esqueceram o provedor no main.jsx
    throw new Error("useSessao precisa estar dentro do <SessaoProvider>");
  }
  return sessao;
}