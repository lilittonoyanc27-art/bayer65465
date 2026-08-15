import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Eye, EyeOff, Sparkles, Check, ChevronDown, BookOpen } from 'lucide-react';
import { StoryText } from './types';
import { playSpeech, stopSpeech } from './AudioHelper';

interface StoryReaderProps {
  story: StoryText;
}

export const StoryReader: React.FC<StoryReaderProps> = ({ story }) => {
  // State to track which sentence IDs have their translation revealed
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xl'>('normal');

  // Count total sentences
  const totalSentences = story.paragraphs.reduce(
    (acc, p) => acc + p.sentences.length,
    0
  );
  const revealedCount = revealedIds.size;

  const toggleSentence = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const revealAll = () => {
    const all = new Set<string>();
    all.add('title');
    story.paragraphs.forEach((p) => {
      p.sentences.forEach((s) => all.add(s.id));
    });
    setRevealedIds(all);
  };

  const hideAll = () => {
    setRevealedIds(new Set());
  };

  const handleAudio = async (e: React.MouseEvent, text: string, id: string, lang: 'es-ES' | 'hy-AM') => {
    e.stopPropagation();
    if (playingId === id) {
      stopSpeech();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    await playSpeech(text, lang);
    setPlayingId(null);
  };

  const fontClasses = {
    normal: {
      source: 'text-lg md:text-xl leading-relaxed',
      trans: 'text-base md:text-lg',
    },
    large: {
      source: 'text-xl md:text-2xl leading-relaxed',
      trans: 'text-lg md:text-xl',
    },
    xl: {
      source: 'text-2xl md:text-3xl leading-relaxed',
      trans: 'text-xl md:text-2xl',
    },
  }[fontSize];

  return (
    <div className="space-y-6" id={`story-${story.id}`}>
      {/* Header Info & Controls Bar */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg shadow-xs">
            <BookOpen className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200/60">
                {story.sourceLang === 'es' ? '🇪🇸 ➔ 🇦🇲 Իսպաներենից Հայերեն' : '🇦🇲 ➔ 🇪🇸 Հայերենից Իսպաներեն'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Սեղմեք ցանկացած նախադասության վրա՝ թարգմանությունը տեսնելու համար
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Font Size Selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-medium text-slate-700">
            <button
              id="font-normal-btn"
              onClick={() => setFontSize('normal')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                fontSize === 'normal' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              A
            </button>
            <button
              id="font-large-btn"
              onClick={() => setFontSize('large')}
              className={`px-2.5 py-1 rounded-lg transition-colors font-semibold ${
                fontSize === 'large' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              A+
            </button>
            <button
              id="font-xl-btn"
              onClick={() => setFontSize('xl')}
              className={`px-2.5 py-1 rounded-lg transition-colors font-bold ${
                fontSize === 'xl' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              A++
            </button>
          </div>

          {/* Toggle All */}
          {revealedCount > 0 ? (
            <button
              id="hide-all-trans-btn"
              onClick={hideAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors border border-slate-200"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Փակել բոլորը</span>
            </button>
          ) : (
            <button
              id="reveal-all-trans-btn"
              onClick={revealAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors shadow-xs"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Բացել բոլորը ({totalSentences})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Text Card */}
      <div className="bg-white rounded-2xl p-6 md:p-10 border border-slate-200 shadow-sm space-y-8">
        {/* Story Title with Click-to-Translate */}
        <div
          id={`story-title-card-${story.id}`}
          onClick={() => toggleSentence('title')}
          className={`p-5 rounded-2xl cursor-pointer transition-all border ${
            revealedIds.has('title')
              ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-200/50'
              : 'bg-slate-50/80 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                  Վերնագիր / Title
                </span>
                <span className="text-[11px] text-slate-400">
                  {revealedIds.has('title') ? 'Սեղմեք փակելու համար' : 'Սեղմեք թարգմանության համար'}
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                {story.title}
              </h2>

              <AnimatePresence>
                {revealedIds.has('title') && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pt-2 border-t border-indigo-200/70"
                  >
                    <p className="text-xl md:text-2xl font-semibold text-indigo-950 font-serif italic">
                      {story.titleTranslation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Audio Button for Title */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {story.sourceLang === 'es' && (
                <button
                  id={`audio-title-${story.id}`}
                  onClick={(e) => handleAudio(e, story.title, 'title-es', 'es-ES')}
                  title="Լսել իսպաներեն արտասանությունը"
                  className={`p-2.5 rounded-xl border transition-colors ${
                    playingId === 'title-es'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white hover:bg-indigo-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {playingId === 'title-es' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}
              <div className="p-2 text-slate-400">
                <ChevronDown
                  className={`w-5 h-5 transition-transform duration-200 ${
                    revealedIds.has('title') ? 'rotate-180 text-indigo-600' : ''
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Paragraphs with Interactive Sentence-by-Sentence Translation */}
        <div className="space-y-6">
          {story.paragraphs.map((paragraph, pIdx) => (
            <div
              key={paragraph.id}
              className="p-5 md:p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4"
            >
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium pb-2 border-b border-slate-200/60">
                <span>Պարբերություն {pIdx + 1} / Párrafo {pIdx + 1}</span>
                <span className="text-[11px]">
                  {paragraph.sentences.filter((s) => revealedIds.has(s.id)).length} /{' '}
                  {paragraph.sentences.length} բացված
                </span>
              </div>

              <div className="space-y-3">
                {paragraph.sentences.map((sentence, sIdx) => {
                  const isRevealed = revealedIds.has(sentence.id);
                  const isPlaying = playingId === sentence.id;

                  return (
                    <div
                      key={sentence.id}
                      id={`sentence-${sentence.id}`}
                      onClick={() => toggleSentence(sentence.id)}
                      className={`group p-4 rounded-xl cursor-pointer transition-all border ${
                        isRevealed
                          ? 'bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-300/60 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-2 flex-1">
                          {/* Original Sentence */}
                          <div className="flex items-start gap-2">
                            <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-800 transition-colors mt-1 flex-shrink-0">
                              {sIdx + 1}
                            </span>
                            <p className={`${fontClasses.source} font-medium text-slate-900 group-hover:text-indigo-950 transition-colors`}>
                              {sentence.source}
                            </p>
                          </div>

                          {/* Translation revealed on click */}
                          <AnimatePresence>
                            {isRevealed && (
                              <motion.div
                                initial={{ opacity: 0, y: -4, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                exit={{ opacity: 0, y: -4, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="pt-2.5 pl-6 border-t border-indigo-200/80"
                              >
                                <p className={`${fontClasses.trans} font-medium text-indigo-950`}>
                                  {sentence.translation}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Interactive Action icons */}
                        <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                          {/* Audio button for Spanish sentence */}
                          {story.sourceLang === 'es' && (
                            <button
                              id={`audio-btn-${sentence.id}`}
                              onClick={(e) => handleAudio(e, sentence.source, sentence.id, 'es-ES')}
                              title="Լսել իսպաներեն արտասանությունը"
                              className={`p-2 rounded-lg text-slate-500 hover:text-slate-900 transition-colors ${
                                isPlaying ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50'
                              }`}
                            >
                              {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                            </button>
                          )}
                          {story.targetLang === 'es' && isRevealed && (
                            <button
                              id={`audio-trans-btn-${sentence.id}`}
                              onClick={(e) => handleAudio(e, sentence.translation, sentence.id, 'es-ES')}
                              title="Լսել իսպաներեն թարգմանությունը"
                              className={`p-2 rounded-lg text-indigo-700 hover:bg-indigo-100 transition-colors ${
                                isPlaying ? 'bg-indigo-600 text-white' : ''
                              }`}
                            >
                              {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                            </button>
                          )}

                          <div
                            className={`p-2 rounded-lg text-xs font-semibold transition-colors ${
                              isRevealed ? 'text-indigo-700 bg-indigo-100' : 'text-slate-400 group-hover:text-indigo-600'
                            }`}
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isRevealed ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
