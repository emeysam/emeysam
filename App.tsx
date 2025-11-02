import React, { useState, useCallback } from 'react';
import { QUESTIONS } from './constants/questions';
import { CONTRADICTION_RULES, MAX_PENALTY } from './constants/rules';
import { SCHOOLS_OF_THOUGHT_BY_BRANCH } from './constants/philosophers';
import { Answers, Result, SchoolMatch } from './types';
import QuestionCard from './components/QuestionCard';
import ProgressBar from './components/ProgressBar';
import Results from './components/Results';

const App: React.FC = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<Result | null>(null);

  const calculateSchoolAlignment = (userAnswers: Answers): SchoolMatch[] => {
    const results: SchoolMatch[] = [];

    for (const branch of SCHOOLS_OF_THOUGHT_BY_BRANCH) {
        let bestSchoolForBranch: SchoolMatch | null = null;
        let highestScore = -1;

        for (const school of branch.schools) {
            let currentScore = 0;
            const definedAlignments = Object.keys(school.alignment);
            let relevantQuestionsAnswered = 0;

            // First, determine how many relevant questions the user answered for this school
            for (const questionId of definedAlignments) {
                 if (userAnswers[questionId] && !['Y', 'Z'].includes(userAnswers[questionId])) {
                    relevantQuestionsAnswered++;
                 }
            }
            
            // Only proceed if user has answered at least one relevant question
            if (relevantQuestionsAnswered > 0) {
                 for (const questionId of definedAlignments) {
                    const schoolAnswer = school.alignment[questionId];
                    const userAnswer = userAnswers[questionId];

                    if (userAnswer && !['Y', 'Z'].includes(userAnswer)) {
                        if (Array.isArray(schoolAnswer)) {
                            if (schoolAnswer.includes(userAnswer)) {
                                currentScore++;
                            }
                        } else {
                            if (schoolAnswer === userAnswer) {
                                currentScore++;
                            }
                        }
                    }
                }

                if (currentScore > highestScore) {
                    highestScore = currentScore;
                    bestSchoolForBranch = {
                        branchName: branch.branchName,
                        schoolName: school.name,
                        schoolDescription: school.description,
                        score: currentScore,
                        maxScore: relevantQuestionsAnswered, // Max score is based on answered questions
                    };
                }
            }
        }
        
        if (bestSchoolForBranch) {
            results.push(bestSchoolForBranch);
        }
    }
    return results;
  };

  const calculateAndSetResults = useCallback((finalAnswers: Answers) => {
    let totalPenalty = 0;
    const foundContradictions = [];
    
    const validAnswers = Object.entries(finalAnswers)
        .filter(([, value]) => !['Y', 'Z'].includes(value))
        .reduce((obj, [key, value]) => ({...obj, [key]: value}), {});

    for (const rule of CONTRADICTION_RULES) {
      if (rule.condition(validAnswers)) {
        totalPenalty += rule.score;
        foundContradictions.push({
          id: rule.id,
          score: rule.score,
          explanation: rule.explanation,
        });
      }
    }
    
    const totalQuestions = QUESTIONS.length;
    const undecidedAnswersCount = totalQuestions - Object.keys(validAnswers).length;
    const answeredQuestionsCount = totalQuestions - undecidedAnswersCount;

    const noPositionPercentage = (undecidedAnswersCount / totalQuestions) * 100;
    
    // This percentage is the coherence *within the answered questions*
    const coherenceOfAnsweredPart = Math.max(0, (1 - totalPenalty / MAX_PENALTY) * 100);
    
    // This is the percentage of total questions that were answered
    const answeredPercentageOfTotal = (answeredQuestionsCount / totalQuestions) * 100;
    
    const coherentPercentage = answeredPercentageOfTotal * (coherenceOfAnsweredPart / 100);
    const contradictoryPercentage = answeredPercentageOfTotal * (1 - (coherenceOfAnsweredPart / 100));

    const schoolMatches = calculateSchoolAlignment(validAnswers);

    setResult({
      totalPenalty,
      coherentPercentage,
      contradictoryPercentage,
      noPositionPercentage,
      foundContradictions,
      schoolMatches,
    });
  }, []);

  const handleAnswer = useCallback((questionId: string, optionId: string) => {
    const newAnswers = { ...answers, [questionId]: optionId };
    setAnswers(newAnswers);

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      calculateAndSetResults(newAnswers);
    }
  }, [answers, currentQuestionIndex, calculateAndSetResults]);

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
  };

  const handleReviewAnswers = () => {
    setResult(null);
    setCurrentQuestionIndex(QUESTIONS.length - 1);
  };

  return (
    <main className="min-h-screen text-white flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-100">
            محاسبه تناقض در فلسفه شخصی
          </h1>
          <p className="text-gray-400 mt-2 text-lg">انسجام جهان‌بینی خود را کشف کنید.</p>
        </header>

        {!result ? (
          <>
            <ProgressBar current={currentQuestionIndex} total={QUESTIONS.length} />
            <QuestionCard
              question={QUESTIONS[currentQuestionIndex]}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={QUESTIONS.length}
              onAnswer={handleAnswer}
              onBack={handleBack}
            />
          </>
        ) : (
          <Results result={result} answers={answers} onRestart={handleRestart} onReview={handleReviewAnswers} />
        )}
      </div>
       <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
          }
        `}</style>
    </main>
  );
};

export default App;
