import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, RotateCcw, Clock, Trophy, CheckCircle, XCircle, Play } from 'lucide-react';

// Mock questions data (fallback when API fails)
const mockQuestions = [
  {
    question: "What is the capital of France?",
    correct_answer: "Paris",
    incorrect_answers: ["London", "Berlin", "Madrid"]
  },
  {
    question: "Which planet is known as the Red Planet?",
    correct_answer: "Mars",
    incorrect_answers: ["Venus", "Jupiter", "Saturn"]
  },
  {
    question: "What is 2 + 2?",
    correct_answer: "4",
    incorrect_answers: ["3", "5", "6"]
  },
  {
    question: "Who painted the Mona Lisa?",
    correct_answer: "Leonardo da Vinci",
    incorrect_answers: ["Pablo Picasso", "Vincent van Gogh", "Michelangelo"]
  },
  {
    question: "What is the largest mammal in the world?",
    correct_answer: "Blue Whale",
    incorrect_answers: ["Elephant", "Giraffe", "Hippopotamus"]
  },
  {
    question: "Which year did World War II end?",
    correct_answer: "1945",
    incorrect_answers: ["1944", "1946", "1943"]
  },
  {
    question: "What is the chemical symbol for gold?",
    correct_answer: "Au",
    incorrect_answers: ["Go", "Gd", "Ag"]
  },
  {
    question: "Which is the smallest country in the world?",
    correct_answer: "Vatican City",
    incorrect_answers: ["Monaco", "San Marino", "Liechtenstein"]
  }
];

