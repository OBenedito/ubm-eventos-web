// src/components/RotaProtegida.jsx — o "porteiro" das TELAS (NOVO, Aula 12)
// Uma rota de layout: não desenha nada próprio; decide se a filha aparece
import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useSessao } from "../contexto/SessaoContext";

// perfis: quem pode ver as rotas filhas. Sem a prop, basta estar logado
function RotaProtegida({ perfis }) {
  const { usuario, carregando } = useSessao();
  const location = useLocation(); // o endereço que a pessoa tentou abrir

  // 1. a sessão ainda está sendo conferida (GET /me): espere a resposta.
  // Sem isto, o F5 numa página protegida mandaria ao login quem está logado
  if (carregando) {
    return <p className="aviso">Conferindo a sessão...</p>;
  }

  // 2. ninguém logado: para o login — guardando de onde veio, para voltar depois.
  // replace: a página protegida não fica no histórico (o "Voltar" não entra em ciclo)
  if (!usuario) {
    return <Navigate to="/login" replace state={{ de: location.pathname }} />;
  }

  // 3. logado, mas com o perfil errado: a versão em tela do 403
  if (perfis && !perfis.includes(usuario.perfil)) {
    return (
      <section className="aviso acesso-negado">
        <h2>Acesso negado</h2>
        <p>Esta página é exclusiva do perfil {perfis.join(" ou ")}.</p>
        <Link to="/" className="voltar">Voltar para a lista de eventos</Link>
      </section>
    );
  }

  // 4. pode passar: o Outlet desenha a rota filha (a página pedida)
  return <Outlet />;
}

export default RotaProtegida;