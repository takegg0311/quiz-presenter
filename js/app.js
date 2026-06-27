(function () {
  const STAGES = ['question', 'results', 'correct', 'explanation'];

  let currentIndex = 0;
  let stage = 'question';
  let advanceMode = false;

  const questionTextEl = document.getElementById('question-text');
  const choicesAreaEl = document.getElementById('choices-area');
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
  const toggleAdvanceModeButton = document.getElementById('toggle-advance-mode-button');

  function stageIndexOf(value) {
    return STAGES.indexOf(value);
  }

  function renderQuestion() {
    const quiz = QUIZ_DATA[currentIndex];
    const results = RESULTS_DATA[currentIndex];
    const currentStageIndex = stageIndexOf(stage);
    const showCorrect = currentStageIndex >= stageIndexOf('correct');
    const showResults = currentStageIndex >= stageIndexOf('results');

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
      const count = results ? results[choiceNumber] || 0 : 0;
      choiceEl.innerHTML = `<span class="choice-number">${choiceNumber}.</span><span class="choice-text">${choiceText}</span><span class="choice-count">${count}</span>`;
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
    explanationModalEl.classList.toggle('is-visible', stage === 'explanation');
  }

  function updateAdvanceModeButton() {
    toggleAdvanceModeButton.classList.toggle('is-active', advanceMode);
  }

  function render() {
    renderQuestion();
    renderExplanation();
    updateModalVisibility();
    updateAdvanceModeButton();
  }

  function setStage(nextStage) {
    stage = nextStage;
    render();
  }

  function goToQuestion(index, initialStage) {
    if (index < 0 || index >= QUIZ_DATA.length) return false;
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
    } else {
      goToQuestion(currentIndex + 1, 'question');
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
    if (advanceMode) {
      goToNextStep();
    } else {
      goToQuestion(currentIndex + 1, 'question');
    }
  }

  function goToPrev() {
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

  function closeToQuestion() {
    setStage('question');
  }

  prevButton.addEventListener('click', goToPrev);
  nextButton.addEventListener('click', goToNext);
  stageQuestionButton.addEventListener('click', () => setStage('question'));
  stageResultsButton.addEventListener('click', () => setStage('results'));
  stageCorrectButton.addEventListener('click', () => setStage('correct'));
  stageExplanationButton.addEventListener('click', () => setStage('explanation'));
  closeExplanationButton.addEventListener('click', closeToQuestion);
  toggleAdvanceModeButton.addEventListener('click', toggleAdvanceMode);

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
      case 'a':
      case 'A':
        event.preventDefault();
        toggleAdvanceMode();
        break;
      case 'Escape':
        event.preventDefault();
        closeToQuestion();
        break;
      default:
        break;
    }
  });

  render();
})();