const QuizApp = () => {
  // Quiz state management
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [quizState, setQuizState] = useState('loading'); // loading, ready, active, completed
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [highScores, setHighScores] = useState([]);

  // Load high scores from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('quizHighScores');
    if (saved) {
      setHighScores(JSON.parse(saved));
    }
  }, []);

  // Timer effect
  useEffect(() => {
    let timer;
    if (quizState === 'active' && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && quizState === 'active') {
      handleNextQuestion();
    }
    return () => clearTimeout(timer);
  }, [timeLeft, quizState]);

  // Load questions from API or fallback to mock data
  const loadQuestions = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`https://opentdb.com/api.php?amount=8&difficulty=${difficulty}&type=multiple`);
      
      if (!response.ok) throw new Error('API request failed');
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const formattedQuestions = data.results.map(q => ({
          question: decodeHtml(q.question),
          correct_answer: decodeHtml(q.correct_answer),
          incorrect_answers: q.incorrect_answers.map(ans => decodeHtml(ans))
        }));
        setQuestions(formattedQuestions);
      } else {
        throw new Error('No questions received');
      }
    } catch (err) {
      console.warn('API failed, using mock data:', err);
      setQuestions([...mockQuestions]);
    } finally {
      setLoading(false);
      setQuizState('ready');
    }
  };

  // Decode HTML entities
  const decodeHtml = (html) => {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  };

  // Start quiz
  const startQuiz = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setSelectedAnswer('');
    setScore(0);
    setTimeLeft(30);
    setQuizState('active');
  };

  // Handle answer selection
  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
  };

  // Handle next question
  const handleNextQuestion = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correct_answer;
    
    const answerData = {
      question: currentQuestion.question,
      userAnswer: selectedAnswer || 'No answer',
      correctAnswer: currentQuestion.correct_answer,
      isCorrect: isCorrect,
      options: [...currentQuestion.incorrect_answers, currentQuestion.correct_answer].sort()
    };
    
    setUserAnswers(prev => [...prev, answerData]);
    
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    if (currentQuestionIndex === questions.length - 1) {
      completeQuiz();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer('');
      setTimeLeft(30);
    }
  };

  // Handle previous question
  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setSelectedAnswer(userAnswers[currentQuestionIndex - 1]?.userAnswer || '');
      setTimeLeft(30);
    }
  };

  // Complete quiz
  const completeQuiz = () => {
    setQuizState('completed');
    
    // Save high score
    const newScore = {
      score: score + (selectedAnswer === questions[currentQuestionIndex]?.correct_answer ? 1 : 0),
      total: questions.length,
      date: new Date().toLocaleDateString(),
      difficulty: difficulty
    };
    
    const updatedScores = [...highScores, newScore]
      .sort((a, b) => (b.score / b.total) - (a.score / a.total))
      .slice(0, 5);
    
    setHighScores(updatedScores);
    localStorage.setItem('quizHighScores', JSON.stringify(updatedScores));
  };

  // Restart quiz
  const restartQuiz = () => {
    setQuizState('ready');
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setSelectedAnswer('');
    setScore(0);
    setTimeLeft(30);
  };

  // Get shuffled options for current question
  const getShuffledOptions = () => {
    if (!questions[currentQuestionIndex]) return [];
    const current = questions[currentQuestionIndex];
    return [...current.incorrect_answers, current.correct_answer].sort();
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading questions...</p>
        </div>
      </div>
    );
  }

  // Ready state (start screen)
  if (quizState === 'ready') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mb-8">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Quiz Challenge</h1>
            <p className="text-gray-600">Test your knowledge with {questions.length} questions!</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
            <select 
              value={difficulty} 
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="space-y-3 mb-8">
            <button 
              onClick={startQuiz}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Quiz
            </button>
            <button 
              onClick={loadQuestions}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Reload Questions
            </button>
          </div>

          {highScores.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-2">High Scores</h3>
              <div className="space-y-1">
                {highScores.slice(0, 3).map((score, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{score.score}/{score.total}</span>
                    <span className="text-gray-500">{score.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Active quiz state
  if (quizState === 'active') {
    const currentQuestion = questions[currentQuestionIndex];
    const options = getShuffledOptions();

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center space-x-4">
                <span className="text-lg font-semibold text-gray-700">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                <div className="flex items-center text-orange-600">
                  <Clock className="w-5 h-5 mr-1" />
                  <span className="font-mono text-lg">{timeLeft}s</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Score</div>
                <div className="text-2xl font-bold text-blue-600">{score}/{questions.length}</div>
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Question */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 leading-relaxed">
              {currentQuestion?.question}
            </h2>

            {/* Options */}
            <div className="space-y-4 mb-8">
              {options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                    selectedAnswer === option
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full border-2 mr-4 ${
                      selectedAnswer === option 
                        ? 'border-blue-500 bg-blue-500' 
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswer === option && (
                        <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                      )}
                    </div>
                    <span className="text-lg">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
              <button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className={`flex items-center px-6 py-3 rounded-lg font-semibold transition-colors ${
                  currentQuestionIndex === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                <ChevronLeft className="w-5 h-5 mr-2" />
                Previous
              </button>

              <button
                onClick={handleNextQuestion}
                disabled={!selectedAnswer}
                className={`flex items-center px-6 py-3 rounded-lg font-semibold transition-colors ${
                  !selectedAnswer
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'}
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Completed state (results)
  if (quizState === 'completed') {
    const finalScore = userAnswers.filter(answer => answer.isCorrect).length;
    const percentage = Math.round((finalScore / questions.length) * 100);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Results Header */}
          <div className="bg-white rounded-xl shadow-lg p-8 text-center mb-6">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Quiz Complete!</h1>
            <div className="text-6xl font-bold text-blue-600 mb-2">{finalScore}/{questions.length}</div>
            <div className="text-xl text-gray-600 mb-6">{percentage}% Correct</div>
            
            <button
              onClick={restartQuiz}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center mx-auto"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Take Quiz Again
            </button>
          </div>

          {/* Detailed Results */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Review Your Answers</h2>
            <div className="space-y-6">
              {userAnswers.map((answer, index) => (
                <div key={index} className="border-l-4 pl-6 py-4 border-gray-200">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-800 flex-1 mr-4">
                      {answer.question}
                    </h3>
                    <div className="flex-shrink-0">
                      {answer.isCorrect ? (
                        <CheckCircle className="w-6 h-6 text-green-500" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-500" />
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <span className="font-medium text-gray-600 w-20">Your answer:</span>
                      <span className={answer.isCorrect ? 'text-green-600' : 'text-red-600'}>
                        {answer.userAnswer}
                      </span>
                    </div>
                    {!answer.isCorrect && (
                      <div className="flex items-center">
                        <span className="font-medium text-gray-600 w-20">Correct:</span>
                        <span className="text-green-600">{answer.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default loading state
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <button 
        onClick={loadQuestions}
        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors duration-200"
      >
        Load Quiz Questions
      </button>
    </div>
  );
};

export default QuizApp;