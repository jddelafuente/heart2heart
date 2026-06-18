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
  const [phase, setPhase] = useState<AppPhase>("playerSetup");

  const [playerCount, setPlayerCount] = useState(2);
  const [playersSetup, setPlayersSetup] = useState<SetupPlayer[]>([]);

  const [session, setSession] = useState<GameSession | null>(null);
  const [savedSessions, setSavedSessions] = useState<GameSession[]>([]);
  const [feedback, setFeedback] = useState("");
  const [lastTurnDuration, setLastTurnDuration] = useState<number | null>(null);

  const [ratingEvaluatorIndex, setRatingEvaluatorIndex] =
  useState(0);

const [roundRatings, setRoundRatings] = useState<
  PeerRating[]
>([]);

const [currentRating, setCurrentRating] = useState({
  participation: 3,
  listening: 3,
  specialCriterion: 3,
});

const [lastRoundSummary, setLastRoundSummary] =
  useState<RoundScoringSummary | null>(null);
  const [setupPlayerIndex, setSetupPlayerIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentAnswers, setCurrentAnswers] = useState<QuestionnaireAnswer[]>([]);
  const [allPlayerAnswers, setAllPlayerAnswers] = useState<
    QuestionnaireAnswer[][]
  >([]);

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
    ? session.players.filter(
        (player) => player.id !== activePlayer.id
      )
    : [];

