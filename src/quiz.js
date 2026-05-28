const QuizEngine = {
  createSession(materialId) {
    const questions = [...(quizBank[materialId] || [])].sort((a, b) => a.level - b.level);
    return {
      materialId,
      questions,
      currentLevel: 1,
      currentIndex: 0,
      correct: 0,
      answered: 0,
      correctStreak: 0,
      wrongStreak: 0,
      xp: 0,
      startedAt: Date.now(),
      completed: false,
      usedQuestionIds: [],
      answers: [],
    };
  },

  nextQuestion(session) {
    if (!session.questions.length) return null;
    const candidates = session.questions
      .map((question, index) => ({ ...question, index }))
      .filter((question) => question.level <= session.currentLevel && !session.usedQuestionIds.includes(question.index));

    const pool = candidates.length
      ? candidates
      : session.questions
          .map((question, index) => ({ ...question, index }))
          .filter((question) => !session.usedQuestionIds.includes(question.index));

    return pool[0] || null;
  },

  submitAnswer(session, question, answer) {
    const normalizedAnswer = normalizeAnswer(answer);
    const expected = Array.isArray(question.answer)
      ? question.answer.map(normalizeAnswer).join("|")
      : normalizeAnswer(question.answer);
    const received = Array.isArray(answer)
      ? answer.map(normalizeAnswer).join("|")
      : normalizedAnswer;
    const correct = expected === received;

    session.answered += 1;
    session.correct += correct ? 1 : 0;
    session.correctStreak = correct ? session.correctStreak + 1 : 0;
    session.wrongStreak = correct ? 0 : session.wrongStreak + 1;
    session.xp += correct ? 12 + question.level * 3 : 3;
    session.usedQuestionIds.push(question.index);
    session.answers.push({
      question: question.question,
      level: question.level,
      type: question.type,
      userAnswer: answer,
      correctAnswer: question.answer,
      correct,
    });

    if (session.correctStreak >= 3 && session.currentLevel < 5) {
      session.currentLevel += 1;
      session.correctStreak = 0;
    }

    if (session.wrongStreak >= 2 && session.currentLevel > 1) {
      session.currentLevel -= 1;
      session.wrongStreak = 0;
    }

    if (session.answered >= Math.min(6, session.questions.length)) {
      session.completed = true;
    }

    return {
      correct,
      explanation: question.explanation,
      answer: question.answer,
      xp: correct ? 12 + question.level * 3 : 3,
      currentLevel: session.currentLevel,
      completed: session.completed,
    };
  },

  score(session) {
    if (!session.answered) return 0;
    return Math.round((session.correct / session.answered) * 100);
  },
};

function normalizeAnswer(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(",", ".");
}
