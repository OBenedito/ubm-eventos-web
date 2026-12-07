// src/components/Layout.jsx — a moldura de todas as páginas
import { startTransition } from "react"; // NOVO (Aula 12)
import { NavLink, Outlet, useNavigate } from "react-router";
import Header from "./Header";
import { useSessao } from "../contexto/SessaoContext"; // NOVO (Aula 12)

function Layout() {
  // NOVO (Aula 12): o Layout lê a sessão direto do contexto — sem props
  const { usuario, carregando, sair } = useSessao();
  const navigate = useNavigate();

  // NOVO (Aula 12): sai e volta para a lista pública.
  // Na mesma transição, a troca de página e o fim da sessão chegam juntos
  function encerrarSessao() {
    startTransition(() => {
      navigate("/");
      sair();
    });
  }

  return (
    <>
      <Header />
      <nav className="app-nav">
        <NavLink to="/" end>Eventos</NavLink>
        {/* ALTERADO (Aula 12, Etapa 3): só o ADMIN vê o que só ele pode fazer.
            usuario?.perfil: o ?. evita o erro quando usuario é null (visitante) */}
        {usuario?.perfil === "ADMIN" && (
          <NavLink to="/eventos/novo">Novo evento</NavLink>
        )}
        <NavLink to="/sobre">Sobre</NavLink>

        {/* a área da sessão, à direita do menu. Enquanto a sessão é conferida,
            não mostra nada (evita o "pisca") */}
        {!carregando && (
          <div className="sessao">
            {usuario ? (
              <>
                <span className="sessao-usuario">
                  Olá, {usuario.nome} <small>{usuario.perfil}</small>
                </span>
                <button type="button" className="sessao-sair" onClick={encerrarSessao}>
                  Sair
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Entrar</NavLink>
                <NavLink to="/cadastro">Criar conta</NavLink>
              </>
            )}
          </div>
        )}
      </nav>
      <Outlet />
    </>
  );
}

export default Layout;