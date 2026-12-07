// src/pages/Cadastro.jsx — a criação de conta: atende a /cadastro (NOVO, Aula 12)
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useSessao } from "../contexto/SessaoContext";
import { mensagensDeErro } from "../servicos/api";

// NÃO há campo perfil: quem se cadastra é sempre ALUNO (a API garante isso)
const CADASTRO_VAZIO = { nome: "", email: "", senha: "" };

function Cadastro() {
  const { usuario, cadastrar } = useSessao();
  const [form, setForm] = useState(CADASTRO_VAZIO);
  const [erros, setErros] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.de ?? "/";

  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setErros([]);
    try {
      await cadastrar(form); // POST /auth/registro e, em seguida, o login
      navigate(destino, { replace: true });
    } catch (erro) {
      // 400: a lista do Zod ("senha: obrigatória, com pelo menos 8 caracteres")
      // 409: "Este e-mail já está cadastrado"
      setErros(mensagensDeErro(erro));
      setEnviando(false);
    }
  }

  if (usuario) {
    return <Navigate to={destino} replace />;
  }

  return (
    <section className="pagina pagina-acesso">
      <h2>Criar conta</h2>
      {erros.length > 0 && (
        <ul className="form-erros">
          {erros.map((mensagem) => (
            <li key={mensagem}>{mensagem}</li>
          ))}
        </ul>
      )}
      {/* sem required nem minLength de propósito: a regra mora na API (Zod),
          e as mensagens dela aparecem na lista vermelha acima */}
      <form className="formulario" onSubmit={enviar} noValidate>
        <label>
          Nome
          <input name="nome" value={form.nome} onChange={alterarCampo}
            autoComplete="name" />
        </label>
        <label>
          E-mail
          <input type="email" name="email" value={form.email} onChange={alterarCampo}
            autoComplete="username" />
        </label>
        <label>
          {/* o span junta texto e dica num item só: o label é flex em coluna */}
          <span>Senha <small>(de 8 a 72 caracteres)</small></span>
          <input type="password" name="senha" value={form.senha} onChange={alterarCampo}
            autoComplete="new-password" />
        </label>
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>
      <p className="acesso-troca">
        Já tem conta? <Link to="/login" state={location.state}>Entre</Link>
      </p>
    </section>
  );
}

export default Cadastro;