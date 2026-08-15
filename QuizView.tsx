import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, RotateCcw, Eye, EyeOff, Volume2, VolumeX, HelpCircle, Trophy, Sparkles } from 'lucide-react';
import { QuizSet, QuizQuestion } from './types';
import { playSpeech, stopSpeech } from './AudioHelper';

interface QuizViewProps {
  quizSets: QuizSet[];
}

export const QuizView: React.FC<QuizViewProps> = ({ quizSets }) => {
  const [activeSetId, setActiveSetId] = useState<string>(quizSets[0].id);
  // Store revealed translations for questions and options
  const [revealedQuestions, setRevealedQuestions] = useState<Set<string>>(new Set());
  const [revealedOptions, setRevealedOptions] = useState<Set<string>>(new Set());
  // User answers per quiz set: { [setId]: { [questionId]: 'a' | 'b' | 'c' } }
  const [userAnswers, setUserAnswers] = useState<Record<string, Record<number, 'a' | 'b' | 'c'>>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);

  const activeSet = quizSets.find((q) => q.id === activeSetId) || quizSets[0];
  const currentAnswers = userAnswers[activeSet.id] || {};

  const toggleQuestionTranslation = (qId: number) => {
    const key = `${activeSet.id}-q-${qId}`;
    setRevealedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleOptionTranslation = (qId: number, optId: string) => {
    const key = `${activeSet.id}-opt-${optId}`;
    setRevealedOptions((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAllTranslations = (show: boolean) => {
    if (!show) {
      setRevealedQuestions(new Set());
      setRevealedOptions(new Set());
      return;
    }

    const qKeys = new Set(revealedQuestions);
    const optKeys = new Set(revealedOptions);

    activeSet.questions.forEach((q) => {
      qKeys.add(`${activeSet.id}-q-${q.id}`);
      q.options.forEach((opt) => {
        optKeys.add(`${activeSet.id}-opt-${opt.id}`);
      });
    });

    setRevealedQuestions(qKeys);
    setRevealedOptions(optKeys);
  };

  const handleSelectAnswer = (qId: number, optionKey: 'a' | 'b' | 'c') => {
    setUserAnswers((prev) => ({
      ...prev,
      [activeSet.id]: {
        ...(prev[activeSet.id] || {}),
        [qId]: optionKey,
      },
    }));
  };

  const resetCurrentQuiz = () => {
    setUserAnswers((prev) => {
      const updated = { ...prev };
      delete updated[activeSet.id];
      return updated;
    });
  };

  const handleAudio = async (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    if (playingId === id) {
      stopSpeech();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    await playSpeech(text, 'es-ES');
    setPlayingId(null);
  };

  // Calculate score
  const answeredCount = Object.keys(currentAnswers).length;
  const correctCount = activeSet.questions.filter(
    (q) => currentAnswers[q.id] === q.correctKey
  ).length;

  const isAllRevealed = activeSet.questions.every((q) =>
    revealedQuestions.has(`${activeSet.id}-q-${q.id}`)
  );

  return (
    <div className="space-y-6" id="quiz-container">
      {/* Quiz Switcher Tabs */}
      <div className="bg-white rounded-2xl p-4 md:p-6 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {quizSets.map((set, idx) => (
            <button
              key={set.id}
              id={`quiz-tab-${set.id}`}
              onClick={() => setActiveSetId(set.id)}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${
                activeSetId === set.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>{idx === 0 ? '⚽' : '📚'}</span>
              <span>{set.storyTitle}</span>
            </button>
          ))}
        </div>

        {/* Global Translation Toggle & Reset */}
        <div className="flex items-center gap-2 flex-wrap">
          {isAllRevealed ? (
            <button
              id="quiz-hide-all-trans-btn"
              onClick={() => toggleAllTranslations(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Փակել թարգմանությունները</span>
            </button>
          ) : (
            <button
              id="quiz-show-all-trans-btn"
              onClick={() => toggleAllTranslations(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 text-xs font-semibold transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-indigo-600" />
              <span>Բացել բոլոր թարգմանությունները</span>
            </button>
          )}

          {answeredCount > 0 && (
            <button
              id="quiz-reset-btn"
              onClick={resetCurrentQuiz}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-medium border border-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Վերասկսել</span>
            </button>
          )}
        </div>
      </div>

      {/* Score / Progress Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 md:p-5 border border-slate-800 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm md:text-base">
              Վիկտորինա — 10 հարց (Սեղմեք հարցի կամ տարբերակի վրա՝ թարգմանությունը տեսնելու համար)
            </h3>
            <p className="text-xs text-slate-400">
              Clic en la pregunta o en las opciones para revelar la traducción al armenio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-800/90 px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold">
          <span>Պատասխանված՝ {answeredCount} / 10</span>
          {answeredCount > 0 && (
            <span className="text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800/60">
              Ճիշտ՝ {correctCount} / {answeredCount}
            </span>
          )}
        </div>
      </div>

      {/* Quiz Questions List */}
      <div className="space-y-5">
        {activeSet.questions.map((q) => {
          const isQuestionRevealed = revealedQuestions.has(`${activeSet.id}-q-${q.id}`);
          const userAnswer = currentAnswers[q.id];
          const isAnswered = userAnswer !== undefined;
          const isCorrect = isAnswered && userAnswer === q.correctKey;
          const isAudioPlaying = playingId === `q-${q.id}`;

          return (
            <div
              key={q.id}
              id={`quiz-question-card-${q.id}`}
              className="bg-white rounded-2xl p-5 md:p-7 border border-slate-200 shadow-sm space-y-4 transition-all"
            >
              {/* Question Header */}
              <div
                onClick={() => toggleQuestionTranslation(q.id)}
                className={`p-4 rounded-xl cursor-pointer transition-all border ${
                  isQuestionRevealed
                    ? 'bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-200'
                    : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                        Հարց {q.id} / Pregunta {q.id}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        (Սեղմեք հայերեն թարգմանության համար)
                      </span>
                    </div>

                    <h4 className="text-lg md:text-xl font-bold text-slate-900">
                      {q.questionEs}
                    </h4>

                    {/* Question Armenian Translation */}
                    <AnimatePresence>
                      {isQuestionRevealed && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="pt-2 border-t border-indigo-200/80"
                        >
                          <p className="text-base md:text-lg font-semibold text-indigo-950">
                            {q.questionAm}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Question Audio & Indicator */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      id={`quiz-audio-q-${q.id}`}
                      onClick={(e) => handleAudio(e, q.questionEs, `q-${q.id}`)}
                      title="Լսել իսպաներեն հարցը"
                      className={`p-2 rounded-lg text-slate-500 hover:text-slate-900 transition-colors ${
                        isAudioPlaying ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50'
                      }`}
                    >
                      {isAudioPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <span className="text-slate-500 text-xs px-2 py-1 bg-slate-100 rounded-md">
                      {isQuestionRevealed ? 'Փակել' : 'Թարգմանել'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Options List */}
              <div className="grid grid-cols-1 gap-2.5 pt-1">
                {q.options.map((opt) => {
                  const isOptionRevealed = revealedOptions.has(`${activeSet.id}-opt-${opt.id}`);
                  const isSelected = userAnswer === opt.key;
                  const isThisCorrect = opt.key === q.correctKey;
                  const optAudioId = `opt-${opt.id}`;
                  const isOptAudioPlaying = playingId === optAudioId;

                  let borderClass = 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/70';
                  if (isAnswered) {
                    if (isSelected && isThisCorrect) {
                      borderClass = 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-300/60';
                    } else if (isSelected && !isThisCorrect) {
                      borderClass = 'border-rose-400 bg-rose-50/60 ring-2 ring-rose-300/60';
                    } else if (isThisCorrect) {
                      borderClass = 'border-emerald-400/80 bg-emerald-50/30';
                    }
                  }

                  return (
                    <div
                      key={opt.id}
                      id={`option-card-${opt.id}`}
                      className={`p-3.5 rounded-xl border transition-all ${borderClass}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        {/* Option Select Button */}
                        <div
                          onClick={() => handleSelectAnswer(q.id, opt.key)}
                          className="flex items-start gap-3 flex-1 cursor-pointer"
                        >
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 mt-0.5 ${
                              isSelected
                                ? isThisCorrect
                                ? 'bg-emerald-600 text-white'
                                : 'bg-rose-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {opt.key})
                          </span>

                          <div className="space-y-1 flex-1">
                            <p className="font-semibold text-slate-900 text-base">
                              {opt.textEs}
                            </p>

                            {/* Option Armenian Translation */}
                            <AnimatePresence>
                              {isOptionRevealed && (
                                <motion.p
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="text-sm font-medium text-indigo-950 pt-1"
                                >
                                  {opt.textAm}
                                </motion.p>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {/* Audio & Translation toggle button for option */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            id={`opt-audio-${opt.id}`}
                            onClick={(e) => handleAudio(e, opt.textEs, optAudioId)}
                            title="Լսել տարբերակի արտասանությունը"
                            className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-800 transition-colors ${
                              isOptAudioPlaying ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50'
                            }`}
                          >
                            {isOptAudioPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            id={`opt-toggle-trans-${opt.id}`}
                            onClick={() => toggleOptionTranslation(q.id, opt.id)}
                            title="Սեղմեք տարբերակի հայերեն թարգմանության համար"
                            className={`text-xs px-2 py-1 rounded-lg transition-colors border ${
                              isOptionRevealed
                                ? 'bg-indigo-100 text-indigo-900 border-indigo-300 font-semibold'
                                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            🇦🇲 {isOptionRevealed ? 'Թաքցնել' : 'Թարգմանել'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Feedback after answer */}
              {isAnswered && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center justify-between ${
                    isCorrect
                      ? 'bg-emerald-100/70 text-emerald-900 border border-emerald-300'
                      : 'bg-rose-100/70 text-rose-900 border border-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Ճիշտ է! ¡Correcto!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                        <span>
                          Սխալ է: Ճիշտ պատասխանն է՝{' '}
                          <strong className="underline">
                            {q.correctKey}) {q.options.find((o) => o.key === q.correctKey)?.textEs}
                          </strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
