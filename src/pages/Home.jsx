import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { listarEventos } from "../servicos/eventos";
import EventoCard from "../components/EventoCard";

function Home() {
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [params, setParams] = useSearchParams();
  const busca = params.get("q") ?? "";

  useEffect(() => {
    async function carregarEventos() {
      try {
        setEventos(await listarEventos());
      } catch {
        setErro(true);
      } finally {
        setCarregando(false);
      }
    }

    carregarEventos();
  }, []);

  const eventosFiltrados = eventos.filter((e) =>
    e.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  if (carregando) return <p className="aviso">Carregando eventos...</p>;

  if (erro) {
    return (
      <p className="aviso">
        Não foi possível carregar os eventos.{" "}
        <button
          className="btn-tentar-novamente"
          onClick={() => window.location.reload()}
        >
          Tentar novamente
        </button>
      </p>
    );
  }

  return (
    <>
      <div className="busca">
        <input
          type="text"
          placeholder="Buscar evento pelo título..."
          value={busca}
          onChange={(e) =>
            setParams(e.target.value ? { q: e.target.value } : {})
          }
        />
        <button className="btn-limpar" onClick={() => setParams({})}>
          Limpar
        </button>
      </div>

      <p className="contador">
        {eventosFiltrados.length} de {eventos.length} eventos
      </p>

      {eventosFiltrados.length > 0 ? (
        <main className="lista-eventos">
          {eventosFiltrados.map((evento) => (
            <EventoCard
              key={evento.id}
              id={evento.id}
              titulo={evento.titulo}
              tipo={evento.tipo}
              data={evento.data}
              local={evento.local}
              vagas={evento.vagas}
            />
          ))}
        </main>
      ) : (
        <p className="lista-vazia">
          Nenhum evento encontrado para "{busca}".
        </p>
      )}
    </>
  );
}

export default Home;