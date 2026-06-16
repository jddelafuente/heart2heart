import type { Token } from "../domain/types";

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
    id: "token_caja_fuerte_virtual",
    name: "La Caja Fuerte Virtual",
    category: "finanzas_digitales",
    intensity: "soft",
    description:
      "Etiqueta asociada a cuidar claves, métodos de pago, compras familiares y permisos antes de gastar.",
  },
  {
    id: "token_tesoro_sospechoso",
    name: "El Tesoro Sospechoso",
    category: "finanzas_digitales",
    intensity: "medium",
    description:
      "Etiqueta asociada a premios, descuentos, monedas gratis o recompensas digitales que pueden esconder riesgos.",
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
    id: "token_espejo_privado",
    name: "El Espejo Privado",
    category: "privacidad",
    intensity: "medium",
    description:
      "Etiqueta asociada a revisar qué información propia está visible para otras personas.",
  },
  {
    id: "token_llave_invisible",
    name: "La Llave Invisible",
    category: "privacidad",
    intensity: "deep",
    description:
      "Etiqueta asociada a contraseñas, accesos, confianza y límites sobre quién puede entrar a espacios digitales personales.",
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
    id: "token_puente_de_chats",
    name: "El Puente de Chats",
    category: "chats_contactos",
    intensity: "soft",
    description:
      "Etiqueta asociada a conversaciones digitales, grupos, mensajes privados y formas seguras de interactuar.",
  },
  {
    id: "token_mascara_desconocida",
    name: "La Máscara Desconocida",
    category: "chats_contactos",
    intensity: "medium",
    description:
      "Etiqueta asociada a personas desconocidas en juegos, redes sociales, servidores o comunidades online.",
  },

  {
    id: "token_cazador_enlaces",
    name: "El Cazador de Enlaces Falsos",
    category: "phishing",
    intensity: "medium",
    description:
      "Etiqueta asociada a links sospechosos, premios falsos o mensajes engañosos.",
  },
  {
    id: "token_detector_trampas",
    name: "El Detector de Trampas",
    category: "phishing",
    intensity: "soft",
    description:
      "Etiqueta asociada a reconocer señales de engaño antes de hacer clic, descargar o iniciar sesión.",
  },
  {
    id: "token_portal_falso",
    name: "El Portal Falso",
    category: "phishing",
    intensity: "deep",
    description:
      "Etiqueta asociada a sitios, mensajes o perfiles que parecen reales pero buscan confundir o manipular.",
  },

  {
    id: "token_huella_luminosa",
    name: "La Huella Luminosa",
    category: "huella_digital",
    intensity: "soft",
    description:
      "Etiqueta asociada a entender que publicaciones, comentarios, fotos y likes pueden dejar rastro digital.",
  },
  {
    id: "token_album_infinito",
    name: "El Álbum Infinito",
    category: "huella_digital",
    intensity: "medium",
    description:
      "Etiqueta asociada a fotos, capturas, recuerdos digitales y contenido que puede circular más allá del momento.",
  },

  {
    id: "token_brújula_del_respeto",
    name: "La Brújula del Respeto",
    category: "convivencia_digital",
    intensity: "soft",
    description:
      "Etiqueta asociada a buen trato, límites, respeto y acuerdos familiares sobre convivencia online.",
  },
];