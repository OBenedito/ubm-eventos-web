// src/App.jsx — rota-mãe com o Layout, filhas no Outlet
import { Routes, Route } from "react-router";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import EventoDetalhe from "./pages/EventoDetalhe";
import NovoEvento from "./pages/NovoEvento";
import Sobre from "./pages/Sobre";
import NaoEncontrado from "./pages/NaoEncontrado";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import RotaProtegida from "./components/RotaProtegida";
import MinhasInscricoes from "./pages/MinhasInscricoes"; // NOVO (Etapa 4)
import PainelAdmin from "./pages/PainelAdmin"; // NOVO (Etapa 4)
import "./App.css";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/eventos/:id" element={<EventoDetalhe />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />

        {/* NOVO (Etapa 4): qualquer usuário logado (sem perfis) */}
        <Route element={<RotaProtegida />}>
          <Route path="/minhas-inscricoes" element={<MinhasInscricoes />} />
        </Route>

        {/* só o administrador */}
        <Route element={<RotaProtegida perfis={["ADMIN"]} />}>
          <Route path="/eventos/novo" element={<NovoEvento />} />
          <Route path="/admin" element={<PainelAdmin />} /> {/* NOVO (Etapa 4) */}
        </Route>

        <Route path="*" element={<NaoEncontrado />} />
      </Route>
    </Routes>
  );
}

export default App;