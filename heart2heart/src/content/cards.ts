import type { GameCard } from "../domain/types";

export const CARDS: GameCard[] = [
  {
    id: "case_monedas_gratis",
    type: "case",
    category: "finanzas_digitales",
    title: "Monedas gratis",
    prompt:
      "Te llega un mensaje dentro de un juego que dice: 'Gana 5.000 monedas gratis entrando a este link. Solo debes iniciar sesión con tu cuenta'.",
    question: "¿Qué harías primero?",
    options: [
      {
        id: "a",
        text: "Entrar al link, pero no escribir la contraseña.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -2,
            reason: "Abrió un link sospechoso.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -1,
            reason: "La familia perdió seguridad digital.",
          },
        ],
        feedback:
          "Abrir el link ya puede ser riesgoso, aunque no ingreses la contraseña.",
      },
      {
        id: "b",
        text: "Revisar si la oferta aparece en la tienda oficial del juego.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 6,
            reason: "Verificó por canales oficiales.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia fortaleció su seguridad digital.",
          },
        ],
        feedback:
          "Buena práctica: verificar por canales oficiales reduce el riesgo.",
      },
      {
        id: "c",
        text: "Compartirlo con amigos para ver si a ellos les funciona.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -4,
            reason: "Compartió un posible link malicioso.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -1,
            reason: "La familia perdió seguridad digital.",
          },
        ],
        feedback:
          "Compartir un link sospechoso puede propagar una estafa.",
      },
    ],
    bridgeQuestion:
      "¿Alguna vez has visto una oferta parecida en un juego o red social?",
  },
  {
    id: "case_perfil_publico",
    type: "case",
    category: "privacidad",
    title: "Perfil abierto",
    prompt:
      "Tu perfil permite que cualquier persona vea tus fotos, comentarios y a quién sigues.",
    question: "¿Qué sería más recomendable revisar?",
    options: [
      {
        id: "a",
        text: "Nada, porque si no publico cosas malas no importa.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -3,
            reason: "Minimizó el riesgo de exposición de datos.",
          },
        ],
        feedback:
          "La privacidad no depende solo de publicar cosas malas; también importa quién puede ver tu información.",
      },
      {
        id: "b",
        text: "Revisar configuración de privacidad y quién puede ver publicaciones.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 6,
            reason: "Revisó configuración de privacidad.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia fortaleció su seguridad digital.",
          },
        ],
        feedback:
          "Buena práctica: ajustar visibilidad ayuda a proteger la identidad digital.",
      },
    ],
    bridgeQuestion:
      "¿Qué información tuya crees que no debería estar disponible para desconocidos?",
  },
];