import React from 'react';
import { Result, Answers } from '../types';
import { QUESTIONS } from '../constants/questions';


interface ResultsProps {
  result: Result;
  answers: Answers;
  onRestart: () => void;
  onReview: () => void;
}

const Results: React.FC<ResultsProps> = ({ result, answers, onRestart, onReview }) => {
      
  const handleGeneratePdf = () => {
    const schoolMatchesHtml = result.schoolMatches.map(match => `
        <div class="school-match">
            <h3>${match.branchName}</h3>
            <div class="school-header">
                <h4>نزدیک‌ترین مکتب: ${match.schoolName}</h4>
                <span>%${((match.score / match.maxScore) * 100).toFixed(0)} تطابق</span>
            </div>
            <p>${match.schoolDescription}</p>
        </div>
    `).join('');

    const contradictionsHtml = result.foundContradictions.length > 0 ? result.foundContradictions.map(c => `
        <div class="contradiction">
            <p><strong>[-${c.score} امتیاز]</strong> ${c.explanation}</p>
        </div>
    `).join('') : '<p>هیچ تناقضی شناسایی نشد.</p>';

    const answersHtml = QUESTIONS.map(q => {
        const userAnswerId = answers[q.id];
        const userAnswer = q.options.find(opt => opt.id === userAnswerId);
        let answerText = userAnswer ? userAnswer.text : '<em>پاسخ داده نشده</em>';
        if (userAnswerId === 'Y' || userAnswerId === 'Z') {
             answerText = `<em>${userAnswer?.text || 'پاسخ داده نشده'}</em>`
        }
        return `
            <div class="answer-item">
                <p><strong>${q.id}. ${q.text}</strong></p>
                <p>پاسخ شما: ${answerText}</p>
            </div>
        `;
    }).join('');

    const content = `
        <!DOCTYPE html>
        <html lang="fa" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تحلیل نهایی فلسفه شخصی</title>
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap" rel="stylesheet">
            <style>
                body {
                    font-family: 'Vazirmatn', sans-serif;
                    direction: rtl;
                    text-align: right;
                    line-height: 1.6;
                    color: #333;
                    width: 210mm;
                    margin: 0 auto;
                    padding: 20px;
                }
                h1, h2, h3, h4 {
                    font-weight: 700;
                    color: #111;
                }
                h1 { font-size: 28px; text-align: center; margin-bottom: 20px; border-bottom: 2px solid #eee; padding-bottom: 10px; }
                h2 { font-size: 22px; margin-top: 30px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
                .summary { text-align: center; margin-bottom: 30px; }
                .school-match, .contradiction, .answer-item {
                    background-color: #f9f9f9;
                    border: 1px solid #eee;
                    border-radius: 5px;
                    padding: 15px;
                    margin-bottom: 10px;
                }
                .school-header { display: flex; justify-content: space-between; align-items: center; }
                .page-break { page-break-before: always; }
                .summary .scores-container { display: flex; justify-content: space-around; text-align: center; margin: 20px 0; }
                .summary .score-item { }
                .summary .score-value { font-size: 48px; font-weight: bold; display: block; }
                .summary .score-label { font-size: 16px; color: #555; }
                .summary .score-item:nth-child(1) .score-value { color: #2E7D32; }
                .summary .score-item:nth-child(2) .score-value { color: #C62828; }
                .summary .score-item:nth-child(3) .score-value { color: #616161; }
                @media print {
                    body { width: auto; padding: 0; }
                }
            </style>
        </head>
        <body>
            <h1>تحلیل نهایی فلسفه شخصی</h1>

            <div class="summary">
                <h2>خلاصه نتایج</h2>
                 <div class="scores-container">
                    <div class="score-item">
                        <span class="score-value">${result.coherentPercentage.toFixed(0)}%</span>
                        <span class="score-label">منسجم</span>
                    </div>
                    <div class="score-item">
                        <span class="score-value">${result.contradictoryPercentage.toFixed(0)}%</span>
                        <span class="score-label">متناقض</span>
                    </div>
                    <div class="score-item">
                        <span class="score-value">${result.noPositionPercentage.toFixed(0)}%</span>
                        <span class="score-label">بدون موضع</span>
                    </div>
                </div>
                <p>
                    مجموعاً <strong>${result.totalPenalty}</strong> امتیاز منفی از <strong>${result.foundContradictions.length}</strong> تناقض در پاسخ‌هایتان دریافت کردید.
                </p>
            </div>

            <h2>تحلیل مکاتب فکری</h2>
            ${schoolMatchesHtml}

            <h2 class="page-break">تناقضات شناسایی‌شده</h2>
            ${contradictionsHtml}

            <h2 class="page-break">پاسخ‌های شما</h2>
            ${answersHtml}

        </body>
        </html>
    `;
    
    const pdfWindow = window.open("", "_blank");
    if (pdfWindow) {
        pdfWindow.document.open();
        pdfWindow.document.write(content);
        pdfWindow.document.close();
        pdfWindow.focus();
        setTimeout(() => { // Timeout ensures content is loaded before print
             pdfWindow.print();
        }, 500);
    }
  };


  return (
    <div className="bg-gray-800 p-6 sm:p-8 rounded-lg shadow-2xl w-full max-w-4xl mx-auto animate-fade-in">
      <div className="text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-100 mb-6">تحلیل نهایی</h2>
        
        <div className="w-full bg-gray-900 rounded-full h-8 mb-4 flex overflow-hidden border-2 border-gray-700">
          <div 
            className="bg-green-500 h-full transition-width duration-500" 
            style={{ width: `${result.coherentPercentage}%` }} 
            title={`منسجم: ${result.coherentPercentage.toFixed(0)}%`}>
          </div>
          <div 
            className="bg-red-500 h-full transition-width duration-500" 
            style={{ width: `${result.contradictoryPercentage}%` }} 
            title={`متناقض: ${result.contradictoryPercentage.toFixed(0)}%`}>
          </div>
          <div 
            className="bg-gray-500 h-full transition-width duration-500" 
            style={{ width: `${result.noPositionPercentage}%` }} 
            title={`بدون موضع: ${result.noPositionPercentage.toFixed(0)}%`}>
          </div>
        </div>

        <div className="flex justify-around text-xs sm:text-sm text-gray-300 mb-8 px-2">
            <div className="text-center">
                <div className="flex items-center justify-center">
                    <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-1 ml-1"></span>
                    <span>منسجم</span>
                </div>
                <span className="font-bold text-lg">{result.coherentPercentage.toFixed(0)}%</span>
            </div>
             <div className="text-center">
                <div className="flex items-center justify-center">
                    <span className="inline-block w-3 h-3 bg-red-500 rounded-full mr-1 ml-1"></span>
                    <span>متناقض</span>
                </div>
                <span className="font-bold text-lg">{result.contradictoryPercentage.toFixed(0)}%</span>
            </div>
             <div className="text-center">
                <div className="flex items-center justify-center">
                    <span className="inline-block w-3 h-3 bg-gray-500 rounded-full mr-1 ml-1"></span>
                    <span>بدون موضع</span>
                </div>
                <span className="font-bold text-lg">{result.noPositionPercentage.toFixed(0)}%</span>
            </div>
        </div>

        <p className="text-gray-400 mb-8">
          شما مجموعاً <span className="font-bold text-white">{result.totalPenalty}</span> امتیاز منفی از <span className="font-bold text-white">{result.foundContradictions.length}</span> تناقض شناسایی‌شده در پاسخ‌هایتان دریافت کردید.
        </p>
      </div>

      {/* School of Thought Alignment Section */}
      <div className="text-right my-12">
        <h3 className="text-2xl font-bold text-gray-200 mb-2 border-b-2 border-gray-600 pb-2">تحلیل گرایش به مکاتب فکری</h3>
        <p className="text-sm text-gray-400 mb-6 text-justify">
          بر اساس پاسخ‌های شما، جهان‌بینی‌تان در هر حوزه از فلسفه، بیشترین قرابت را با مکتب فکری زیر دارد. این تحلیل یک راهنماست و به معنای تطابق کامل نیست.
        </p>
        <div className="space-y-6">
          {result.schoolMatches.map((match) => (
             <div key={match.branchName} className="bg-gray-700/50 p-4 rounded-lg">
                <h4 className="text-xl font-bold text-blue-400 mb-3">{match.branchName}</h4>
                <div className="flex justify-between items-center mb-2">
                    <p className="text-lg font-semibold text-gray-200">
                        نزدیک‌ترین مکتب: <span className="font-bold">{match.schoolName}</span>
                    </p>
                    <span className="text-lg font-semibold text-gray-200">
                        %{((match.score / match.maxScore) * 100).toFixed(0)} تطابق
                    </span>
                </div>
                <div className="w-full bg-gray-600 rounded-full h-2.5 mb-3">
                    <div
                        className="bg-blue-500 h-2.5 rounded-full"
                        style={{ width: `${(match.score / match.maxScore) * 100}%` }}
                    ></div>
                </div>
                <p className="text-gray-300 text-sm">{match.schoolDescription}</p>
             </div>
          ))}
        </div>
      </div>


      {result.foundContradictions.length > 0 && (
        <div className="text-right mt-10">
          <h3 className="text-2xl font-bold text-gray-200 mb-2 border-b-2 border-gray-600 pb-2">تناقضات شناسایی‌شده:</h3>
          <p className="text-sm text-gray-400 mb-4 text-justify">
            تناقضات زیر بر اساس تضادهای منطقی یا تنش‌های قوی بین پیامدهای دیدگاه‌هایی که انتخاب کرده‌اید، شناسایی شده‌اند.
          </p>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {result.foundContradictions.map((contradiction) => (
              <div key={contradiction.id} className="bg-gray-700 p-4 rounded-lg">
                <p className="text-gray-200">
                  <span className="font-bold text-red-400 ml-2">[-{contradiction.score} امتیاز]</span>
                  {contradiction.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
      
       {result.foundContradictions.length === 0 && (
        <div className="text-center mt-10 p-6 bg-gray-700 rounded-lg">
          <h3 className="text-2xl font-bold text-green-400">کاملاً منسجم!</h3>
          <p className="text-gray-300 mt-2">دیدگاه‌های فلسفی شما بر اساس قوانین ما از نظر داخلی منسجم است. آفرین!</p>
        </div>
      )}

      <div className="mt-10 flex flex-col sm:flex-row sm:justify-center sm:space-x-4 sm:space-x-reverse space-y-4 sm:space-y-0">
          <button
            onClick={handleGeneratePdf}
            className="w-full sm:w-auto px-8 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-all duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-50"
          >
            خروجی PDF
          </button>
          <button
            onClick={onReview}
            className="w-full sm:w-auto px-8 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700 transition-all duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
          >
            اصلاح پاسخ‌ها
          </button>
          <button
            onClick={onRestart}
            className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
            آزمون مجدد
          </button>
      </div>
    </div>
  );
};

export default Results;
