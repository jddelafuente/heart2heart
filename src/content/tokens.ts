import type { Token } from "../domain/types";

// BANCO DE TOKENS (TENER AL MENOS 15)
export const TOKENS: Token[] = [
  {
    id: "token_banquero_multiversos",
    name: "El Banquero de Multiversos",
    category: "finanzas_digitales",
    intensity: "medium",
    description:
      "Etiqueta asociada a compras digitales, monedas, skins, pases o economías internas de juegos.",
  },
  {
    id: "token_guardian_identidad",
    name: "El Guardián de la Identidad",
    category: "privacidad",
    intensity: "soft",
    description:
      "Etiqueta asociada a privacidad, permisos, perfiles públicos o datos personales.",
  },
  {
    id: "token_radar_frecuencias",
    name: "El Radar de Frecuencias Invisibles",
    category: "chats_contactos",
    intensity: "deep",
    description:
      "Etiqueta asociada a chats, servidores, grupos o interacciones con otras personas en línea.",
  },
  {
    id: "token_cazador_enlaces",
    name: "El Cazador de Enlaces Falsos",
    category: "phishing",
    intensity: "medium",
    description:
      "Etiqueta asociada a links sospechosos, premios falsos o mensajes engañosos.",
  },
];