import { useEffect, useState } from "react";
import { QUESTIONNAIRE } from "./content/questionnaire";
import type {
  GameCard,
  GameSession,
  PlayerRole,
  QuestionnaireAnswer,
} from "./domain/types";
import { getRecommendedTokens } from "./engine/tokenEngine";
import {
  createSession,
  getActivePlayer,
  getFirstCardByCategory,
  resetTurnTimer,
  resolveCardOption,
} from "./engine/sessionEngine";
import { getAllSessions, saveSession } from "./storage/sessionStorage";
import "./App.css";

type AppPhase =
  | "playerSetup"
  | "questionnaire"
  | "tokenSelection"
  | "cardAnswer"
  | "roundReflection";

type SetupPlayer = {
  alias: string;
  role: PlayerRole;
};

function createDefaultPlayers(count: number): SetupPlayer[] {
  return Array.from({ length: count }, (_, index) => {
    let role: PlayerRole = "otro";

    if (index === 0) {
      role = "hijo/a";
    }

    if (index === 1) {
      role = "madre/padre";
    }

    return {
      alias: `Jugador ${index + 1}`,
      role,
    };
  });
}

function App() {
  const [phase, setPhase] = useState<AppPhase>("playerSetup");


  const [playerCount, setPlayerCount] = useState(2);
  const [playersSetup, setPlayersSetup] = useState<SetupPlayer[]>([]);

  const [session, setSession] = useState<GameSession | null>(null);
  const [savedSessions, setSavedSessions] = useState<GameSession[]>([]);
  const [activeCard, setActiveCard] = useState<GameCard | null>(null);
  const [feedback, setFeedback] = useState("");
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);
  const [lastTurnDuration, setLastTurnDuration] = useState<number | null>(null);

  const [setupPlayerIndex, setSetupPlayerIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentAnswers, setCurrentAnswers] = useState<QuestionnaireAnswer[]>(
    []
  );
  const [allPlayerAnswers, setAllPlayerAnswers] = useState<
    QuestionnaireAnswer[][]
  >([]);

  useEffect(() => {
  async function loadSavedSessions() {
    const sessions = await getAllSessions();

    const activeSessions = sessions
      .filter((savedSession) => savedSession.status === "active")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    setSavedSessions(activeSessions);
  }

  void loadSavedSessions();
}, []);

  const setupPlayer = playersSetup[setupPlayerIndex];
  const currentQuestion = QUESTIONNAIRE[questionIndex];

  const activePlayer = session ? getActivePlayer(session) : null;
  const recommendedTokens =
  session && activePlayer ? getRecommendedTokens(session, activePlayer) : [];

  function startPlayerSetup(count: number) {
    const generatedPlayers = createDefaultPlayers(count);

    setPlayerCount(count);
    setPlayersSetup(generatedPlayers);

    setSetupPlayerIndex(0);
    setQuestionIndex(0);
    setCurrentAnswers([]);
    setAllPlayerAnswers([]);

    setSession(null);
    setActiveCard(null);
    setFeedback("");
    setPendingOptionId(null);
    setLastTurnDuration(null);

    setPhase("questionnaire");
  }

  function answerQuestion(optionId: string) {
    const newAnswer: QuestionnaireAnswer = {
      questionId: currentQuestion.id,
      optionId,
    };

    const updatedCurrentAnswers = [...currentAnswers, newAnswer];

    const isLastQuestion = questionIndex === QUESTIONNAIRE.length - 1;
    const isLastPlayer = setupPlayerIndex === playersSetup.length - 1;

    if (!isLastQuestion) {
      setCurrentAnswers(updatedCurrentAnswers);
      setQuestionIndex(questionIndex + 1);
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
      setSetupPlayerIndex(setupPlayerIndex + 1);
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

    setSession(newSession);
    setActiveCard(null);
    setFeedback("");
    setPendingOptionId(null);
    setLastTurnDuration(null);
    setPhase("tokenSelection");

    void saveSession(newSession);
    void saveSession(newSession);

    setSavedSessions((previousSessions) => [
    newSession,
  ...previousSessions.filter((item) => item.id !== newSession.id),
]);
  }

  function chooseToken(category: string) {
    const card = getFirstCardByCategory(category);

    if (!card) {
      alert("Todavía no hay una carta para esta categoría.");
      return;
    }

    setActiveCard(card);
    setFeedback("");
    setPendingOptionId(null);
    setLastTurnDuration(null);
    setPhase("cardAnswer");
  }

  function answerCard(optionId: string) {
    setPendingOptionId(optionId);
    setPhase("roundReflection");
  }
  function resumeSession(savedSession: GameSession) {
  const resumedSession = resetTurnTimer(savedSession);

  setSession(resumedSession);
  setActiveCard(null);
  setFeedback("");
  setPendingOptionId(null);
  setLastTurnDuration(null);
  setPhase("tokenSelection");

  void saveSession(resumedSession);
}

  function finishRound(feeling: "good" | "neutral" | "tense") {
    if (!session || !activeCard || !pendingOptionId) return;

    const roundInputs = {
      good: {
        comfort: 5,
        tension: 1,
        responseLength: 4,
        perceivedAccuracy: 7,
        feelingHeard: 5,
        respectfulTone: 5,
        changedTopic: false,
        shortAnswer: false,
        rushedRound: false,
      },
      neutral: {
        comfort: 3,
        tension: 3,
        responseLength: 3,
        perceivedAccuracy: 5,
        feelingHeard: 3,
        respectfulTone: 3,
        changedTopic: false,
        shortAnswer: false,
        rushedRound: false,
      },
      tense: {
        comfort: 2,
        tension: 4,
        responseLength: 2,
        perceivedAccuracy: 3,
        feelingHeard: 2,
        respectfulTone: 2,
        changedTopic: true,
        shortAnswer: true,
        rushedRound: false,
      },
    };

    const result = resolveCardOption({
      session,
      card: activeCard,
      optionId: pendingOptionId,
      roundInput: roundInputs[feeling],
    });

    setSession(result.session);
    setFeedback(result.feedback);
    setLastTurnDuration(result.turnDurationSeconds);
    setActiveCard(null);
    setPendingOptionId(null);
    setPhase("tokenSelection");

    void saveSession(result.session);
    setSavedSessions((previousSessions) => [
  result.session,
  ...previousSessions.filter((item) => item.id !== result.session.id),
]);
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
         Continuar última partida guardada — ronda {savedSessions[0].roundNumber}
         </button>
         </section>
)}

        <h2>¿Cuántos jugadores participarán?</h2>

        <p>Selecciona la cantidad de personas que responderán el cuestionario inicial.</p>

        {[2, 3, 4, 5, 6].map((count) => (
          <button key={count} onClick={() => startPlayerSetup(count)}>
            {count} jugadores
          </button>
        ))}

        <p style={{ marginTop: "1rem" }}>
          Cantidad seleccionada actualmente: {playerCount}
        </p>
      </main>
    );
  }

  if (phase === "questionnaire") {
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
      <p>Motor base con cuestionario, turnos, tiempo y guardado local</p>

      {session && activePlayer && (
        <>
          <section>
            <h2>Estado de la partida</h2>

            <p>Ronda: {session.roundNumber}</p>

            <h3>Jugadores</h3>

            <ul>
              {session.players.map((player) => (
                <li key={player.id}>
                  <strong>{player.alias}</strong>
                  Puntos: {player.resources.score ?? 0} | Escudos:{" "}
                  {player.resources.shields ?? 0} | AC: {player.traits.AC ?? 0}{" "}
                  | EV: {player.traits.EV ?? 0} | EF:{" "}
                  {player.traits.EF ?? 0} | Total: {player.traits.total ?? 0}
                  <br />
                  Categorías: {JSON.stringify(player.categoryScores)}
                </li>
              ))}
            </ul>
          </section>

          {phase === "tokenSelection" && (
            <section>
              <h2>Turno de {activePlayer.alias}</h2>
              <p>Elige una etiqueta recomendada según el cuestionario:</p>

              {recommendedTokens.map((token) => (
                <button
                  key={token.id}
                  onClick={() => chooseToken(token.category)}
                >
                  <strong>{token.name}</strong>
                  <span>{token.description}</span>
                </button>
              ))}
            </section>
          )}

          {(phase === "cardAnswer" || phase === "roundReflection") &&
            activeCard && (
              <section>
                <h2>{activeCard.title}</h2>

                <p>{activeCard.prompt}</p>

                {activeCard.question && <h3>{activeCard.question}</h3>}

                {phase === "cardAnswer" && (
                  <>
                    {activeCard.options.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => answerCard(option.id)}
                      >
                        {option.text}
                      </button>
                    ))}

                    {activeCard.bridgeQuestion && (
                      <p>
                        <strong>Pregunta puente:</strong>{" "}
                        {activeCard.bridgeQuestion}
                      </p>
                    )}
                  </>
                )}

                {phase === "roundReflection" && (
                  <div
                    style={{
                      marginTop: "1rem",
                      padding: "1rem",
                      border: "1px solid #ccc",
                      borderRadius: "8px",
                    }}
                  >
                    <h3>Mini evaluación de la ronda</h3>
                    <p>¿Cómo se sintió esta conversación?</p>

                    <button onClick={() => finishRound("good")}>
                      ⭐⭐⭐⭐⭐ Fluyó increíble
                    </button>

                    <button onClick={() => finishRound("neutral")}>
                      ⭐⭐⭐ Normal / Bien
                    </button>

                    <button onClick={() => finishRound("tense")}>
                      ⭐ Tensa o incómoda
                    </button>
                  </div>
                )}
              </section>
            )}

          {feedback && (
            <section>
              <h2>Feedback</h2>
              <p>{feedback}</p>

              {lastTurnDuration !== null && (
                <p>
                  <strong>Tiempo del turno:</strong> {lastTurnDuration}{" "}
                  segundos
                </p>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default App;