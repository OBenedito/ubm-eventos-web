import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import axios from "axios";

function EventoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [evento, setEvento] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [enviandoInscricao, setEnviandoInscricao] = useState(false);
  const [erroInscricao, setErroInscricao] = useState("");

  async function carregarEvento() {
    try {
      const resposta = await axios.get(`http://localhost:3001/eventos/${id}`);
      setEvento(resposta.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setErro("Evento não encontrado.");
      } else {
        setErro("Erro ao carregar os detalhes do evento.");
      }
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarEvento();
  }, [id]);

  async function excluirEvento() {
    const confirmou = window.confirm(
      `Tem certeza que deseja excluir o evento "${evento.titulo}"?`
    );
    if (!confirmou) return;

    setExcluindo(true);
    setErro("");

    try {
      await axios.delete(`http://localhost:3001/eventos/${id}`);
      navigate("/");
    } catch {
      setErro("Não foi possível excluir o evento. Tente novamente.");
      setExcluindo(false);
    }
  }

  async function inscrever(e) {
    e.preventDefault();
    setErroInscricao("");

    if (nome.trim().length < 3) {
      setErroInscricao("Informe um nome com pelo menos 3 caracteres.");
      return;
    }

    if (!email.includes("@")) {
      setErroInscricao("Informe um e-mail válido.");
      return;
    }

    setEnviandoInscricao(true);

    try {
      await axios.post(`http://localhost:3001/eventos/${id}/inscricoes`, {
        nome: nome.trim(),
        email: email.trim(),
      });
      setNome("");
      setEmail("");
      await carregarEvento();
    } catch (err) {
      const data = err.response?.data;
      if (Array.isArray(data?.detalhes)) {
        setErroInscricao(data.detalhes.join(" | "));
      } else {
        setErroInscricao(
          data?.erro ?? "Não foi possível realizar a inscrição."
        );
      }
    } finally {
      setEnviandoInscricao(false);
    }
  }

  async function cancelarInscricao(inscricao) {
    const confirmou = window.confirm(
      `Remover a inscrição de "${inscricao.nome}"?`
    );
    if (!confirmou) return;

    try {
      await axios.delete(`http://localhost:3001/inscricoes/${inscricao.id}`);
      await carregarEvento();
    } catch {
      setErroInscricao("Não foi possível remover a inscrição.");
    }
  }

  if (carregando) {
    return (
      <section className="pagina">
        <p>Carregando evento...</p>
      </section>
    );
  }

  if (erro && !evento) {
    return (
      <section className="pagina">
        <p>{erro}</p>
        <Link to="/" className="voltar">
          ← Voltar para eventos
        </Link>
      </section>
    );
  }

  const totalInscritos = evento.inscricoes?.length ?? 0;
  const lotado = totalInscritos >= evento.vagas;

  return (
    <section className="pagina">
      <Link to="/" className="voltar">
        ← Voltar para eventos
      </Link>

      {erro && <p className="form-erros">{erro}</p>}

      <article className="detalhe-card">
        <span className="badge">{evento.tipo}</span>
        <h2>{evento.titulo}</h2>

        <ul className="detalhe-lista">
          <li>
            <strong>Data:</strong> {evento.data}
          </li>
          <li>
            <strong>Local:</strong> {evento.local}
          </li>
          <li>
            <strong>Vagas:</strong> {totalInscritos} / {evento.vagas} inscritos
          </li>
        </ul>

        {evento.descricao && <p className="detalhe-desc">{evento.descricao}</p>}

        <button
          type="button"
          className="botao-perigo"
          onClick={excluirEvento}
          disabled={excluindo}
        >
          {excluindo ? "Excluindo..." : "Excluir evento"}
        </button>
      </article>

      <section className="inscricoes-bloco">
        <h3>Inscrever-se neste evento</h3>

        {lotado ? (
          <p className="aviso-lotado">
            As vagas para este evento estão esgotadas.
          </p>
        ) : (
          <form className="form-inscricao" onSubmit={inscrever}>
            {erroInscricao && <p className="form-erros">{erroInscricao}</p>}

            <div className="form-linha">
              <label>
                Nome completo *
                <input
                  type="text"
                  placeholder="Ex.: Mariana Alves"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
              </label>

              <label>
                E-mail *
                <input
                  type="email"
                  placeholder="Ex.: mariana@ubm.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            </div>

            <button
              type="submit"
              className="botao-primario"
              disabled={enviandoInscricao}
            >
              {enviandoInscricao ? "Inscrevendo..." : "Confirmar inscrição"}
            </button>
          </form>
        )}

        <h3>Participantes inscritos ({totalInscritos})</h3>

        {totalInscritos === 0 ? (
          <p className="vazio">Nenhum inscrito até o momento.</p>
        ) : (
          <ul className="lista-inscritos">
            {evento.inscricoes.map((inscricao) => (
              <li key={inscricao.id} className="item-inscrito">
                <div>
                  <strong>{inscricao.nome}</strong>
                  <span>{inscricao.email}</span>
                </div>
                <button
                  type="button"
                  className="botao-remover-item"
                  onClick={() => cancelarInscricao(inscricao)}
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

export default EventoDetalhe;