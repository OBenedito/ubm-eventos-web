import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router";
import {
  buscarEvento,
  excluirEvento,
  listarInscritos,
} from "../servicos/eventos";
import FormularioInscricao from "../components/FormularioInscricao";

function EventoDetalhe() {
  const { id } = useParams();
  const [evento, setEvento] = useState(null);
  const [inscritos, setInscritos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function carregarEvento() {
      try {
        const [dadosEvento, listaInscritos] = await Promise.all([
          buscarEvento(id),
          listarInscritos(id),
        ]);
        setEvento(dadosEvento);
        setInscritos(listaInscritos);
      } catch {
        setErro(true);
      } finally {
        setCarregando(false);
      }
    }

    carregarEvento();
  }, [id]);

  async function excluir() {
    const confirmou = window.confirm(
      `Excluir o evento "${evento.titulo}"? Esta ação não pode ser desfeita.`
    );
    if (!confirmou) return;

    setExcluindo(true);
    try {
      await excluirEvento(id);
      navigate("/");
    } catch {
      window.alert("Não foi possível excluir o evento. Tente novamente.");
      setExcluindo(false);
    }
  }

  async function registrarInscricao() {
    setEvento((anterior) => ({
      ...anterior,
      inscritos: anterior.inscritos + 1,
      vagasRestantes: anterior.vagasRestantes - 1,
    }));

    try {
      setInscritos(await listarInscritos(id));
    } catch {
      // mantém a lista atual caso falhe a atualização secundária
    }
  }

  if (carregando) {
    return <p className="aviso">Carregando evento...</p>;
  }

  if (erro) {
    return (
      <section className="aviso">
        <p>
          Não foi possível carregar o evento. Ele pode não existir, ou a API
          pode estar fora do ar.
        </p>
        <Link to="/" className="voltar">
          Voltar para a lista
        </Link>
      </section>
    );
  }

  return (
    <article className="detalhe">
      <Link to="/" className="voltar">
        Voltar para a lista
      </Link>
      <span className="detalhe-tipo">{evento.tipo}</span>
      <h2>{evento.titulo}</h2>
      <p className="detalhe-info">
        <strong>Data:</strong> {evento.data}
      </p>
      <p className="detalhe-info">
        <strong>Local:</strong> {evento.local}
      </p>
      <p className="detalhe-vagas">
        {evento.vagasRestantes} de {evento.vagas} vagas disponíveis
      </p>

      {evento.descricao && <p className="detalhe-desc">{evento.descricao}</p>}

      <section className="inscricao">
        <h3>Inscreva-se</h3>
        <FormularioInscricao
          eventoId={evento.id}
          esgotado={evento.vagasRestantes <= 0}
          aoInscrever={registrarInscricao}
        />

        <h3>Inscritos ({inscritos.length})</h3>
        {inscritos.length === 0 ? (
          <p className="detalhe-info">Nenhum inscrito até o momento.</p>
        ) : (
          <ul className="lista-inscritos">
            {inscritos.map((pessoa) => (
              <li key={pessoa.id}>{pessoa.nome}</li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className="botao botao-perigo"
        onClick={excluir}
        disabled={excluindo}
      >
        {excluindo ? "Excluindo..." : "Excluir evento"}
      </button>
    </article>
  );
}

export default EventoDetalhe;