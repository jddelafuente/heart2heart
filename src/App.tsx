import { useEffect, useState } from "react";
import { QUESTIONNAIRE } from "./content/questionnaire";
import type {
  BoardCellType,
  GameSession,
  PlayerRole,
  QuestionnaireAnswer,
  PeerRating,
} from "./domain/types";
import { getActivityById } from "./engine/cellActivityEngine";
import {
  assignTokenForCurrentTurn,
  createSession,
  getActivePlayer,
  getCurrentAssignedToken,
  resetTurnTimer,
  selectCellForCurrentTurn,
} from "./engine/sessionEngine";
import {
  resolveActivityRound,
  type RoundScoringSummary,
} from "./engine/roundScoringEngine";
import { getAllSessions, saveSession } from "./storage/sessionStorage";
import "./App.css";

type AppPhase =
  | "playerSetup"
  | "questionnaire"
  | "tokenSelection"
  | "cellSelection"
  | "activity"
  | "roundReflection";

type SetupPlayer = {
  alias: string;
  role: PlayerRole;
};

function createDefaultPlayers(count: number): SetupPlayer[] {
  return Array.from({ length: count }, (_, index) => {
    let role: PlayerRole = "otro";

    if (index === 0) role = "hijo/a";
    if (index === 1) role = "madre/padre";

    return {
      alias: `Jugador ${index + 1}`,
      role,
    };
  });
}

function upsertSavedSession(
  previousSessions: GameSession[],
  updatedSession: GameSession
): GameSession[] {
  return [
    updatedSession,
    ...previousSessions.filter(
      (savedSession) => savedSession.id !== updatedSession.id
    ),
  ];
}

