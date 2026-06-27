(function () {
  let currentIndex = 0;
  let mode = 'question'; // 'question' | 'explanation'

  const questionTextEl = document.getElementById('question-text');
  const choicesAreaEl = document.getElementById('choices-area');
  const explanationModalEl = document.getElementById('explanation-modal');
  const explanationAnswerEl = document.getElementById('explanation-answer');
  const explanationTextEl = document.getElementById('explanation-text');
  const prevButton = document.getElementById('prev-button');
  const nextButton = document.getElementById('next-button');
  const toggleExplanationButton = document.getElementById('toggle-explanation-button');
  const closeExplanationButton = document.getElementById('close-explanation-button');

  function renderQuestion() {
    const quiz = QUIZ_DATA[currentIndex];

    questionTextEl.textContent = quiz.question;

    choicesAreaEl.innerHTML = '';
    choicesAreaEl.classList.toggle('choices-3', quiz.choices.length === 3);
    choicesAreaEl.classList.toggle('choices-4', quiz.choices.length === 4);

    quiz.choices.forEach((choiceText, index) => {
      const choiceNumber = index + 1;
      const choiceEl = document.createElement('div');
      choiceEl.className = 'choice-item';
      if (mode === 'explanation' && choiceNumber === quiz.answer) {
        choiceEl.classList.add('is-correct');
      }
      choiceEl.innerHTML = `<span class="choice-number">${choiceNumber}.</span><span class="choice-text">${choiceText}</span>`;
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
    explanationModalEl.classList.toggle('is-visible', mode === 'explanation');
  }

  function render() {
    renderQuestion();
    renderExplanation();
    updateModalVisibility();
  }

  function goToQuestion(index) {
    if (index < 0 || index >= QUIZ_DATA.length) return;
    currentIndex = index;
    mode = 'question';
    render();
  }

  function goToNext() {
    goToQuestion(currentIndex + 1);
  }

  function goToPrev() {
    goToQuestion(currentIndex - 1);
  }

  function toggleExplanation() {
    mode = mode === 'question' ? 'explanation' : 'question';
    render();
  }

  function closeExplanation() {
    if (mode !== 'explanation') return;
    mode = 'question';
    render();
  }

  prevButton.addEventListener('click', goToPrev);
  nextButton.addEventListener('click', goToNext);
  toggleExplanationButton.addEventListener('click', toggleExplanation);
  closeExplanationButton.addEventListener('click', closeExplanation);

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
        toggleExplanation();
        break;
      case 'Escape':
        event.preventDefault();
        closeExplanation();
        break;
      default:
        break;
    }
  });

  render();
})();
