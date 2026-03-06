const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const BASE_URL = "https://dadosabertos.camara.leg.br/api/v2/deputados";

app.get("/deputados", async (request, response) => {
  try {
    const result = await axios.get(BASE_URL);

    const deputadosTratados = result.data.dados.map((item) => ({
      nome: item.nome,
      partido: item.siglaPartido,
      estado: item.siglaUf,
      email: item.email,
      foto: item.urlFoto
    }));

    return response.json(deputadosTratados);
  } catch (error) {
    return response.status(500).json({ erro: "Erro ao buscar deputados" });
  }
});

app.get("/deputados/:uf", async (request, response) => {
  const uf = request.params.uf.toUpperCase();

  if (!uf || uf.length !== 2) {
    return response.status(400).json({
      erro: "UF inválida. Informe uma sigla com 2 letras."
    });
  }

  try {
    const result = await axios.get(`${BASE_URL}?siglaUf=${uf}`);

    if (result.data.dados.length === 0) {
      return response.status(404).json({
        erro: "Nenhum deputado encontrado para a UF informada."
      });
    }

    const deputadosTratados = result.data.dados.map((item) => ({
      nome: item.nome,
      partido: item.siglaPartido,
      estado: item.siglaUf,
      email: item.email,
      foto: item.urlFoto
    }));

    return response.json(deputadosTratados);
  } catch (error) {
    return response.status(500).json({ erro: "Erro ao buscar deputados por UF" });
  }
});

app.get("/deputados-contagem/:uf", async (request, response) => {
  const uf = request.params.uf.toUpperCase();

  if (!uf || uf.length !== 2) {
    return response.status(400).json({
      erro: "UF inválida. Informe uma sigla com 2 letras."
    });
  }

  try {
    const result = await axios.get(`${BASE_URL}?siglaUf=${uf}`);

    const quantidade = result.data.dados.length;

    if (quantidade === 0) {
      return response.status(404).json({
        erro: "Nenhum deputado encontrado para a UF informada."
      });
    }

    return response.json({
      uf,
      quantidade
    });
  } catch (error) {
    return response.status(500).json({
      erro: "Erro ao processar contagem de deputados por estado"
    });
  }
});

app.get("/deputados-resumo", async (request, response) => {
  try {
    const result = await axios.get(BASE_URL);

    const mensagens = result.data.dados.map((item) => ({
      mensagem: `${item.nome} atua no estado ${item.siglaUf} pelo partido ${item.siglaPartido}.`
    }));

    return response.json(mensagens);
  } catch (error) {
    return response.status(500).json({ erro: "Erro ao buscar deputados" });
  }
});

app.listen(3333, () => {
  console.log("Servidor iniciado em http://localhost:3333");
});