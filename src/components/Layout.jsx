// src/components/Layout.jsx — a moldura de todas as páginas
import { startTransition } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import Header from "./Header";
import { useSessao } from "../contexto/SessaoContext";

function Layout() {
  const { usuario, carregando, sair } = useSessao();
  const navigate = useNavigate();

  // navegar e sair na MESMA transição, senão numa página protegida
  // a RotaProtegida mandaria ao /login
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

        {usuario?.perfil === "ADMIN" && (
          <>
            <NavLink to="/eventos/novo">Novo evento</NavLink>
            <NavLink to="/admin">Painel</NavLink> {/* NOVO (Etapa 4) */}
          </>
        )}

        {/* NOVO (Etapa 4): qualquer perfil logado */}
        {usuario && <NavLink to="/minhas-inscricoes">Minhas inscrições</NavLink>}

        <NavLink to="/sobre">Sobre</NavLink>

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