const currentEvaluator =
  evaluators[ratingEvaluatorIndex] ?? null;
  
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
    specialCriterion:
      currentRating.specialCriterion,
  };

  const updatedRatings = [...roundRatings, rating];
  const isLastEvaluator =
    ratingEvaluatorIndex === evaluators.length - 1;

  if (!isLastEvaluator) {
    setRoundRatings(updatedRatings);
    setRatingEvaluatorIndex(
      (currentIndex) => currentIndex + 1
    );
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
  const startedAt = new Date(
    session.currentTurnStartedAt
  );

  const durationSeconds = Math.max(
    0,
    Math.round(
      (endedAt.getTime() - startedAt.getTime()) /
        1000
    )
  );

  const result = resolveActivityRound({
    session,
    ratings,
    durationSeconds,
  });

  const preparedNextTurn =
    assignTokenForCurrentTurn(result.session);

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
        <h1>Heart2Heart</h1>
        <p>Configura la partida antes de comenzar</p>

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

          <p>
            Selecciona la cantidad de personas que responderán el cuestionario
            inicial.
          </p>

          {[2, 3, 4, 5, 6].map((count) => (
            <button key={count} onClick={() => startPlayerSetup(count)}>
              {count} jugadores
            </button>
          ))}

          <p style={{ marginTop: "1rem" }}>
            Cantidad seleccionada actualmente: {playerCount}
          </p>
        </section>
      </main>
    );
  }

  if (phase === "questionnaire" && setupPlayer && currentQuestion) {
    return (
      <main>
        <h1>Heart2Heart</h1>
        <p>Cuestionario inicial para adaptar la primera partida</p>

        <h2>
          Responde: {setupPlayer.alias} ({setupPlayer.role})
        </h2>

        <p>
          Jugador {setupPlayerIndex + 1} de {playersSetup.length}
        </p>

        <p>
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
      <h1>Heart2Heart</h1>
      <p>Juego híbrido familiar</p>

      {session && activePlayer ? (
        <>
          <section>
            <h2>Estado de la partida</h2>
            <p>Ronda: {session.roundNumber}</p>

            <h3>Jugadores</h3>

            <ul>
              {session.players.map((player) => (
                <li key={player.id}>
                  <strong>{player.alias}</strong>
                  Piezas de camino:{" "}
{player.resources.pathPieces ?? 0} | AC:{" "}
                  {player.traits.AC ?? 0} | EV: {player.traits.EV ?? 0} | EF:{" "}
                  {player.traits.EF ?? 0} | Total:{" "}
                  {player.traits.total ?? 0}
                </li>
              ))}
            </ul>
          </section>

          {phase === "tokenSelection" && assignedToken && (
            <section>
              <h2>Turno de {activePlayer.alias}</h2>
              <p>La app asignó automáticamente este token:</p>

              <div
                style={{
                  padding: "1.25rem",
                  border: "1px solid #ccc",
                  borderRadius: "12px",
                  marginBottom: "1rem",
                }}
              >
                <h3>{assignedToken.name}</h3>
                <p>{assignedToken.description}</p>
                <p>
                  <strong>Categoría:</strong> {assignedToken.category}
                </p>
              </div>

              <button onClick={continueWithAssignedToken}>Ver casillas</button>
            </section>
          )}

          {phase === "cellSelection" && (
            <section>
              <h2>¿En qué casilla caíste?</h2>
              <p>
                Selecciona el tipo de casilla donde está tu ficha en el tablero
                físico.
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
              <h2>{currentActivity.title}</h2>

              <p>
                <strong>Dificultad:</strong>{" "}
                {session.currentDifficulty === "soft"
                  ? "Amigable"
                  : session.currentDifficulty === "medium"
                    ? "Intermedia"
                    : "Profunda"}
              </p>

              <p>{currentActivity.instructions}</p>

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
                <div
                  style={{
                    padding: "1rem",
                    border: "1px solid #ccc",
                    borderRadius: "12px",
                    marginBottom: "1rem",
                  }}
                >
                  <strong>Efecto de la carta</strong>
                  <p>{currentActivity.effect.description}</p>
                </div>
              )}

              <button onClick={completeActivity}>Actividad completada</button>
            </section>
          )}

          {phase === "activity" && !currentActivity && (
            <section>
              <h2>No se encontró la actividad</h2>
              <p>
                Revisa que `cellActivities.ts` contenga actividades para esta
                casilla y dificultad.
              </p>
              <button onClick={() => setPhase("cellSelection")}>
                Volver a elegir casilla
              </button>
            </section>
          )}
          {phase === "roundReflection" &&
  currentEvaluator && (
    <section>
      <h2>Evaluación de la ronda</h2>

      <p>
        Ahora evalúa:{" "}
        <strong>{currentEvaluator.alias}</strong>
      </p>

      <p>
        Jugador evaluado:{" "}
        <strong>{activePlayer.alias}</strong>
      </p>

      <h3>Participación</h3>

      <select
        value={currentRating.participation}
        onChange={(event) =>
          setCurrentRating((previous) => ({
            ...previous,
            participation: Number(
              event.target.value
            ),
          }))
        }
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>

      <h3>Escucha</h3>

      <select
        value={currentRating.listening}
        onChange={(event) =>
          setCurrentRating((previous) => ({
            ...previous,
            listening: Number(
              event.target.value
            ),
          }))
        }
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>

      <h3>{getSpecialCriterionLabel()}</h3>

      <select
        value={currentRating.specialCriterion}
        onChange={(event) =>
          setCurrentRating((previous) => ({
            ...previous,
            specialCriterion: Number(
              event.target.value
            ),
          }))
        }
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>

      <button
        onClick={submitCurrentRating}
        style={{ marginTop: "1rem" }}
      >
        Guardar evaluación
      </button>

      <p>
        Evaluación {ratingEvaluatorIndex + 1} de{" "}
        {evaluators.length}
      </p>
    </section>
    
  )}
          {feedback && (
            <section>
              <h2>Resultado anterior</h2>
              <p>{feedback}</p>
              {lastRoundSummary && (
                <>
                  <p>
                    <strong>Puntuación social:</strong>{" "}
                    {lastRoundSummary.socialScore} / 5
                  </p>

                  <p>
                    <strong>Puntuación final:</strong>{" "}
                    {lastRoundSummary.finalScore} / 5
                  </p>

                  <p>
                    <strong>Pieza obtenida:</strong>{" "}
                    {lastRoundSummary.pieceEarned === 1 ? "Sí" : "No"}
                  </p>

                  <p>
                    <strong>Umbral para obtener pieza:</strong>{" "}
                    {lastRoundSummary.pieceThreshold}
                  </p>

                  {lastRoundSummary.effectDescription && (
                    <div
                      style={{
                        padding: "1rem",
                        border: "1px solid #ccc",
                        borderRadius: "12px",
                        marginTop: "1rem",
                      }}
                    >
                      <strong>🎲 Efecto de Riesgo aplicado</strong>

                      <p>{lastRoundSummary.effectDescription}</p>

                      {lastRoundSummary.scoreAdjustment !== 0 && (
                        <p>
                          Ajuste al puntaje:{" "}
                          {lastRoundSummary.scoreAdjustment > 0 ? "+" : ""}
                          {lastRoundSummary.scoreAdjustment}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
              {lastTurnDuration !== null && (
                <p>
                  <strong>Tiempo del turno:</strong> {lastTurnDuration} segundos
                </p>
              )}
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
    </main>
  );
}

export default App;
