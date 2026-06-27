const fs = require('fs');
const path = require('path');

const CSV_PATH = path.join(__dirname, '../data/quiz.csv');
const OUTPUT_PATH = path.join(__dirname, '../data/quizData.js');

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

buildQuizData();
