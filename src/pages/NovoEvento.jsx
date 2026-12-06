import { useState } from "react";
import { useNavigate } from "react-router";
import { criarEvento } from "../servicos/eventos";

const TIPOS = [
  "Congresso",
  "Workshop",
  "Palestra",
  "Competição",
  "Minicurso",
  "Feira",
];

const FORM_VAZIO = {
  titulo: "",
  tipo: "Palestra",
  data: "",
  local: "",
  vagas: "",
  descricao: "",
};

function paraDataBr(dataIso) {
  if (!dataIso) return "";
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function NovoEvento() {
  const [form, setForm] = useState(FORM_VAZIO);
  const [erros, setErros] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function salvar(e) {
    e.preventDefault();
    setEnviando(true);
    setErros([]);

    try {
      const criado = await criarEvento({
        ...form,
        data: paraDataBr(form.data),
        vagas: Number(form.vagas),
      });
      navigate(`/eventos/${criado.id}`);
    } catch (erro) {
      if (erro.response?.status === 400) {
        setErros(erro.response.data.detalhes);
      } else {
        setErros(["Não foi possível salvar o evento. Tente novamente."]);
      }
      setEnviando(false);
    }
  }

  return (
    <section className="pagina">
      <h2>Novo evento</h2>

      {erros.length > 0 && (
        <ul className="form-erros">
          {erros.map((mensagem) => (
            <li key={mensagem}>{mensagem}</li>
          ))}
        </ul>
      )}

      <form className="formulario" onSubmit={salvar}>
        <label>
          Título *
          <input
            name="titulo"
            value={form.titulo}
            onChange={alterarCampo}
            required
          />
        </label>

        <div className="form-linha">
          <label>
            Tipo *
            <select name="tipo" value={form.tipo} onChange={alterarCampo}>
              {TIPOS.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </label>

          <label>
            Data *
            <input
              type="date"
              name="data"
              value={form.data}
              onChange={alterarCampo}
              required
            />
          </label>
        </div>

        <div className="form-linha">
          <label>
            Local *
            <input
              name="local"
              value={form.local}
              onChange={alterarCampo}
              required
            />
          </label>

          <label>
            Vagas *
            <input
              type="number"
              name="vagas"
              min="1"
              value={form.vagas}
              onChange={alterarCampo}
              required
            />
          </label>
        </div>

        <label>
          Descrição
          <textarea
            name="descricao"
            rows="3"
            value={form.descricao}
            onChange={alterarCampo}
          />
        </label>

        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Salvando..." : "Cadastrar evento"}
        </button>
      </form>
    </section>
  );
}

export default NovoEvento;