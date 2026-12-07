// src/pages/MinhasInscricoes.jsx — o painel do aluno: atende a /minhas-inscricoes
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listarMinhasInscricoes, cancelarInscricao } from "../servicos/conta";
import { mensagensDeErro } from "../servicos/api";
import { useSessao } from "../contexto/SessaoContext";

// "2026-11-19T21:40:12.345Z" -> "19/11/2026"
function formatarData(iso) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

function MinhasInscricoes() {
  // a RotaProtegida garante: aqui, usuario NÃO é null
  const { usuario } = useSessao();
  const [inscricoes, setInscricoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [cancelando, setCancelando] = useState(null); // DESAFIO: o id em cancelamento

  useEffect(() => {
    async function carregarInscricoes() {
      try {
        setInscricoes(await listarMinhasInscricoes());
      } catch {
        setErro(true);
      } finally {
        setCarregando(false);
      }
    }
    carregarInscricoes();
  }, []);

  // DESAFIO (Aula 12): cancela UMA inscrição e a tira da lista, sem F5
  async function cancelar(inscricao) {
    const confirmou = window.confirm(
      `Cancelar a sua inscrição em "${inscricao.evento.titulo}"?`
    );
    if (!confirmou) return;
    setCancelando(inscricao.id);
    try {
      await cancelarInscricao(inscricao.id); // 204
      setInscricoes((anteriores) => anteriores.filter((i) => i.id !== inscricao.id));
    } catch (erro) {
      window.alert(mensagensDeErro(erro).join("\n"));
    } finally {
      setCancelando(null);
    }
  }

  if (carregando) {
    return <p className="aviso">Carregando as suas inscrições...</p>;
  }
  if (erro) {
    return <p className="aviso">Não foi possível carregar as suas inscrições.</p>;
  }

  return (
    <section className="pagina painel">
      <h2>Minhas inscrições</h2>
      <p className="painel-resumo">
        {usuario.nome} · {inscricoes.length}{" "}
        {inscricoes.length === 1 ? "inscrição" : "inscrições"}
      </p>

      {inscricoes.length > 0 ? (
        <ul className="minhas-inscricoes">
          {inscricoes.map((inscricao) => (
            <li key={inscricao.id}>
              <div>
                <Link to={`/eventos/${inscricao.evento.id}`}>{inscricao.evento.titulo}</Link>
                <span>{inscricao.evento.data} — {inscricao.evento.local}</span>
              </div>
              <small>Inscrição feita em {formatarData(inscricao.criadaEm)}</small>
              <button
                type="button"
                className="botao-link-perigo"
                onClick={() => cancelar(inscricao)}
                disabled={cancelando === inscricao.id}
              >
                {cancelando === inscricao.id ? "Cancelando..." : "Cancelar inscrição"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="lista-vazia">
          Você ainda não se inscreveu em nenhum evento.{" "}
          <Link to="/">Ver os eventos</Link>
        </p>
      )}
    </section>
  );
}

export default MinhasInscricoes;