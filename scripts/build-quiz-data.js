const fs = require('fs');
const path = require('path');

const CSV_PATH = path.join(__dirname, '../data/quiz.csv');
const OUTPUT_PATH = path.join(__dirname, '../data/quizData.js');
const RESULTS_CSV_PATH = path.join(__dirname, '../data/results.csv');
const RESULTS_OUTPUT_PATH = path.join(__dirname, '../data/resultsData.js');
const RESPONSES_OUTPUT_PATH = path.join(__dirname, '../data/responsesData.js');

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function buildQuizData() {
  const csvText = fs.readFileSync(CSV_PATH, 'utf-8');
  const rows = parseCsv(csvText);
  const [header, ...dataRows] = rows;

  const quizData = dataRows.map((row) => {
    const record = {};
    header.forEach((key, index) => {
      record[key.trim()] = (row[index] || '').trim();
    });

    const choices = [record.choice1, record.choice2, record.choice3, record.choice4].filter(
      (choice) => choice !== ''
    );

    return {
      question: record.question,
      choices,
      answer: Number(record.answer),
      explanation: record.explanation,
    };
  });

  const output = `// このファイルは scripts/build-quiz-data.js によって自動生成されます。\n// 直接編集せず、data/quiz.csv を編集してから再生成してください。\nconst QUIZ_DATA = ${JSON.stringify(quizData, null, 2)};\n`;

  fs.writeFileSync(OUTPUT_PATH, output, 'utf-8');
  console.log(`${quizData.length} 件の問題を ${OUTPUT_PATH} に書き出しました。`);
}

function buildResultsData() {
  let resultsData = [];
  let responsesData = [];

  if (fs.existsSync(RESULTS_CSV_PATH)) {
    const csvText = fs.readFileSync(RESULTS_CSV_PATH, 'utf-8');
    const rows = parseCsv(csvText);

    // 1行が1回答者（1列目は回答者名、2列目以降が問題1,2,3...への回答）。
    // 集計は問題ごとに必要なため、行（回答者）×列（問題）を転置して集計する。
    const questionCount = rows.reduce((max, row) => Math.max(max, row.length - 1), 0);

    resultsData = Array.from({ length: questionCount }, (_, questionIndex) => {
      const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
      rows.forEach((row) => {
        const choiceNumber = Number((row[questionIndex + 1] || '').trim());
        if (choiceNumber >= 1 && choiceNumber <= 4) {
          counts[choiceNumber] += 1;
        }
      });
      return counts;
    });

    responsesData = rows.map((row) => ({
      name: row[0].trim(),
      answers: row.slice(1).map((cell) => Number(cell.trim()) || 0),
    }));
  }

  const resultsOutput = `// このファイルは scripts/build-quiz-data.js によって自動生成されます。\n// 直接編集せず、data/results.csv を編集してから再生成してください。\nconst RESULTS_DATA = ${JSON.stringify(resultsData, null, 2)};\n`;

  fs.writeFileSync(RESULTS_OUTPUT_PATH, resultsOutput, 'utf-8');
  console.log(`${resultsData.length} 件の集計データを ${RESULTS_OUTPUT_PATH} に書き出しました。`);

  const responsesOutput = `// このファイルは scripts/build-quiz-data.js によって自動生成されます。\n// 直接編集せず、data/results.csv を編集してから再生成してください。\nconst RESPONSES_DATA = ${JSON.stringify(responsesData, null, 2)};\n`;

  fs.writeFileSync(RESPONSES_OUTPUT_PATH, responsesOutput, 'utf-8');
  console.log(`${responsesData.length} 名分の回答データを ${RESPONSES_OUTPUT_PATH} に書き出しました。`);
}

buildQuizData();
buildResultsData();
