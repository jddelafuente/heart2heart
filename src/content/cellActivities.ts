import type { CellActivity } from "../domain/types";

export const CELL_ACTIVITIES: CellActivity[] = [
  // =====================================================
  // CAMINO NEUTRAL: TRIVIA + ARGUMENTACIÓN
  // =====================================================
  {
    id: "neutral_trivia_password_soft",
    cellType: "neutral",
    activityType: "trivia",
    difficulty: "soft",
    title: "Contraseña segura",
    instructions:
      "Elige una alternativa y explica por qué la consideras más segura.",
    question: "¿Cuál de estas contraseñas es más segura?",
    options: ["12345678", "maria2026", "Luna!Bosque_72"],
    correctOptionIndex: 2,
    explanation:
      "Una contraseña más larga y con diferentes tipos de caracteres suele ser más difícil de adivinar.",
  },
  {
    id: "neutral_trivia_link_medium",
    cellType: "neutral",
    activityType: "trivia",
    difficulty: "medium",
    title: "Enlace sospechoso",
    instructions:
      "Elige una alternativa y justifica tu respuesta frente a los demás.",
    question:
      "¿Cuál es la acción más segura cuando llega un premio inesperado por mensaje?",
    options: [
      "Abrir el enlace para revisar",
      "Verificar la oferta desde la página oficial",
      "Reenviar el mensaje a tus amigos",
    ],
    correctOptionIndex: 1,
    explanation:
      "La información debe verificarse desde canales oficiales, sin usar el enlace recibido.",
  },
  {
    id: "neutral_trivia_privacy_deep",
    cellType: "neutral",
    activityType: "trivia",
    difficulty: "deep",
    title: "Privacidad digital",
    instructions:
      "Elige una alternativa y defiende tu posición con un ejemplo.",
    question:
      "¿Quién debería decidir si se publica una fotografía donde aparecen varias personas?",
    options: [
      "Solo quien tomó la fotografía",
      "Quien tenga más seguidores",
      "Todas las personas reconocibles en la fotografía",
    ],
    correctOptionIndex: 2,
    explanation:
      "Publicar la imagen de otra persona puede afectar su privacidad, por lo que conviene solicitar consentimiento.",
  },

  // =====================================================
  // EMPATÍA: MINI-JUEGO GRUPAL
  // =====================================================
  {
    id: "empathy_mime_soft",
    cellType: "empathy",
    activityType: "groupGame",
    difficulty: "soft",
    title: "Mímica digital",
    instructions:
      "Representa sin hablar la emoción de alguien que recibió un mensaje inesperado. Los demás deben adivinarla.",
    question:
      "Cuando terminen, expliquen qué podría necesitar esa persona.",
  },
  {
    id: "empathy_drawing_medium",
    cellType: "empathy",
    activityType: "groupGame",
    difficulty: "medium",
    title: "Dibujo relámpago",
    instructions:
      "Dibuja en 30 segundos cómo se siente alguien que fue excluido de un grupo online. Los demás interpretan el dibujo.",
    question:
      "¿Qué podría hacer la familia para apoyar a esa persona?",
  },
  {
    id: "empathy_emotion_deep",
    cellType: "empathy",
    activityType: "groupGame",
    difficulty: "deep",
    title: "Adivina la emoción",
    instructions:
      "Elige en secreto una emoción que podría explicar el comportamiento del token. Represéntala con gestos y deja que los demás la adivinen.",
    question:
      "¿Por qué esa emoción podría hacer difícil conversar el tema en familia?",
  },

  // =====================================================
  // RIESGO: CARTAS DE AZAR
  // =====================================================
  {
    id: "risk_firewall",
    cellType: "risk",
    activityType: "fortuneEvent",
    difficulty: "soft",
    title: "Firewall familiar",
    instructions:
      "Puedes elegir a otro jugador para que te ayude durante la actividad de este turno.",
    effect: {
      type: "allowHelp",
      description: "El jugador activo puede recibir ayuda de otra persona.",
    },
  },
  {
    id: "risk_bonus",
    cellType: "risk",
    activityType: "fortuneEvent",
    difficulty: "soft",
    title: "Buena actualización",
    instructions:
      "Recibes una pequeña bonificación en la evaluación final del turno.",
    effect: {
      type: "scoreBonus",
      value: 0.25,
      description: "Suma 0,25 al promedio final de evaluación.",
    },
  },
  {
    id: "risk_connection",
    cellType: "risk",
    activityType: "fortuneEvent",
    difficulty: "medium",
    title: "Conexión inestable",
    instructions:
      "La actividad del turno debe completarse en un máximo de 45 segundos.",
    effect: {
      type: "timeLimit",
      value: 45,
      description: "El turno tiene un límite de 45 segundos.",
    },
  },
  {
    id: "risk_first_answer",
    cellType: "risk",
    activityType: "fortuneEvent",
    difficulty: "medium",
    title: "Notificación inesperada",
    instructions:
      "Debes dar tu primera respuesta antes de escuchar al resto.",
    effect: {
      type: "none",
      description: "El jugador activo responde primero.",
    },
  },
  {
    id: "risk_second_chance",
    cellType: "risk",
    activityType: "fortuneEvent",
    difficulty: "deep",
    title: "Segunda oportunidad",
    instructions:
      "Si quedas a menos de 0,25 puntos del mínimo para ganar una pieza, puedes responder una pregunta adicional.",
    effect: {
      type: "secondChance",
      value: 0.25,
      description: "Permite una segunda oportunidad si queda cerca del mínimo.",
    },
  },
  {
    id: "risk_blocked_path",
    cellType: "risk",
    activityType: "fortuneEvent",
    difficulty: "deep",
    title: "Camino bloqueado",
    instructions:
      "Si ganas una pieza, debes colocarla en una dirección distinta a la que habías planeado.",
    effect: {
      type: "placementRestriction",
      description: "La pieza debe colocarse en otra dirección válida.",
    },
  },

  // =====================================================
  // ESTRATEGIA: CASO DE CIBERSEGURIDAD
  // =====================================================
  {
    id: "strategy_phishing_soft",
    cellType: "strategy",
    activityType: "cyberCase",
    difficulty: "soft",
    title: "Premio sospechoso",
    instructions:
      "Analicen el caso y elijan la acción más segura.",
    question:
      "Llega un mensaje ofreciendo monedas gratis para un juego. ¿Qué deberían hacer primero?",
    options: [
      "Abrir el enlace",
      "Revisar la información en la página oficial",
      "Compartirlo con amigos",
    ],
    correctOptionIndex: 1,
    explanation:
      "Verificar desde el canal oficial evita interactuar directamente con un enlace posiblemente malicioso.",
  },
  {
    id: "strategy_account_medium",
    cellType: "strategy",
    activityType: "cyberCase",
    difficulty: "medium",
    title: "Cuenta comprometida",
    instructions:
      "Elijan las dos acciones más importantes y expliquen el orden.",
    question:
      "Alguien entró a una cuenta sin permiso. ¿Qué acciones deberían realizar?",
    options: [
      "Cambiar la contraseña",
      "Cerrar sesiones abiertas",
      "Ignorar el problema",
      "Avisar a una persona de confianza",
    ],
    explanation:
      "Cambiar la contraseña, cerrar sesiones y solicitar apoyo son medidas útiles para recuperar la cuenta.",
  },
  {
    id: "strategy_privacy_deep",
    cellType: "strategy",
    activityType: "cyberCase",
    difficulty: "deep",
    title: "Captura compartida",
    instructions:
      "Creen un plan familiar de tres pasos para enfrentar el caso.",
    question:
      "Una conversación privada fue capturada y compartida en otro grupo. ¿Qué deberían hacer?",
    explanation:
      "El plan puede incluir guardar evidencia, pedir que se elimine, reportar el contenido y solicitar apoyo.",
  },

  // =====================================================
  // CONFIANZA: ACUERDO LÚDICO
  // =====================================================
  {
    id: "trust_ten_words_soft",
    cellType: "trust",
    activityType: "trustChallenge",
    difficulty: "soft",
    title: "Regla en diez palabras",
    instructions:
      "Creen entre todos una regla familiar digital usando un máximo de diez palabras.",
    question:
      "La regla debe ayudar a pedir ayuda cuando aparezca un problema online.",
  },
  {
    id: "trust_required_words_medium",
    cellType: "trust",
    activityType: "trustChallenge",
    difficulty: "medium",
    title: "Palabras obligatorias",
    instructions:
      "Creen un acuerdo familiar que incluya estas tres palabras: escuchar, permiso y privacidad.",
    question:
      "Todos deben estar de acuerdo con la frase final.",
  },
  {
    id: "trust_build_together_deep",
    cellType: "trust",
    activityType: "trustChallenge",
    difficulty: "deep",
    title: "Acuerdo por turnos",
    instructions:
      "Cada jugador agrega una parte del acuerdo: problema, regla, excepción y compromiso.",
    question:
      "El acuerdo debe equilibrar autonomía y seguridad digital.",
  },
];