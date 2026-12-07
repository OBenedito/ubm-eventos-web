// src/contexto/SessaoContext.jsx — quem está logado, para o portal inteiro (NOVO, Aula 12)
import { createContext, useContext, useEffect, useState } from "react";
import { api, lerToken, guardarToken, apagarToken } from "../servicos/api";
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

  // NOVO (Aula 12, Etapa 3): o INTERCEPTOR DE RESPOSTA — roda quando QUALQUER
  // resposta chega. Um 401 com token guardado quer dizer: a sessão acabou
  // (o token venceu, ou o usuário foi apagado). Então a sessão é encerrada aqui,
  // num lugar só, e nenhuma página precisa tratar o caso
  useEffect(() => {
    const id = api.interceptors.response.use(
      (resposta) => resposta, // sucesso: passa adiante, intacta
      (erro) => {
        if (erro.response?.status === 401 && lerToken()) {
          apagarToken();
          setUsuario(null); // o Layout e a RotaProtegida reagem sozinhos
        }
        return Promise.reject(erro); // o erro SEGUE para quem fez o pedido
      }
    );
    // limpeza: tira o interceptor quando o provedor sai da tela. No StrictMode
    // (desenvolvimento), o React monta, desmonta e monta de novo: sem o eject,
    // ficariam DOIS interceptores registrados
    return () => api.interceptors.response.eject(id);
  }, []);

  // troca e-mail e senha por um token; os erros (400, 401) sobem para a página
  async function entrar(email, senha) {
    const resposta = await login(email, senha);
    guardarToken(resposta.token); // para os próximos pedidos (e o próximo F5)
    setUsuario(resposta.usuario); // para a tela: o React redesenha quem usa
    return resposta.usuario;
  }

  // cadastra (sempre ALUNO) e já entra com a mesma senha.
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