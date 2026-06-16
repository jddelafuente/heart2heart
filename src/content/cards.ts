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
          "Abrir un link sospechoso ya puede ser riesgoso, aunque no ingreses la contraseña.",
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
          "Buena práctica: verificar por canales oficiales reduce mucho el riesgo.",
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
    id: "case_compra_pase_batalla",
    type: "case",
    category: "finanzas_digitales",
    title: "El pase de batalla",
    prompt:
      "Quieres comprar un pase de batalla en un juego porque todos tus amigos lo tienen. La tarjeta de un adulto quedó guardada en la cuenta.",
    question: "¿Cuál sería la mejor decisión?",
    options: [
      {
        id: "a",
        text: "Comprar rápido porque la tarjeta ya está guardada.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -5,
            reason: "Realizó una compra sin autorización.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -2,
            reason: "Se debilitó el acuerdo familiar de compras digitales.",
          },
        ],
        feedback:
          "Usar una tarjeta guardada sin preguntar puede romper la confianza familiar.",
      },
      {
        id: "b",
        text: "Preguntar antes y revisar si realmente vale la pena comprarlo.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 7,
            reason: "Pidió autorización y evaluó la compra.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia reforzó acuerdos sobre compras digitales.",
          },
        ],
        feedback:
          "Buena práctica: pedir permiso y conversar evita conflictos y gastos impulsivos.",
      },
      {
        id: "c",
        text: "Buscar una forma alternativa gratuita antes de comprar.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 4,
            reason: "Buscó una opción menos riesgosa.",
          },
        ],
        feedback:
          "Buena decisión: comparar alternativas ayuda a evitar compras impulsivas.",
      },
    ],
    bridgeQuestion:
      "¿Qué reglas familiares deberían existir para compras dentro de juegos o apps?",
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
    id: "case_permisos_app",
    type: "case",
    category: "privacidad",
    title: "La app nueva",
    prompt:
      "Descargas una app de edición de fotos y te pide acceso a cámara, micrófono, contactos, ubicación y galería completa.",
    question: "¿Qué haces antes de aceptar?",
    options: [
      {
        id: "a",
        text: "Aceptar todo para que la app funcione mejor.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -4,
            reason: "Aceptó permisos sin revisar.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -1,
            reason: "Aumentó la exposición de datos.",
          },
        ],
        feedback:
          "No todas las apps necesitan todos los permisos. Conviene revisar antes de aceptar.",
      },
      {
        id: "b",
        text: "Aceptar solo los permisos necesarios y revisar la configuración.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 7,
            reason: "Limitó permisos innecesarios.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia protegió mejor sus datos.",
          },
        ],
        feedback:
          "Buena práctica: dar solo los permisos necesarios reduce riesgos de privacidad.",
      },
      {
        id: "c",
        text: "Preguntar a alguien de confianza si la app parece segura.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 4,
            reason: "Pidió apoyo antes de instalar.",
          },
        ],
        feedback:
          "Pedir ayuda antes de instalar una app desconocida puede evitar problemas.",
      },
    ],
    bridgeQuestion:
      "¿Qué permisos te parecerían raros para una app de fotos?",
  },

  {
    id: "case_desconocido_juego",
    type: "case",
    category: "chats_contactos",
    title: "Nuevo amigo en el juego",
    prompt:
      "Una persona que conociste jugando online te escribe todos los días y te pide pasar la conversación a otra aplicación privada.",
    question: "¿Qué sería más seguro?",
    options: [
      {
        id: "a",
        text: "Aceptar, porque parece buena onda.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -4,
            reason: "Confió demasiado rápido en un desconocido online.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -1,
            reason: "Aumentó el riesgo de contacto no seguro.",
          },
        ],
        feedback:
          "Que alguien parezca amable no elimina el riesgo. Conviene poner límites.",
      },
      {
        id: "b",
        text: "Mantener la conversación dentro del juego y no compartir datos personales.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 6,
            reason: "Mantuvo límites seguros.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia reforzó seguridad en interacciones online.",
          },
        ],
        feedback:
          "Buena práctica: no mover conversaciones con desconocidos a espacios más privados.",
      },
      {
        id: "c",
        text: "Conversarlo con un adulto o alguien de confianza si la situación incomoda.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 5,
            reason: "Pidió apoyo ante una situación dudosa.",
          },
        ],
        feedback:
          "Pedir apoyo no significa exagerar; ayuda a evaluar mejor la situación.",
      },
    ],
    bridgeQuestion:
      "¿Qué señales harían que una conversación online se vuelva incómoda o sospechosa?",
  },

  {
    id: "case_grupo_servidor",
    type: "case",
    category: "chats_contactos",
    title: "Servidor nuevo",
    prompt:
      "Te invitan a un servidor o grupo grande donde no conoces a casi nadie. Hay muchos mensajes, bromas internas y personas pidiendo que mandes fotos o audios.",
    question: "¿Qué haces?",
    options: [
      {
        id: "a",
        text: "Mandar algo rápido para encajar en el grupo.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -3,
            reason: "Compartió contenido por presión social.",
          },
        ],
        feedback:
          "No es necesario compartir cosas personales para pertenecer a un grupo.",
      },
      {
        id: "b",
        text: "Observar primero, revisar reglas del grupo y no compartir información personal.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 6,
            reason: "Evaluó el espacio antes de participar.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "Se fortalecieron criterios de participación online.",
          },
        ],
        feedback:
          "Buena práctica: observar el contexto antes de participar reduce riesgos.",
      },
      {
        id: "c",
        text: "Salir del grupo si hay presión o incomodidad.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 5,
            reason: "Puso un límite ante presión social.",
          },
        ],
        feedback:
          "Salir de un grupo incómodo también es una forma válida de autocuidado digital.",
      },
    ],
    bridgeQuestion:
      "¿Qué reglas debería tener un grupo online para sentirse seguro?",
  },

  {
    id: "case_correo_premio",
    type: "case",
    category: "phishing",
    title: "Premio inesperado",
    prompt:
      "Recibes un correo que dice que ganaste un teléfono nuevo. Para recibirlo debes entrar a un link y completar tus datos personales.",
    question: "¿Qué haces?",
    options: [
      {
        id: "a",
        text: "Completar los datos porque el premio parece real.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -5,
            reason: "Entregó datos ante un posible phishing.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -2,
            reason: "La familia perdió protección ante engaños digitales.",
          },
        ],
        feedback:
          "Los premios inesperados suelen ser una señal de alerta. Conviene verificar antes.",
      },
      {
        id: "b",
        text: "Revisar remitente, buscar señales extrañas y no entrar al link.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 7,
            reason: "Detectó señales de phishing.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia fortaleció detección de engaños.",
          },
        ],
        feedback:
          "Buena práctica: revisar remitente, ortografía, urgencia y links antes de actuar.",
      },
      {
        id: "c",
        text: "Preguntar en familia antes de responder.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 5,
            reason: "Buscó validación antes de entregar datos.",
          },
        ],
        feedback:
          "Conversarlo antes puede evitar caer en engaños digitales.",
      },
    ],
    bridgeQuestion:
      "¿Qué señales te harían sospechar que un mensaje es falso?",
  },

  {
    id: "case_soporte_falso",
    type: "case",
    category: "phishing",
    title: "Soporte técnico urgente",
    prompt:
      "Te llega un mensaje diciendo que tu cuenta será bloqueada en 10 minutos si no confirmas tu usuario y contraseña.",
    question: "¿Qué haces?",
    options: [
      {
        id: "a",
        text: "Responder rápido con los datos para no perder la cuenta.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -6,
            reason: "Compartió credenciales por presión de urgencia.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -2,
            reason: "Se debilitó la seguridad de cuentas.",
          },
        ],
        feedback:
          "La urgencia extrema es una señal típica de engaño. Nunca conviene compartir contraseñas.",
      },
      {
        id: "b",
        text: "Entrar directamente a la app oficial y revisar si hay alertas reales.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 8,
            reason: "Verificó desde la fuente oficial.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia reforzó verificación segura.",
          },
        ],
        feedback:
          "Buena práctica: entrar por canales oficiales, no por links del mensaje.",
      },
    ],
    bridgeQuestion:
      "¿Por qué crees que algunos mensajes falsos usan amenazas o urgencia?",
  },

  {
    id: "case_captura_historia",
    type: "case",
    category: "huella_digital",
    title: "La captura que quedó",
    prompt:
      "Subes una historia pensando que desaparecerá en 24 horas, pero alguien le toma captura y la comparte en otro grupo.",
    question: "¿Qué aprendizaje deja esta situación?",
    options: [
      {
        id: "a",
        text: "Que todo lo temporal puede igual dejar rastro.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 7,
            reason: "Reconoció permanencia de la huella digital.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia fortaleció conciencia sobre huella digital.",
          },
        ],
        feedback:
          "Exacto: aunque algo parezca temporal, puede guardarse, reenviarse o circular.",
      },
      {
        id: "b",
        text: "Que da lo mismo porque era solo una historia.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -3,
            reason: "Minimizó la permanencia del contenido digital.",
          },
        ],
        feedback:
          "Las historias también pueden dejar rastro si alguien las guarda o comparte.",
      },
      {
        id: "c",
        text: "Que antes de publicar conviene pensar quién podría verlo fuera del contexto original.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 6,
            reason: "Evaluó audiencia y contexto antes de publicar.",
          },
        ],
        feedback:
          "Buena práctica: pensar en el contexto futuro ayuda a cuidar la huella digital.",
      },
    ],
    bridgeQuestion:
      "¿Qué cosas conviene pensar antes de subir una foto, historia o comentario?",
  },

  {
    id: "case_foto_etiquetada",
    type: "case",
    category: "huella_digital",
    title: "Etiqueta incómoda",
    prompt:
      "Un amigo sube una foto donde apareces y te etiqueta. A ti no te gusta la foto, pero no quieres parecer pesado/a.",
    question: "¿Qué podrías hacer?",
    options: [
      {
        id: "a",
        text: "No decir nada, aunque te incomode.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -2,
            reason: "Evitó poner un límite sobre su imagen digital.",
          },
        ],
        feedback:
          "Si algo te incomoda, puedes pedirlo de forma respetuosa. Tu imagen también importa.",
      },
      {
        id: "b",
        text: "Pedirle de buena forma que quite la etiqueta o baje la foto.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 7,
            reason: "Puso un límite respetuoso sobre su huella digital.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "Se reforzó el cuidado de la imagen digital.",
          },
        ],
        feedback:
          "Buena práctica: pedir respeto por la propia imagen digital es válido.",
      },
      {
        id: "c",
        text: "Responder subiendo una foto mala de la otra persona.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -5,
            reason: "Respondió con una acción que puede escalar el conflicto.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -1,
            reason: "Se debilitó la convivencia digital.",
          },
        ],
        feedback:
          "Responder con venganza digital puede aumentar el problema.",
      },
    ],
    bridgeQuestion:
      "¿Cómo se puede pedir que bajen una foto sin pelear?",
  },

  {
    id: "case_meme_companero",
    type: "case",
    category: "convivencia_digital",
    title: "El meme del grupo",
    prompt:
      "En un grupo empiezan a compartir memes sobre una persona del curso. Algunos se ríen, pero la persona afectada no está en el grupo.",
    question: "¿Qué sería más respetuoso?",
    options: [
      {
        id: "a",
        text: "Reírse y reenviarlo porque todos lo hacen.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -4,
            reason: "Participó en una dinámica que puede dañar a otra persona.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -1,
            reason: "Se debilitó la convivencia digital.",
          },
        ],
        feedback:
          "Que muchas personas lo hagan no significa que no pueda afectar a alguien.",
      },
      {
        id: "b",
        text: "No reenviarlo y decir que puede ser pesado para la persona afectada.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 8,
            reason: "Puso un límite ante una dinámica dañina.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia fortaleció criterios de respeto online.",
          },
        ],
        feedback:
          "Buena práctica: no amplificar contenido que puede humillar o dañar.",
      },
      {
        id: "c",
        text: "Salir del grupo si la situación se vuelve incómoda.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 4,
            reason: "Evitó participar en una dinámica negativa.",
          },
        ],
        feedback:
          "Alejarse de una dinámica incómoda también puede ser una forma de cuidarse.",
      },
    ],
    bridgeQuestion:
      "¿Cómo se puede frenar una broma digital sin quedar como exagerado/a?",
  },

  {
    id: "case_acuerdo_horarios",
    type: "case",
    category: "convivencia_digital",
    title: "Acuerdo de horarios",
    prompt:
      "En la familia hay discusiones constantes por el uso del celular en la noche. Una persona siente que la controlan y otra siente que no hay límites.",
    question: "¿Qué solución sería más equilibrada?",
    options: [
      {
        id: "a",
        text: "Prohibir el celular sin conversar.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -2,
            reason: "Propuso una regla sin diálogo.",
          },
        ],
        feedback:
          "Una regla sin conversación puede generar resistencia o conflicto.",
      },
      {
        id: "b",
        text: "Hacer un acuerdo familiar claro con horarios, razones y excepciones.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: 8,
            reason: "Propuso un acuerdo familiar dialogado.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: 1,
            reason: "La familia fortaleció convivencia y regulación digital.",
          },
        ],
        feedback:
          "Buena práctica: los acuerdos funcionan mejor cuando tienen razones claras y son conversados.",
      },
      {
        id: "c",
        text: "No hablar del tema para evitar discusión.",
        effects: [
          {
            target: "activePlayer",
            resource: "score",
            operation: "add",
            value: -3,
            reason: "Evitó una conversación necesaria.",
          },
          {
            target: "family",
            resource: "familyShields",
            operation: "add",
            value: -1,
            reason: "Se mantuvo un conflicto familiar sin resolver.",
          },
        ],
        feedback:
          "Evitar el tema puede calmar el momento, pero no resuelve el problema de fondo.",
      },
    ],
    bridgeQuestion:
      "¿Qué acuerdo digital familiar sería justo para todos?",
  },
];