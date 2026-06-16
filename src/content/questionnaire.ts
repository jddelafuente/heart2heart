import type { QuestionnaireQuestion } from "../domain/types";

export const QUESTIONNAIRE: QuestionnaireQuestion[] = [
  {
    id: "q_juegos_compras",
    text: "¿Usas juegos o apps donde existan monedas, skins, pases o compras internas?",
    options: [
      {
        id: "nunca",
        text: "Casi nunca",
        categoryEffects: {},
      },
      {
        id: "a_veces",
        text: "A veces",
        categoryEffects: {
          finanzas_digitales: 2,
        },
      },
      {
        id: "seguido",
        text: "Sí, bastante seguido",
        categoryEffects: {
          finanzas_digitales: 3,
          phishing: 1,
        },
      },
    ],
  },
  {
    id: "q_ofertas_links",
    text: "¿Te han aparecido links, mensajes o promociones de premios gratis?",
    options: [
      {
        id: "no",
        text: "No o no me acuerdo",
        categoryEffects: {},
      },
      {
        id: "si_pocas",
        text: "Sí, alguna vez",
        categoryEffects: {
          phishing: 2,
        },
      },
      {
        id: "si_muchas",
        text: "Sí, varias veces",
        categoryEffects: {
          phishing: 3,
          finanzas_digitales: 1,
        },
      },
    ],
  },
  {
    id: "q_chats_desconocidos",
    text: "¿Hablas o juegas online con personas que no conoces en la vida real?",
    options: [
      {
        id: "no",
        text: "No",
        categoryEffects: {},
      },
      {
        id: "a_veces",
        text: "A veces",
        categoryEffects: {
          chats_contactos: 2,
        },
      },
      {
        id: "seguido",
        text: "Sí, seguido",
        categoryEffects: {
          chats_contactos: 3,
          privacidad: 1,
        },
      },
    ],
  },
  {
    id: "q_perfil_publico",
    text: "¿Sabes si tus perfiles en redes o juegos son públicos o privados?",
    options: [
      {
        id: "privado",
        text: "Sí, están privados",
        categoryEffects: {
          privacidad: 1,
        },
      },
      {
        id: "publico",
        text: "Creo que alguno está público",
        categoryEffects: {
          privacidad: 3,
          huella_digital: 2,
        },
      },
      {
        id: "no_se",
        text: "No estoy seguro/a",
        categoryEffects: {
          privacidad: 2,
          huella_digital: 2,
        },
      },
    ],
  },
  {
    id: "q_compartir_capturas",
    text: "¿En tus grupos suelen compartir capturas, fotos, memes o conversaciones?",
    options: [
      {
        id: "casi_nunca",
        text: "Casi nunca",
        categoryEffects: {},
      },
      {
        id: "a_veces",
        text: "A veces",
        categoryEffects: {
          convivencia_digital: 2,
          huella_digital: 1,
        },
      },
      {
        id: "seguido",
        text: "Sí, seguido",
        categoryEffects: {
          convivencia_digital: 3,
          huella_digital: 2,
        },
      },
    ],
  },
  {
    id: "q_conversar_familia",
    text: "Cuando hay un problema con el celular, redes o juegos, ¿qué tan fácil es conversarlo en familia?",
    options: [
      {
        id: "facil",
        text: "Es fácil hablarlo",
        categoryEffects: {},
        traitEffects: {
          AC: 10,
          EF: 5,
          EV: -5,
        },
      },
      {
        id: "depende",
        text: "Depende del tema",
        categoryEffects: {},
        traitEffects: {
          AC: 0,
          EV: 0,
          EF: 0,
        },
      },
      {
        id: "dificil",
        text: "Es difícil o incómodo",
        categoryEffects: {},
        traitEffects: {
          AC: -5,
          EV: 10,
        },
      },
    ],
  },
];