function App() {

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [phase, setPhase] = useState<AppPhase>("playerSetup");

  const [playerCount, setPlayerCount] = useState(2);
  const [playersSetup, setPlayersSetup] = useState<SetupPlayer[]>([]);

  const [session, setSession] = useState<GameSession | null>(null);
  const [savedSessions, setSavedSessions] = useState<GameSession[]>([]);
  const [feedback, setFeedback] = useState("");
  const [lastTurnDuration, setLastTurnDuration] = useState<number | null>(null);

  const [ratingEvaluatorIndex, setRatingEvaluatorIndex] = useState(0);
  const [roundRatings, setRoundRatings] = useState<PeerRating[]>([]);

  const [currentRating, setCurrentRating] = useState({
    participation: 3,
    listening: 3,
    specialCriterion: 3,
  });

  const [lastRoundSummary, setLastRoundSummary] = useState<RoundScoringSummary | null>(null);
  const [setupPlayerIndex, setSetupPlayerIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentAnswers, setCurrentAnswers] = useState<QuestionnaireAnswer[]>([]);
  const [allPlayerAnswers, setAllPlayerAnswers] = useState<QuestionnaireAnswer[][]>([]);

  useEffect(() => {
    async function loadSavedSessions() {
      try {
        const sessions = await getAllSessions();

        const activeSessions = sessions
          .filter((savedSession) => savedSession.status === "active")
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          );

        setSavedSessions(activeSessions);
      } catch (error) {
        console.error("No fue posible cargar las sesiones:", error);
      }
    }

    void loadSavedSessions();
  }, []);

  const setupPlayer = playersSetup[setupPlayerIndex];
  const currentQuestion = QUESTIONNAIRE[questionIndex];

  const activePlayer = session ? getActivePlayer(session) : null;
  const evaluators =
    session && activePlayer
      ? session.players.filter((player) => player.id !== activePlayer.id)
      : [];

  const currentEvaluator = evaluators[ratingEvaluatorIndex] ?? null;

  const assignedToken = session ? getCurrentAssignedToken(session) : null;
  const currentActivity = session
    ? getActivityById(session.currentActivityId ?? null)
    : null;

  async function persistSession(updatedSession: GameSession) {
    setSession(updatedSession);
    setSavedSessions((previousSessions) =>
      upsertSavedSession(previousSessions, updatedSession)
    );

    try {
      await saveSession(updatedSession);
    } catch (error) {
      console.error("No fue posible guardar la sesión:", error);
    }
  }

  // Se añade setPhase("playerSetup") para asegurar un reset limpio al volver al inicio
  function startPlayerSetup(count: number) {
    setPlayerCount(count);
    setPlayersSetup(createDefaultPlayers(count));

    setSetupPlayerIndex(0);
    setQuestionIndex(0);
    setCurrentAnswers([]);
    setAllPlayerAnswers([]);

    setSession(null);
    setFeedback("");
    setLastTurnDuration(null);
    setPhase("questionnaire");
  }

  function answerQuestion(optionId: string) {
    if (!currentQuestion || !setupPlayer) return;

    const newAnswer: QuestionnaireAnswer = {
      questionId: currentQuestion.id,
      optionId,
    };

    const updatedCurrentAnswers = [...currentAnswers, newAnswer];
    const isLastQuestion = questionIndex === QUESTIONNAIRE.length - 1;
    const isLastPlayer = setupPlayerIndex === playersSetup.length - 1;

    if (!isLastQuestion) {
      setCurrentAnswers(updatedCurrentAnswers);
      setQuestionIndex((currentIndex) => currentIndex + 1);
      return;
    }

    const updatedAllPlayerAnswers = [
      ...allPlayerAnswers,
      updatedCurrentAnswers,
    ];

    if (!isLastPlayer) {
      setAllPlayerAnswers(updatedAllPlayerAnswers);
      setCurrentAnswers([]);
      setQuestionIndex(0);
      setSetupPlayerIndex((currentIndex) => currentIndex + 1);
      return;
    }

    startGame(updatedAllPlayerAnswers);
  }

  function startGame(questionnaireAnswersByPlayer: QuestionnaireAnswer[][]) {
    const newSession = createSession(
      playersSetup.map((player, index) => ({
        alias: player.alias,
        role: player.role,
        questionnaireAnswers: questionnaireAnswersByPlayer[index] ?? [],
      }))
    );

    const preparedTurn = assignTokenForCurrentTurn(newSession);

    setFeedback("");
    setLastTurnDuration(null);
    setPhase("tokenSelection");
    void persistSession(preparedTurn.session);
  }

  function resumeSession(savedSession: GameSession) {
    const resumedSession = resetTurnTimer(savedSession);
    const preparedTurn = assignTokenForCurrentTurn(resumedSession);

    setFeedback("");
    setLastTurnDuration(null);
    setPhase("tokenSelection");
    void persistSession(preparedTurn.session);
  }

  // Al avanzar, limpiamos el feedback visual del pasado para evitar duplicidad de información
  function continueWithAssignedToken() {
    setFeedback("");
    setLastTurnDuration(null);
    setPhase("cellSelection");
  }

  function handleCellSelection(cellType: BoardCellType) {
    if (!session) return;

    try {
      const updatedSession = selectCellForCurrentTurn(session, cellType);

      setFeedback("");
      setPhase("activity");
      void persistSession(updatedSession);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo crear la actividad para esta casilla.";

      alert(message);
    }
  }

  function completeActivity() {
    setRatingEvaluatorIndex(0);
    setRoundRatings([]);
    setCurrentRating({
      participation: 3,
      listening: 3,
      specialCriterion: 3,
    });
    setLastRoundSummary(null);
    setPhase("roundReflection");
  }

  function getSpecialCriterionLabel(): string {
    switch (session?.currentCellType) {
      case "neutral":
        return "Argumentación";
      case "empathy":
        return "Comprensión";
      case "risk":
        return "Adaptación";
      case "strategy":
        return "Calidad de la solución";
      case "trust":
        return "Cooperación";
      default:
        return "Desempeño";
    }
  }

  function submitCurrentRating() {
    if (!session || !currentEvaluator) {
      return;
    }

    const rating: PeerRating = {
      evaluatorPlayerId: currentEvaluator.id,
      participation: currentRating.participation,
      listening: currentRating.listening,
      specialCriterion: currentRating.specialCriterion,
    };

    const updatedRatings = [...roundRatings, rating];
    const isLastEvaluator = ratingEvaluatorIndex === evaluators.length - 1;

    if (!isLastEvaluator) {
      setRoundRatings(updatedRatings);
      setRatingEvaluatorIndex((currentIndex) => currentIndex + 1);
      setCurrentRating({
        participation: 3,
        listening: 3,
        specialCriterion: 3,
      });
      return;
    }

    finishScoredRound(updatedRatings);
  }

  function finishScoredRound(ratings: PeerRating[]) {
    if (!session) {
      return;
    }

    const endedAt = new Date();
    const startedAt = new Date(session.currentTurnStartedAt);

    const durationSeconds = Math.max(
      0,
      Math.round((endedAt.getTime() - startedAt.getTime()) / 1000)
    );

    const result = resolveActivityRound({
      session,
      ratings,
      durationSeconds,
    });

    const preparedNextTurn = assignTokenForCurrentTurn(result.session);

    // Definimos el mensaje dinámico para el aviso emergente temporal
    if (result.summary.pieceEarned === 1) {
      setToastMessage(`🏆 ¡${activePlayer?.alias} obtuvo una pieza de camino!`);
    } else {
      setToastMessage(`✨ Turno completado por ${activePlayer?.alias}`);
    }

    // Configura el temporizador para que la ventana desaparezca automáticamente a los 3 segundos (3000 ms)
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);

    setFeedback(
      result.summary.pieceEarned === 1
        ? "¡Ganaste una pieza de camino!"
        : "Esta vez no ganaste una pieza. Puedes intentarlo nuevamente en tu próximo turno."
    );

    setLastTurnDuration(durationSeconds);
    setLastRoundSummary(result.summary);

    setPhase("tokenSelection");
    void persistSession(preparedNextTurn.session);
  }

  if (phase === "playerSetup") {
    return (
      <main>
        {/* Usamos el mismo header con la clase de centrado y el logo */}
        <header className="game-header">
          <img src="/logo.png" alt="Heart2Heart Logo" className="game-logo-title" />
        </header>
        
        <p className="activity-instructions-box">Configura la partida antes de comenzar</p>

        {savedSessions.length > 0 && (
          <section>
            <h2>Continuar partida</h2>
            <button onClick={() => resumeSession(savedSessions[0])}>
              Continuar última partida guardada — ronda{" "}
              {savedSessions[0].roundNumber}
            </button>
          </section>
        )}

        <section>
          <h2>¿Cuántos jugadores participarán?</h2>
          <p className="instruction-text">
            Selecciona la cantidad de personas que responderán el cuestionario inicial.
          </p>

          {[2, 3, 4, 5, 6].map((count) => (
            <button key={count} onClick={() => startPlayerSetup(count)}>
              {count} jugadores
            </button>
          ))}

          <p className="instruction-text" style={{ marginTop: "1rem" }}>
            Cantidad seleccionada actualmente: {playerCount}
          </p>
        </section>
      </main>
    );
  }

  if (phase === "questionnaire" && setupPlayer && currentQuestion) {
    return (
      <main>
        <header className="game-header">
          <img src="/logo.png" alt="Heart2Heart Logo" className="game-logo-title" />
        </header>

        <p className="activity-instructions-box">Cuestionario inicial para adaptar la primera partida</p>

        <h2>
          Responde: {setupPlayer.alias} ({setupPlayer.role})
        </h2>

        <p className="instruction-text">
          Jugador {setupPlayerIndex + 1} de {playersSetup.length}
        </p>

        <p className="instruction-text">
          Pregunta {questionIndex + 1} de {QUESTIONNAIRE.length}
        </p>

        <h3>{currentQuestion.text}</h3>

        {currentQuestion.options.map((option) => (
          <button key={option.id} onClick={() => answerQuestion(option.id)}>
            {option.text}
          </button>
        ))}
      </main>
    );
  }

  return (
    <main>
      {/* Cabecera optimizada: Compacta para evitar desperdicio de espacio en móviles */}
      <header className="game-header">
        <img src="/logo.png" alt="Heart2Heart Logo" className="game-logo-title" />
        {session && (
          <div className="round-badge-container">
            <span className="round-badge-pill">Ronda {session.roundNumber}</span>
          </div>
        )}
      </header>

      {session && activePlayer ? (
        <>
          {/* Panel de Puntajes con título estético */}
          <section className="scoreboard-section">
            <div className="scoreboard-header">
              <h2>Puntajes del Tablero</h2>
            </div>
            <ul>
              {session.players.map((player) => (
                <li key={player.id}>
                  <strong>{player.alias}</strong>
                  <span>🧩 Piezas de camino: {player.resources.pathPieces ?? 0}</span>
                </li>
              ))}
            </ul>
          </section>

          {phase === "tokenSelection" && assignedToken && (
            <section className="token-selection-phase">
              <div className="turn-announcement">
                <h2>🎯 Turno de: <span className="active-player-name">{activePlayer.alias}</span></h2>
                <p className="game-instruction-alert">
                  ¡Atención! Lean el siguiente hábito secreto digital en voz alta para la mesa antes de avanzar.
                </p>
              </div>

              {/* Tarjeta del Token rediseñada como una credencial de juego */}
              <div className="token-card-premium">
                <div className="token-card-header">
                  <span className="token-badge">Hábito Asignado</span>
                  <span className="token-category-badge">{assignedToken.category}</span>
                </div>
                <h3 className="token-card-title">{assignedToken.name}</h3>
                <p className="token-card-description">{assignedToken.description}</p>
                <div className="token-card-footer">
                  <p>🔍 Usen este comportamiento para guiar las sospechas e investigaciones en la mesa.</p>
                </div>
              </div>

              <button onClick={continueWithAssignedToken} className="continue-turn-btn">
                Avanzar a Selección de Casillas ➔
              </button>

              {/* El Historial de Resultados se renderiza abajo si existe */}
              {feedback && (
                <div className="feedback-container-premium">
                  <div className="feedback-badge-top">Historial Reciente</div>
                  
                  {/* Animación especial condicional si ganó la pieza */}
                  {lastRoundSummary && lastRoundSummary.pieceEarned === 1 ? (
                    <div className="victory-banner-animate">
                      🎉 ¡GANASTE UNA PIEZA DE CAMINO!
                    </div>
                  ) : (
                    <div className="try-again-banner">
                      {feedback}
                    </div>
                  )}

                  {lastRoundSummary && (
                    <div className="summary-compact-grid">
                      <div className="summary-stat-row">
                        <span>Puntuación social:</span>
                        <strong>{lastRoundSummary.socialScore} / 5</strong>
                      </div>
                      <div className="summary-stat-row">
                        <span>Puntuación final:</span>
                        <strong>{lastRoundSummary.finalScore} / 5</strong>
                      </div>
                      <div className="summary-stat-row">
                        <span>Umbral requerido:</span>
                        <strong>{lastRoundSummary.pieceThreshold}</strong>
                      </div>
                      
                      {lastRoundSummary.effectDescription && (
                        <div className="risk-effect-box-mini">
                          <span>🎲 {lastRoundSummary.effectDescription}</span>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {lastTurnDuration !== null && (
                    <p className="turn-time-footer">⏱️ Duración del turno: {lastTurnDuration} segundos</p>
                  )}
                </div>
              )}
            </section>
          )}

          {phase === "cellSelection" && (
            <section>
              <h2>¿En qué casilla caíste?</h2>
              <p className="instruction-text">
                Selecciona el tipo de casilla donde está tu ficha en el tablero físico.
              </p>

              <button onClick={() => handleCellSelection("neutral")}>
                ⬜ Camino neutral
                <span>Trivia y argumentación</span>
              </button>

              <button onClick={() => handleCellSelection("empathy")}>
                🖐️ Empatía
                <span>Mímica, dibujo o mini-juego grupal</span>
              </button>

              <button onClick={() => handleCellSelection("risk")}>
                🎲 Riesgo
                <span>Carta sorpresa que modifica la partida</span>
              </button>

              <button onClick={() => handleCellSelection("strategy")}>
                ♞ Estrategia
                <span>Resuelve un caso de ciberseguridad</span>
              </button>

              <button onClick={() => handleCellSelection("trust")}>
                🤝 Confianza
                <span>Construye un acuerdo familiar</span>
              </button>
            </section>
          )}

          {phase === "activity" && currentActivity && (
            <section>
              {/* Le agregamos la clase de animación al título */}
              <div className="activity-header-divider">
                <h2 className="activity-title-animate">{currentActivity.title}</h2>
              </div>
              
              {/* Envolvemos en activity-meta y corregimos a difficulty-pill */}
              <div className="activity-meta">
                <span className={`difficulty-pill ${session.currentDifficulty}`}>
                  {session.currentDifficulty === "soft"
                    ? "Amigable"
                    : session.currentDifficulty === "medium"
                      ? "Intermedia"
                      : "Profunda"}
                </span>
              </div>

              <p className="activity-instructions-box">{currentActivity.instructions}</p>

              {currentActivity.question && (
                <h3>{currentActivity.question}</h3>
              )}

              {currentActivity.options && (
                <ol>
                  {currentActivity.options.map((option, index) => (
                    <li key={`${currentActivity.id}_${index}`}>{option}</li>
                  ))}
                </ol>
              )}

              {currentActivity.effect && (
                <div className="activity-effect-card">
                  <strong>Efecto de la carta</strong>
                  <p className="instruction-text">{currentActivity.effect.description}</p>
                </div>
              )}

              <button onClick={completeActivity}>Actividad completada</button>
            </section>
          )}

          {phase === "activity" && !currentActivity && (
            <section>
              <h2>No se encontró la actividad</h2>
              <p>
                Revisa que `cellActivities.ts` contenga actividades para esta casilla y dificultad.
              </p>
              <button onClick={() => setPhase("cellSelection")}>
                Volver a elegir casilla
              </button>
            </section>
          )}

          {phase === "roundReflection" && currentEvaluator && (
            <section className="evaluation-card">
              <h2>Evaluación de la ronda</h2>
              <p className="evaluation-subtitle">
                Ahora evalúa: <strong>{currentEvaluator.alias}</strong>
              </p>
              <p className="evaluation-target">
                Jugador evaluado: <strong>{activePlayer.alias}</strong>
              </p>

              {/* Criterio 1: Participación */}
              <div className="rating-group">
                <h3>Participación</h3>
                <div className="rating-buttons">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={`part_${value}`}
                      type="button"
                      className={`rating-btn ${currentRating.participation === value ? "active" : ""}`}
                      onClick={() =>
                        setCurrentRating((prev) => ({ ...prev, participation: value }))
                      }
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              {/* Criterio 2: Escucha */}
              <div className="rating-group">
                <h3>Escucha</h3>
                <div className="rating-buttons">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={`list_${value}`}
                      type="button"
                      className={`rating-btn ${currentRating.listening === value ? "active" : ""}`}
                      onClick={() =>
                        setCurrentRating((prev) => ({ ...prev, listening: value }))
                      }
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              {/* Criterio 3: Criterio Especial Dinámico */}
              <div className="rating-group">
                <h3>{getSpecialCriterionLabel()}</h3>
                <div className="rating-buttons">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={`spec_${value}`}
                      type="button"
                      className={`rating-btn ${currentRating.specialCriterion === value ? "active" : ""}`}
                      onClick={() =>
                        setCurrentRating((prev) => ({ ...prev, specialCriterion: value }))
                      }
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={submitCurrentRating} className="submit-evaluation-btn">
                Guardar evaluación
              </button>
              
              <p className="evaluation-counter">
                Evaluación {ratingEvaluatorIndex + 1} de {evaluators.length}
              </p>
            </section>
          )}
        </>
      ) : (
        <section>
          <p>No hay una sesión activa.</p>
          <button onClick={() => setPhase("playerSetup")}>
            Volver al inicio
          </button>
        </section>
      )}

      {/* Toast emergente flotante automático */}
      {toastMessage && (
        <div className="game-toast-popup">
          <p>{toastMessage}</p>
        </div>
      )}
      
    </main>
  );
}

export default App;