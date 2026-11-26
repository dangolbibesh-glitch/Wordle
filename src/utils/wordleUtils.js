// Returns an array of 5 statuses: "correct" | "present" | "absent"
export function getLetterStatuses(guess, solution) {
  const result = Array(5).fill("absent");
  const remaining = solution.split("");

  // First pass: identify correct letters
  for (let i = 0; i < 5; i++) {
    if (guess[i] === solution[i]) {
      result[i] = "correct";
      remaining[i] = null;
    }
  }

  // Second pass: identify letters in the wrong position
  for (let i = 0; i < 5; i++) {
    if (result[i] === "correct") continue;

    const index = remaining.indexOf(guess[i]);
    if (index !== -1) {
      result[i] = "present";
      remaining[index] = null;
    }
  }

  return result;
}

// Builds { A: "correct", B: "absent", ... } for the on-screen keyboard.
// Priority: correct > present > absent
export function getKeyboardStatuses(pastGuesses, solution) {
  const priority = { absent: 1, present: 2, correct: 3 };
  const keyStatuses = {};

  pastGuesses.forEach((guess) => {
    const statuses = getLetterStatuses(guess, solution);
    guess.split("").forEach((letter, i) => {
      const current = keyStatuses[letter];
      if (!current || priority[statuses[i]] > priority[current]) {
        keyStatuses[letter] = statuses[i];
      }
    });
  });

  return keyStatuses;
}