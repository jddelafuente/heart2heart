import { useState } from "react";
import { QUESTIONNAIRE } from "./content/questionnaire";
import type { GameCard, GameSession, QuestionnaireAnswer } from "./domain/types";
import { getRecommendedTokens } from "./engine/tokenEngine";
import {
  createSession,
  getActivePlayer,
  getFirstCardByCategory,
  resolveCardOption,
} from "./engine/sessionEngine";
import "./App.css"; // ¡Asegúrate de que esta línea esté ahí!

const PLAYERS_SETUP = [
  {
    alias: "Jugador 1",
    role: "hijo/a" as const,
  },
  {
    alias: "Jugador 2",
    role: "madre/padre" as const,
  },
];

function App() {
  const [session, setSession] = useState<GameSession | null>(null);
  const [activeCard, setActiveCard] = useState<GameCard | null>(null);
  const [feedback, setFeedback] = useState("");
  

  const [setupPlayerIndex, setSetupPlayerIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentAnswers, setCurrentAnswers] = useState<QuestionnaireAnswer[]>([]);
  const [allPlayerAnswers, setAllPlayerAnswers] = useState<
    QuestionnaireAnswer[][]
  >([]);
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);

  const setupPlayer = PLAYERS_SETUP[setupPlayerIndex];
  const currentQuestion = QUESTIONNAIRE[questionIndex];

  function answerQuestion(optionId: string) {
    const newAnswer: QuestionnaireAnswer = {
      questionId: currentQuestion.id,
      optionId,
    };

    const updatedCurrentAnswers = [...currentAnswers, newAnswer];

    const isLastQuestion = questionIndex === QUESTIONNAIRE.length - 1;
    const isLastPlayer = setupPlayerIndex === PLAYERS_SETUP.length - 1;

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
      PLAYERS_SETUP.map((player, index) => ({
        alias: player.alias,
        role: player.role,
        questionnaireAnswers: questionnaireAnswersByPlayer[index] ?? [],
      }))
    );

    setSession(newSession);
    setActiveCard(null);
    setFeedback("");
  }

  function chooseToken(category: string) {
    const card = getFirstCardByCategory(category);

    if (!card) {
      alert("Todavía no hay una carta para esta categoría.");
      return;
    }

    setActiveCard(card);
    setFeedback("");
  }

function answerCard(optionId: string) {
  setPendingOptionId(optionId);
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
  setActiveCard(null);
  setPendingOptionId(null);
}

  const activePlayer = session ? getActivePlayer(session) : null;
  const recommendedTokens = activePlayer
    ? getRecommendedTokens(activePlayer)
    : [];

  if (!session) {
    return (
      <main style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
        <h1>Heart2Heart</h1>
        <p>Cuestionario inicial para adaptar la primera partida</p>

        <h2>
          Responde: {setupPlayer.alias} ({setupPlayer.role})
        </h2>

        <p>
          Pregunta {questionIndex + 1} de {QUESTIONNAIRE.length}
        </p>

        <h3>{currentQuestion.text}</h3>

        {currentQuestion.options.map((option) => (
          <button
            key={option.id}
            onClick={() => answerQuestion(option.id)}
            style={{
              display: "block",
              marginBottom: "0.75rem",
              padding: "0.75rem",
              width: "100%",
              maxWidth: "500px",
              textAlign: "left",
            }}
          >
            {option.text}
          </button>
        ))}
      </main>
    );
  }

  return (
    <main style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h1>Heart2Heart</h1>
      <p>Motor base del juego con cuestionario inicial</p>

      {activePlayer && (
        <>
          <h2>Estado de la partida</h2>

          <p>Ronda: {session.roundNumber}</p>

          <p>Escudos familiares: {session.familyResources.familyShields ?? 0}</p>

          <h3>Jugadores</h3>

          <ul>
            {session.players.map((player) => (
              <li key={player.id}>
                <strong>{player.alias}</strong> | Puntos:{" "}
                {player.resources.score ?? 0} | Escudos:{" "}
                {player.resources.shields ?? 0} | AC: {player.traits.AC} | EV:{" "}
                {player.traits.EV} | EF: {player.traits.EF} | Categorías:{" "}
                {JSON.stringify(player.categoryScores)}
              </li>
            ))}
          </ul>

          {!activeCard && (
            <>
              <h2>Turno de {activePlayer.alias}</h2>
              <p>Elige una etiqueta recomendada según el cuestionario:</p>

              {recommendedTokens.map((token) => (
                <button
                  key={token.id}
                  onClick={() => chooseToken(token.category)}
                  style={{
                    display: "block",
                    marginBottom: "0.75rem",
                    padding: "0.75rem",
                    width: "100%",
                    maxWidth: "500px",
                    textAlign: "left",
                  }}
                >
                  <strong>{token.name}</strong>
                  <br />
                  <span>{token.description}</span>
                </button>
              ))}
            </>
          )}

          {activeCard && (
            <>
              <h2>{activeCard.title}</h2>

              <p>{activeCard.prompt}</p>

              {activeCard.question && <h3>{activeCard.question}</h3>}

              {activeCard.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => answerCard(option.id)}
                  style={{
                    display: "block",
                    marginBottom: "0.75rem",
                    padding: "0.75rem",
                    width: "100%",
                    maxWidth: "500px",
                    textAlign: "left",
                  }}
                >
                  {option.text}
                </button>
              ))}
{pendingOptionId && (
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

    <button
      onClick={() => finishRound("good")}
      style={{ marginRight: "0.5rem", padding: "0.75rem" }}
    >
      ⭐⭐⭐⭐⭐ Fluyó increíble
    </button>

    <button
      onClick={() => finishRound("neutral")}
      style={{ marginRight: "0.5rem", padding: "0.75rem" }}
    >
      ⭐⭐⭐ Normal / Bien
    </button>

    <button
      onClick={() => finishRound("tense")}
      style={{ padding: "0.75rem" }}
    >
      ⭐ Tensa o Incómoda
    </button>
  </div>
)}
              

              {activeCard.bridgeQuestion && (
                <p>
                  <strong>Pregunta puente:</strong>{" "}
                  {activeCard.bridgeQuestion}
                </p>
              )}
            </>
          )}

          {feedback && (
            <>
              <h2>Feedback</h2>
              <p>{feedback}</p>
            </>
          )}
        </>
      )}
    </main>
  );
}

export default App;