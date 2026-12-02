import { useState } from "react";
import { inscrever } from "../servicos/eventos";
import { mensagensDeErro } from "../servicos/api";

const INSCRICAO_VAZIA = { nome: "", email: "" };

function FormularioInscricao({ eventoId, esgotado, aoInscrever }) {
  const [form, setForm] = useState(INSCRICAO_VAZIA);
  const [erros, setErros] = useState([]);
  const [confirmacao, setConfirmacao] = useState("");
  const [enviando, setEnviando] = useState(false);

  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setErros([]);
    setConfirmacao("");

    try {
      const inscricao = await inscrever(eventoId, form);
      setConfirmacao(
        `Inscrição confirmada: ${inscricao.nome} (${inscricao.email}).`
      );
      setForm(INSCRICAO_VAZIA);
      aoInscrever();
    } catch (erro) {
      setErros(mensagensDeErro(erro));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      {confirmacao && <p className="confirmacao">{confirmacao}</p>}

      {erros.length > 0 && (
        <ul className="form-erros">
          {erros.map((mensagem) => (
            <li key={mensagem}>{mensagem}</li>
          ))}
        </ul>
      )}

      {esgotado ? (
        <p className="esgotado">
          Vagas esgotadas: as inscrições para este evento estão encerradas.
        </p>
      ) : (
        <form className="formulario formulario-inscricao" onSubmit={enviar}>
          <label>
            Nome
            <input
              name="nome"
              value={form.nome}
              onChange={alterarCampo}
              required
            />
          </label>

          <label>
            E-mail
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={alterarCampo}
              required
            />
          </label>

          <button type="submit" className="botao" disabled={enviando}>
            {enviando ? "Enviando..." : "Confirmar inscrição"}
          </button>
        </form>
      )}
    </>
  );
}

export default FormularioInscricao;