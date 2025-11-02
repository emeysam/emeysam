import React from 'react';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (questionId: string, optionId: string) => void;
  onBack: () => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, questionNumber, totalQuestions, onAnswer, onBack }) => {
  return (
    <div className="bg-gray-800 p-6 sm:p-8 rounded-lg shadow-2xl w-full animate-fade-in">
      <div className="text-right mb-6">
        <p className="text-blue-400 font-semibold text-sm uppercase">{question.section}</p>
        <p className="text-gray-400 text-sm mt-1">سوال {questionNumber} از {totalQuestions}</p>
      </div>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-100 mb-8 text-right">{question.text}</h2>
      <div className="flex flex-col space-y-4">
        {question.options.map((option) => (
          <div key={option.id} className="relative group">
            <button
              onClick={() => onAnswer(question.id, option.id)}
              className="w-full text-right p-4 bg-gray-700 rounded-lg text-gray-200 hover:bg-blue-600 hover:text-white transition-all duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              <span className="font-bold ml-3">{option.id}.</span>
              <span>{option.text}</span>
            </button>
            <div className="absolute bottom-full right-0 mb-2 w-72 p-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10 border border-gray-600">
              {option.description}
            </div>
          </div>
        ))}
      </div>
       <div className="mt-8 text-left">
          {questionNumber > 1 && (
            <button
              onClick={onBack}
              className="px-6 py-2 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700 transition-colors duration-200"
            >
              بازگشت
            </button>
          )}
        </div>
    </div>
  );
};

export default QuestionCard;