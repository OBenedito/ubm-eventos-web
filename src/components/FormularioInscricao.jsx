// src/components/FormularioInscricao.jsx — a ficha de inscrição de UM evento
// ALTERADO (Aula 12): sem campos — quem se inscreve é o usuário da sessão
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { inscrever } from "../servicos/eventos";
import { mensagensDeErro } from "../servicos/api";
import { useSessao } from "../contexto/SessaoContext"; // NOVO (Aula 12)

// props que vêm do pai (EventoDetalhe):
//   eventoId    -> em qual evento inscrever
//   esgotado    -> true quando não sobra vaga
//   aoInscrever -> função do pai, chamada quando a API responde 201
function FormularioInscricao({ eventoId, esgotado, aoInscrever }) {
  const { usuario } = useSessao(); // NOVO (Aula 12): null para o visitante
  const location = useLocation(); // NOVO (Aula 12): para voltar a ESTE evento
  const [erros, setErros] = useState([]); // mensagens vindas da API
  const [confirmacao, setConfirmacao] = useState(""); // aviso de sucesso
  const [enviando, setEnviando] = useState(false); // trava o botão
  // SAIU (Aula 12): o estado form e a função alterarCampo — não há o que digitar

  async function enviar(e) {
    e.preventDefault(); // sem isto, o navegador recarrega a página
    setEnviando(true);
    setErros([]); // cada envio começa sem os avisos do envio anterior
    setConfirmacao("");
    try {
      await inscrever(eventoId); // ALTERADO (Aula 12): sem corpo — o token diz quem é
      // ALTERADO (Aula 12): o nome e o e-mail vêm da sessão, não da resposta
      setConfirmacao(`Inscrição confirmada: ${usuario.nome} (${usuario.email}).`);
      aoInscrever(); // avisa o pai: é ele quem guarda as vagas do evento
    } catch (erro) {
      setErros(mensagensDeErro(erro)); // 404, 409 ou API fora do ar
    } finally {
      setEnviando(false); // a página continua a mesma: sempre destrava
    }
  }

  // NOVO (Aula 12): o que aparece no lugar da ficha, em três casos
  let conteudo;
  if (esgotado) {
    // 1. sem vagas: o aviso (como na Aula 10)
    conteudo = (
      <p className="esgotado">
        Vagas esgotadas: as inscrições para este evento estão encerradas.
      </p>
    );
  } else if (!usuario) {
    // 2. visitante: o convite — o state.de traz a pessoa de volta a este evento
    conteudo = (
      <p className="convite-login">
        <Link to="/login" state={{ de: location.pathname }}>Entre</Link> ou{" "}
        <Link to="/cadastro" state={{ de: location.pathname }}>crie a sua conta</Link>{" "}
        para se inscrever neste evento.
      </p>
    );
  } else {
    // 3. logado: um botão — a ficha não tem campos
    conteudo = (
      <form className="formulario formulario-inscricao" onSubmit={enviar}>
        <p className="inscricao-quem">
          Você será inscrito como <strong>{usuario.nome}</strong> ({usuario.email}).
        </p>
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Enviando..." : "Confirmar inscrição"}
        </button>
      </form>
    );
  }

  return (
    <>
      {/* sucesso e erros: só um dos dois aparece por vez */}
      {confirmacao && <p className="confirmacao">{confirmacao}</p>}
      {erros.length > 0 && (
        <ul className="form-erros">
          {erros.map((mensagem) => (
            <li key={mensagem}>{mensagem}</li>
          ))}
        </ul>
      )}
      {conteudo}
    </>
  );
}

export default FormularioInscricao;