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
  {
    id: "case_chats_desconocidos",
    type: "case",
    category: "chats_contactos",
    title: "El 'Amigo' Nuevo",
    prompt:
      "Llevas un par de días jugando con alguien que conociste en un servidor de Discord. Juega muy bien, pero hoy te preguntó tu nombre real y en qué colegio estudias.",
    question: "¿Qué haces?",
    options: [
      {
        id: "a",
        text: "Le digo el colegio, total es mi amigo de juego.",
        effects: [
          { target: "activePlayer", resource: "score", operation: "add", value: -4, reason: "Compartió datos personales con un desconocido." },
          { target: "family", resource: "familyShields", operation: "add", value: -1, reason: "Pérdida de privacidad familiar." },
        ],
        feedback: "¡Peligro! En internet nunca sabes realmente quién está al otro lado de la pantalla. Nunca des datos de tu colegio.",
      },
      {
        id: "b",
        text: "No le respondo esa pregunta o cambio de tema.",
        effects: [
          { target: "activePlayer", resource: "score", operation: "add", value: 3, reason: "Evitó dar información." },
        ],
        feedback: "Bien. Ignorar o cambiar de tema es una buena técnica, pero si insiste, es mejor bloquearlo.",
      },
      {
        id: "c",
        text: "Le digo que no doy esa información y le cuento a un adulto.",
        effects: [
          { target: "activePlayer", resource: "score", operation: "add", value: 6, reason: "Protegió su identidad y buscó apoyo." },
          { target: "family", resource: "familyShields", operation: "add", value: 1, reason: "Comunicación familiar activa." },
        ],
        feedback: "¡Excelente! Poner límites claros y avisar a tu familia es la mejor defensa.",
      },
    ],
    bridgeQuestion: "¿Alguna vez alguien que no conoces te ha hecho preguntas personales mientras juegas?",
  },
  {
    id: "case_phishing_alerta",
    type: "case",
    category: "phishing",
    title: "Alerta de Baneo",
    prompt:
      "Te llega un correo urgente que dice: 'Tu cuenta de Roblox será suspendida en 24 horas por actividad inusual. Haz clic aquí para verificar tu identidad'.",
    question: "¿Cómo reaccionas?",
    options: [
      {
        id: "a",
        text: "Hago clic asustado para no perder mi cuenta.",
        effects: [
          { target: "activePlayer", resource: "score", operation: "add", value: -5, reason: "Cayó en urgencia de phishing." },
          { target: "family", resource: "familyShields", operation: "add", value: -1, reason: "Posible robo de credenciales." },
        ],
        feedback: "Las estafas (Phishing) siempre usan el miedo o la urgencia para que no pienses. Nunca hagas clic en esos links.",
      },
      {
        id: "b",
        text: "Borro el correo, Roblox nunca avisa así.",
        effects: [
          { target: "activePlayer", resource: "score", operation: "add", value: 5, reason: "Identificó el engaño." },
        ],
        feedback: "¡Muy bien! Las empresas oficiales no mandan links de verificación con amenazas de 24 horas.",
      },
    ],
    bridgeQuestion: "¿Sabrías distinguir si un correo viene realmente de un juego o si es una estafa?",
  }
];