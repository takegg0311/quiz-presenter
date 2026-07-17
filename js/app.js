(function () {
  const STAGES = ['question', 'results', 'correct', 'explanation'];

  let currentIndex = 0;
  let stage = 'question';
  let advanceMode = false;
  let view = 'quiz'; // 'quiz' | 'final'

  const questionAreaEl = document.getElementById('question-area');
  const choicesAreaEl = document.getElementById('choices-area');
  const questionNumberEl = document.getElementById('question-number');
  const questionTextEl = document.getElementById('question-text');
  const finalResultsAreaEl = document.getElementById('final-results-area');
  const finalResultsListEl = document.getElementById('final-results-list');
  const explanationModalEl = document.getElementById('explanation-modal');
  const explanationAnswerEl = document.getElementById('explanation-answer');
  const explanationTextEl = document.getElementById('explanation-text');
  const prevButton = document.getElementById('prev-button');
  const nextButton = document.getElementById('next-button');
  const stageQuestionButton = document.getElementById('stage-question-button');
  const stageResultsButton = document.getElementById('stage-results-button');
  const stageCorrectButton = document.getElementById('stage-correct-button');
  const stageExplanationButton = document.getElementById('stage-explanation-button');
  const closeExplanationButton = document.getElementById('close-explanation-button');
  const questionSelectEl = document.getElementById('question-select');
  const toggleAdvanceModeButton = document.getElementById('toggle-advance-mode-button');
  const toggleFinalResultsButton = document.getElementById('toggle-final-results-button');

  function initQuestionSelect() {
    QUIZ_DATA.forEach((quiz, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = `Q${index + 1}. ${quiz.question.slice(0, 20)}${quiz.question.length > 20 ? '…' : ''}`;
      questionSelectEl.appendChild(option);
    });
  }

  function updateQuestionSelect() {
    questionSelectEl.value = currentIndex;
  }

  function stageIndexOf(value) {
    return STAGES.indexOf(value);
  }

  function getRespondersByChoice(choiceNumber) {
    return RESPONSES_DATA.filter((responder) => responder.answers[currentIndex] === choiceNumber).map(
      (responder) => responder.name
    );
  }

  function renderQuestion() {
    const quiz = QUIZ_DATA[currentIndex];
    const currentStageIndex = stageIndexOf(stage);
    const showCorrect = currentStageIndex >= stageIndexOf('correct');
    const showResults = currentStageIndex >= stageIndexOf('results');

    questionNumberEl.textContent = `Q${currentIndex + 1}.`;
    questionTextEl.textContent = quiz.question;

    choicesAreaEl.innerHTML = '';
    choicesAreaEl.classList.toggle('choices-3', quiz.choices.length === 3);
    choicesAreaEl.classList.toggle('choices-4', quiz.choices.length === 4);
    choicesAreaEl.classList.toggle('is-results-visible', showResults);

    quiz.choices.forEach((choiceText, index) => {
      const choiceNumber = index + 1;
      const choiceEl = document.createElement('div');
      choiceEl.className = 'choice-item';
      if (showCorrect && choiceNumber === quiz.answer) {
        choiceEl.classList.add('is-correct');
      }
      const responderNames = getRespondersByChoice(choiceNumber);
      const nameTags = responderNames
        .map((name) => `<span class="choice-responder">${name}</span>`)
        .join('');
      choiceEl.innerHTML = `<span class="choice-number">${choiceNumber}.</span><span class="choice-text">${choiceText}</span><span class="choice-responders">${nameTags}</span>`;
      choicesAreaEl.appendChild(choiceEl);
    });
  }

  function renderExplanation() {
    const quiz = QUIZ_DATA[currentIndex];
    const correctChoiceText = quiz.choices[quiz.answer - 1];
    explanationAnswerEl.textContent = `正解: ${quiz.answer}. ${correctChoiceText}`;
    explanationTextEl.textContent = quiz.explanation;
  }

  function updateModalVisibility() {
    explanationModalEl.classList.toggle('is-visible', view === 'quiz' && stage === 'explanation');
  }

  function updateAdvanceModeButton() {
    toggleAdvanceModeButton.classList.toggle('is-active', advanceMode);
  }

  function computeScores() {
    const scores = RESPONSES_DATA.map((responder) => {
      const correctCount = QUIZ_DATA.reduce((count, quiz, questionIndex) => {
        return responder.answers[questionIndex] === quiz.answer ? count + 1 : count;
      }, 0);
      return { name: responder.name, correctCount };
    });
    const topScore = scores.reduce((max, entry) => Math.max(max, entry.correctCount), 0);
    return { scores, topScore };
  }

  function renderFinalResults() {
    const { scores, topScore } = computeScores();

    finalResultsListEl.innerHTML = '';
    scores.forEach((entry) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'final-result-item';
      if (entry.correctCount === topScore) {
        itemEl.classList.add('is-top-score');
      }
      itemEl.innerHTML = `<span class="final-result-name">${entry.name}</span><span class="final-result-score">${entry.correctCount}</span>`;
      finalResultsListEl.appendChild(itemEl);
    });
  }

  function updateViewVisibility() {
    const isFinal = view === 'final';
    questionAreaEl.classList.toggle('is-hidden', isFinal);
    choicesAreaEl.classList.toggle('is-hidden', isFinal);
    finalResultsAreaEl.classList.toggle('is-visible', isFinal);
  }

  function render() {
    renderQuestion();
    renderExplanation();
    renderFinalResults();
    updateModalVisibility();
    updateAdvanceModeButton();
    updateViewVisibility();
    updateQuestionSelect();
  }

  function setStage(nextStage) {
    view = 'quiz';
    stage = nextStage;
    render();
  }

  function goToQuestion(index, initialStage) {
    if (index < 0 || index >= QUIZ_DATA.length) return false;
    view = 'quiz';
    currentIndex = index;
    stage = initialStage || 'question';
    render();
    return true;
  }

  function advanceStage() {
    const nextIndex = stageIndexOf(stage) + 1;
    setStage(nextIndex < STAGES.length ? STAGES[nextIndex] : 'question');
  }

  function goToNextStep() {
    const currentStageIndex = stageIndexOf(stage);
    if (currentStageIndex < STAGES.length - 1) {
      setStage(STAGES[currentStageIndex + 1]);
    } else if (!goToQuestion(currentIndex + 1, 'question')) {
      view = 'final';
      render();
    }
  }

  function goToPrevStep() {
    const currentStageIndex = stageIndexOf(stage);
    if (currentStageIndex > 0) {
      setStage(STAGES[currentStageIndex - 1]);
    } else {
      goToQuestion(currentIndex - 1, 'explanation');
    }
  }

  function goToNext() {
    if (view === 'final') return;
    if (advanceMode) {
      goToNextStep();
    } else {
      goToQuestion(currentIndex + 1, 'question');
    }
  }

  function goToPrev() {
    if (view === 'final') {
      view = 'quiz';
      currentIndex = QUIZ_DATA.length - 1;
      stage = 'explanation';
      render();
      return;
    }
    if (advanceMode) {
      goToPrevStep();
    } else {
      goToQuestion(currentIndex - 1, 'question');
    }
  }

  function toggleAdvanceMode() {
    advanceMode = !advanceMode;
    updateAdvanceModeButton();
  }

  function toggleFinalView() {
    view = view === 'final' ? 'quiz' : 'final';
    render();
  }

  function closeToQuestion() {
    view = 'quiz';
    setStage('question');
  }

  questionSelectEl.addEventListener('change', () => {
    goToQuestion(Number(questionSelectEl.value), 'question');
  });

  prevButton.addEventListener('click', goToPrev);
  nextButton.addEventListener('click', goToNext);
  stageQuestionButton.addEventListener('click', () => setStage('question'));
  stageResultsButton.addEventListener('click', () => setStage('results'));
  stageCorrectButton.addEventListener('click', () => setStage('correct'));
  stageExplanationButton.addEventListener('click', () => setStage('explanation'));
  closeExplanationButton.addEventListener('click', closeToQuestion);
  toggleAdvanceModeButton.addEventListener('click', toggleAdvanceMode);
  toggleFinalResultsButton.addEventListener('click', toggleFinalView);

  document.addEventListener('keydown', (event) => {
    switch (event.key) {
      case 'ArrowRight':
      case ' ':
        event.preventDefault();
        goToNext();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        goToPrev();
        break;
      case 'Enter':
      case 'm':
      case 'M':
        event.preventDefault();
        advanceStage();
        break;
      case 'r':
      case 'R':
        event.preventDefault();
        setStage('results');
        break;
      case 'q':
      case 'Q':
        event.preventDefault();
        toggleAdvanceMode();
        break;
      case 'p':
      case 'P':
        event.preventDefault();
        toggleFinalView();
        break;
      case 'Escape':
        event.preventDefault();
        closeToQuestion();
        break;
      default:
        break;
    }
  });

  initQuestionSelect();
  render();
})();
