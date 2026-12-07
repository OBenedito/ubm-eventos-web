// src/App.jsx — forma final: rota-mãe com o Layout, filhas no Outlet
import { Routes, Route } from "react-router";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import EventoDetalhe from "./pages/EventoDetalhe";
import NovoEvento from "./pages/NovoEvento";
import Sobre from "./pages/Sobre";
import NaoEncontrado from "./pages/NaoEncontrado";
import Login from "./pages/Login"; // NOVO (Aula 12)
import Cadastro from "./pages/Cadastro"; // NOVO (Aula 12)
import RotaProtegida from "./components/RotaProtegida"; // NOVO (Aula 12, Etapa 3)
import "./App.css";

function App() {
  return (
    <Routes>
      {/* a mãe não tem path: casa com tudo e desenha a moldura */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/eventos/:id" element={<EventoDetalhe />} />
        <Route path="/sobre" element={<Sobre />} />
        {/* NOVO (Aula 12): as portas de entrada — públicas, claro */}
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />

        {/* NOVO (Aula 12, Etapa 3): rotas só do administrador.
            A RotaProtegida não tem path: ela "embrulha" as filhas */}
        <Route element={<RotaProtegida perfis={["ADMIN"]} />}>
          {/* MOVIDO (Aula 12): o formulário de cadastro (Aula 9) agora é do ADMIN */}
          <Route path="/eventos/novo" element={<NovoEvento />} />
        </Route>

        <Route path="*" element={<NaoEncontrado />} /> {/* o "senão" */}
      </Route>
    </Routes>
  );
}

export default App;