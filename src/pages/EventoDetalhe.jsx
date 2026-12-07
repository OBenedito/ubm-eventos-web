// src/pages/EventoDetalhe.jsx — a página de detalhe: atende a /eventos/:id
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router";
import { buscarEvento, excluirEvento, listarInscritos } from "../servicos/eventos";
import FormularioInscricao from "../components/FormularioInscricao";
import { useSessao } from "../contexto/SessaoContext"; // NOVO (Aula 12)

function EventoDetalhe() {
  const { id } = useParams();

  const [evento, setEvento] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  // Hooks sempre no topo, ANTES de qualquer retorno antecipado
  const [excluindo, setExcluindo] = useState(false);
  const [inscritos, setInscritos] = useState([]);
  const navigate = useNavigate();
  const { usuario } = useSessao(); // NOVO (Aula 12): quem está vendo a página?

  useEffect(() => {
    async function carregarEvento() {
      try {
        setEvento(await buscarEvento(id));
        setInscritos(await listarInscritos(id));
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
      await excluirEvento(id); // 204
      navigate("/");
    } catch {
      window.alert("Não foi possível excluir o evento. Tente novamente.");
      setExcluindo(false);
    }
  }

  // o formulário chama esta função quando a API responde 201
  async function registrarInscricao() {
    setEvento((anterior) => ({
      ...anterior,
      inscritos: anterior.inscritos + 1,
      vagasRestantes: anterior.vagasRestantes - 1,
    }));
    try {
      setInscritos(await listarInscritos(id));
    } catch {
      // a inscrição já foi gravada; a lista se atualiza no próximo F5
    }
  }

  if (carregando) {
    return <p className="aviso">Carregando evento...</p>;
  }
  if (erro) {
    return (
      <section className="aviso">
        <p>Não foi possível carregar o evento. Ele pode não existir, ou a API pode estar fora do ar.</p>
        <Link to="/" className="voltar">Voltar para a lista</Link>
      </section>
    );
  }

  return (
    <article className="detalhe">
      <Link to="/" className="voltar">← Voltar para a lista</Link>
      <span className="detalhe-tipo">{evento.tipo}</span>
      <h2>{evento.titulo}</h2>
      <p className="detalhe-info"><strong>Data:</strong> {evento.data}</p>
      <p className="detalhe-info"><strong>Local:</strong> {evento.local}</p>
      <p className="detalhe-vagas">
        {evento.vagasRestantes} de {evento.vagas} vagas disponíveis
      </p>

      <section className="inscricao">
        <h3>Inscreva-se</h3>
        <FormularioInscricao
          eventoId={evento.id}
          esgotado={evento.vagasRestantes <= 0}
          aoInscrever={registrarInscricao}
        />
      </section>

      <section className="inscritos">
        <h3>Inscritos ({inscritos.length})</h3>
        {inscritos.length > 0 ? (
          <ol>
            {inscritos.map((inscrito) => (
              <li key={inscrito.id}>{inscrito.nome}</li>
            ))}
          </ol>
        ) : (
          <p>Ninguém se inscreveu ainda.</p>
        )}
      </section>

      {/* ALTERADO (Aula 12): o botão só aparece para o ADMIN.
          Isto é experiência, não segurança: quem proíbe é a API (403) */}
      {usuario?.perfil === "ADMIN" && (
        <button
          type="button"
          className="botao botao-perigo"
          onClick={excluir}
          disabled={excluindo}
        >
          {excluindo ? "Excluindo..." : "Excluir evento"}
        </button>
      )}
    </article>
  );
}

export default EventoDetalhe;