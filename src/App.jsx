import { useState, useEffect, useCallback } from "react";
import { getLetterStatuses, getKeyboardStatuses } from "./utils/wordleUtils";
import "./App.css";

const SOLUTIONS = ["REACT", "STATE", "HOOKS", "PROPS", "CLASS", "ARRAY", "FETCH", "ASYNC"];

const KEY_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
];

function pickWord() {
  return SOLUTIONS[Math.floor(Math.random() * SOLUTIONS.length)];
}

function Tile({ letter, status }) {
  return <div className={`tile ${status}`}>{letter.trim()}</div>;
}

function Row({ guess, statuses, isCurrent }) {
  const letters = guess.padEnd(5, " ").split("");

  return (
    <div className="row">
      {letters.map((letter, i) => {
        let status = "";
        if (statuses) status = statuses[i];
        else if (isCurrent && letter.trim() !== "") status = "filled";

        return <Tile key={i} letter={letter} status={status} />;
      })}
    </div>
  );
}

function GameBoard({ pastGuesses, currentGuess, solutionWord }) {
  const rows = [];

  for (let i = 0; i < 6; i++) {
    if (i < pastGuesses.length) {
      rows.push(
        <Row
          key={i}
          guess={pastGuesses[i]}
          statuses={getLetterStatuses(pastGuesses[i], solutionWord)}
        />
      );
    } else if (i === pastGuesses.length) {
      rows.push(<Row key={i} guess={currentGuess} statuses={null} isCurrent />);
    } else {
      rows.push(<Row key={i} guess="" statuses={null} />);
    }
  }

  return <div className="board">{rows}</div>;
}

function Keyboard({ onKey, pastGuesses, solutionWord }) {
  const keyStatuses = getKeyboardStatuses(pastGuesses, solutionWord);

  return (
    <div className="keyboard">
      {KEY_ROWS.map((row, r) => (
        <div className="keyboard-row" key={r}>
          {row.map((key) => {
            const isWide = key === "ENTER" || key === "BACKSPACE";
            const status = keyStatuses[key] || "";

            return (
              <button
                key={key}
                className={`key ${isWide ? "wide" : ""} ${status}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onKey(key)}
              >
                {key === "BACKSPACE" ? "⌫" : key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function App() {
  // The word students need to guess
  const [solutionWord, setSolutionWord] = useState(pickWord);
  // Current word being typed
  const [currentGuess, setCurrentGuess] = useState("");
  // Previously submitted guesses
  const [pastGuesses, setPastGuesses] = useState([]);
  // Game status: IN_PROGRESS, WON, or LOST
  const [gameStatus, setGameStatus] = useState("IN_PROGRESS");
  // Short message for invalid actions
  const [message, setMessage] = useState("");

  function showMessage(text) {
    setMessage(text);
    setTimeout(() => setMessage(""), 1500);
  }

  function handleSubmit() {
    if (gameStatus !== "IN_PROGRESS") return;

    if (currentGuess.length !== 5) {
      showMessage("Please enter a five-letter word!");
      return;
    }

    const updatedGuesses = [...pastGuesses, currentGuess];

    setPastGuesses(updatedGuesses);
    setCurrentGuess("");

    // Check whether the player won
    if (currentGuess === solutionWord) {
      setGameStatus("WON");
    }
    // Check whether the player used all six attempts
    else if (updatedGuesses.length === 6) {
      setGameStatus("LOST");
    }
  }

  const handleKey = useCallback(
    (key) => {
      if (gameStatus !== "IN_PROGRESS") return;

      if (key === "ENTER") {
        handleSubmit();
      } else if (key === "BACKSPACE") {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (/^[A-Z]$/.test(key)) {
        // Only letters A-Z, max length 5
        setCurrentGuess((prev) => (prev.length >= 5 ? prev : prev + key));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameStatus, currentGuess, pastGuesses, solutionWord]
  );

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      handleKey(event.key.toUpperCase());
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKey]);

  function resetGame() {
    setSolutionWord(pickWord());
    setCurrentGuess("");
    setPastGuesses([]);
    setGameStatus("IN_PROGRESS");
    setMessage("");
  }

  return (
    <div className="app">
      <h1 className="title">Wordle Game</h1>

      <div className="message-slot">
        {message && <div className="toast">{message}</div>}
      </div>

      {gameStatus === "WON" && (
        <div className="banner win">🎉 You won in {pastGuesses.length} / 6 guesses!</div>
      )}

      <GameBoard
        pastGuesses={pastGuesses}
        currentGuess={currentGuess}
        solutionWord={solutionWord}
      />

      <Keyboard
        onKey={handleKey}
        pastGuesses={pastGuesses}
        solutionWord={solutionWord}
      />

      {gameStatus === "WON" && (
        <button className="play-again" onClick={resetGame}>
          Play Again
        </button>
      )}

      {gameStatus === "LOST" && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Game Over</h2>
            <p>The correct word was:</p>
            <div className="solution">{solutionWord}</div>
            <button className="play-again" onClick={resetGame}>
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;