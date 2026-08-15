import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Volume2, VolumeX, Eye, EyeOff, Layers, Sparkles, Check, ChevronDown } from 'lucide-react';
import { PracticeItem } from './types';
import { playSpeech, stopSpeech } from './AudioHelper';

interface PracticeViewProps {
  items: PracticeItem[];
}

export const PracticeView: React.FC<PracticeViewProps> = ({ items }) => {
  // Store which questions have their options accordion open
  const [openOptions, setOpenOptions] = useState<Set<number>>(new Set([1, 2])); // first 2 open by default
  // Store which Spanish questions/options have Armenian translation revealed
  const [revealedTranslations, setRevealedTranslations] = useState<Set<string>>(new Set());
  const [playingId, setPlayingId] = useState<string | null>(null);

  const toggleOptionDrawer = (qId: number) => {
    setOpenOptions((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const toggleAllOptions = (open: boolean) => {
    if (open) {
      setOpenOptions(new Set(items.map((i) => i.id)));
    } else {
      setOpenOptions(new Set());
    }
  };

  const toggleTranslation = (id: string) => {
    setRevealedTranslations((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllTranslations = (reveal: boolean) => {
    if (!reveal) {
      setRevealedTranslations(new Set());
      return;
    }
    const all = new Set<string>();
    items.forEach((item) => {
      all.add(`practice-q-${item.id}`);
      item.options.forEach((opt) => all.add(`practice-opt-${opt.id}`));
    });
    setRevealedTranslations(all);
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

  const allOpen = items.every((i) => openOptions.has(i.id));

  return (
    <div className="space-y-6" id="practice-container">
      {/* Header Info & Action Controls */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg shadow-xs">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Խոսակցական Պրակտիկա — 5 Ինտերակտիվ Հարց
            </h3>
            <p className="text-xs text-slate-500">
              Սեղմեք <strong>«Տարբերակներ»</strong> կոճակը, իսկ իսպաներենի վրա սեղմելիս կբացվի հայերեն թարգմանությունը
            </p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Toggle all options drawer */}
          <button
            id="toggle-all-options-btn"
            onClick={() => toggleAllOptions(!allOpen)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border border-indigo-200 text-xs font-semibold transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
            <span>{allOpen ? 'Փակել բոլոր տարբերակները' : 'Բացել բոլոր տարբերակները'}</span>
          </button>

          {/* Toggle all translations */}
          <button
            id="toggle-all-practice-trans-btn"
            onClick={() => toggleAllTranslations(revealedTranslations.size === 0)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-medium transition-colors"
          >
            {revealedTranslations.size > 0 ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Թաքցնել թարգմանությունները</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Ցուցադրել բոլոր թարգմանությունները</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Practice Items List */}
      <div className="space-y-6">
        {items.map((item) => {
          const isQuestionRevealed = revealedTranslations.has(`practice-q-${item.id}`);
          const areOptionsOpen = openOptions.has(item.id);
          const isQAudioPlaying = playingId === `practice-q-${item.id}`;

          return (
            <div
              key={item.id}
              id={`practice-card-${item.id}`}
              className="bg-white rounded-2xl p-5 md:p-7 border border-slate-200 shadow-sm space-y-5 transition-all"
            >
              {/* Question Box (Click to reveal Armenian translation) */}
              <div className="space-y-3">
                <div
                  onClick={() => toggleTranslation(`practice-q-${item.id}`)}
                  className={`p-4 rounded-xl cursor-pointer transition-all border ${
                    isQuestionRevealed
                      ? 'bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-200'
                      : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                          Հարց {item.id} / Pregunta {item.id}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          (Սեղմեք իսպաներեն հարցի վրա՝ հայերեն թարգմանության համար)
                        </span>
                      </div>

                      <h4 className="text-lg md:text-xl font-bold text-slate-900">
                        {item.questionEs}
                      </h4>

                      {/* Question Translation */}
                      <AnimatePresence>
                        {isQuestionRevealed && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="pt-2 border-t border-indigo-200/80"
                          >
                            <p className="text-base md:text-lg font-semibold text-indigo-950 font-serif italic">
                              {item.questionAm}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Question Audio */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        id={`practice-audio-q-${item.id}`}
                        onClick={(e) => handleAudio(e, item.questionEs, `practice-q-${item.id}`)}
                        title="Լսել իսպաներեն հարցը"
                        className={`p-2 rounded-lg text-slate-500 hover:text-slate-900 transition-colors ${
                          isQAudioPlaying ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50'
                        }`}
                      >
                        {isQAudioPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Separate Options Button: "Кнопка Варианты" */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    id={`variants-btn-${item.id}`}
                    onClick={() => toggleOptionDrawer(item.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border shadow-xs ${
                      areOptionsOpen
                        ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-200'
                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border-indigo-200'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>
                      {areOptionsOpen ? 'Թաքցնել տարբերակները (3)' : 'Տարբերակներ / Варианты ответов (3)'}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        areOptionsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <span className="text-xs text-slate-500 hidden sm:inline">
                    {areOptionsOpen ? 'Սեղմեք տարբերակի վրա՝ թարգմանությունը տեսնելու համար' : 'Սեղմեք «Տարբերակներ» պատասխանները տեսնելու համար'}
                  </span>
                </div>
              </div>

              {/* Options Accordion List */}
              <AnimatePresence>
                {areOptionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3 pt-2"
                  >
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
                      Պատասխանի հնարավոր տարբերակներ (Opciones de respuesta):
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {item.options.map((opt) => {
                        const optKey = `practice-opt-${opt.id}`;
                        const isOptRevealed = revealedTranslations.has(optKey);
                        const isOptAudioPlaying = playingId === optKey;

                        return (
                          <div
                            key={opt.id}
                            id={`practice-opt-card-${opt.id}`}
                            onClick={() => toggleTranslation(optKey)}
                            className={`p-4 rounded-xl cursor-pointer transition-all border ${
                              isOptRevealed
                                ? 'bg-indigo-50/90 border-indigo-300 ring-1 ring-indigo-300/60 shadow-xs'
                                : 'bg-slate-50/60 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 text-xs font-bold uppercase">
                                    {opt.label}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    {isOptRevealed ? 'Սեղմեք թարգմանությունը փակելու համար' : 'Սեղմեք հայերեն թարգմանության համար'}
                                  </span>
                                </div>

                                {/* Spanish Sentence */}
                                <p className="text-base md:text-lg font-semibold text-slate-900 leading-relaxed">
                                  {opt.textEs}
                                </p>

                                {/* Armenian Translation */}
                                <AnimatePresence>
                                  {isOptRevealed && (
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      exit={{ opacity: 0, height: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="pt-2 border-t border-indigo-200/80"
                                    >
                                      <p className="text-base md:text-lg font-medium text-indigo-950">
                                        {opt.textAm}
                                      </p>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>

                              {/* Audio button for Spanish option */}
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <button
                                  id={`practice-audio-${opt.id}`}
                                  onClick={(e) => handleAudio(e, opt.textEs, optKey)}
                                  title="Լսել իսպաներեն արտասանությունը"
                                  className={`p-2 rounded-lg text-slate-500 hover:text-slate-900 transition-colors ${
                                    isOptAudioPlaying ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50'
                                  }`}
                                >
                                  {isOptAudioPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                </button>
                                <div
                                  className={`p-2 rounded-lg text-xs font-semibold ${
                                    isOptRevealed ? 'text-indigo-600' : 'text-slate-400'
                                  }`}
                                >
                                  <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-200 ${
                                      isOptRevealed ? 'rotate-180' : ''
                                    }`}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
