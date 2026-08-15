import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  HelpCircle,
  MessageSquare,
  Sparkles,
  Volume2,
  Languages,
  CheckCircle,
  GraduationCap,
  Globe2,
} from 'lucide-react';
import { STORY_1, STORY_2, QUIZ_SETS, PRACTICE_ITEMS } from './data';
import { StoryReader } from './StoryReader';
import { QuizView } from './QuizView';
import { PracticeView } from './PracticeView';

type TabType = 'story-1' | 'story-2' | 'quiz' | 'practice';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('story-1');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm tracking-tight">
              ES
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  LinguaLearn <span className="text-indigo-600">ES-AM</span>
                </h1>
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  Dual Reader & Practice
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Ինտերակտիվ ընթերցանություն, թարգմանություն սեղմումով և վիկտորինաներ
              </p>
            </div>
          </div>

          {/* Quick info chip */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 bg-slate-100/80 px-3 py-1.5 rounded-xl border border-slate-200">
            <Languages className="w-3.5 h-3.5 text-indigo-600" />
            <span>Սեղմեք ցանկացած նախադասության վրա</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <nav className="flex space-x-1.5 overflow-x-auto py-2 no-scrollbar" aria-label="Tabs">
            {/* Story 1 Tab */}
            <button
              id="tab-story-1"
              onClick={() => setActiveTab('story-1')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === 'story-1'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
              }`}
            >
              <span className="text-sm">⚽</span>
              <span>1. Pablo y los deportes (ES ➔ AM)</span>
            </button>

            {/* Story 2 Tab */}
            <button
              id="tab-story-2"
              onClick={() => setActiveTab('story-2')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === 'story-2'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
              }`}
            >
              <span className="text-sm">📚</span>
              <span>2. Կառլոսը և գրադարանը (AM ➔ ES)</span>
            </button>

            {/* Quiz Tab */}
            <button
              id="tab-quiz"
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === 'quiz'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>Վիկտորինա (20 հարց)</span>
            </button>

            {/* Practice Tab */}
            <button
              id="tab-practice"
              onClick={() => setActiveTab('practice')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === 'practice'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Պրակտիկա (5 հարց)</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'story-1' && (
            <motion.div
              key="story-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <StoryReader story={STORY_1} />
            </motion.div>
          )}

          {activeTab === 'story-2' && (
            <motion.div
              key="story-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <StoryReader story={STORY_2} />
            </motion.div>
          )}

          {activeTab === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <QuizView quizSets={QUIZ_SETS} />
            </motion.div>
          )}

          {activeTab === 'practice' && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <PracticeView items={PRACTICE_ITEMS} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium">
            LinguaLearn • 🇪🇸 Español & 🇦🇲 Հայերեն Dual Learning Platform
          </p>
          <div className="flex items-center gap-3 text-slate-400">
            <span>✨ Ինտերակտիվ թարգմանություն</span>
            <span>•</span>
            <span>🔊 Ձայնային արտասանություն</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
