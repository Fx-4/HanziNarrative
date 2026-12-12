/**
 * Extra "fun" pieces for LearningSession: context tabs, stroke-order toggle,
 * "did you know" fact card and the sentence-ordering exercise.
 */
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, Loader2, PenLine, ChevronRight, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { pinyin as toPinyin } from 'pinyin-pro'
import { fetchTTSAudio } from '@/utils/ttsHelper'
import HanziBreakdown from '@/components/HanziBreakdown'
import TonedPinyin from '@/components/TonedPinyin'
import StrokeOrderDisplay from '@/components/StrokeOrderDisplay'
import type { WordContext } from '@/data/curriculum'

// ── Same word, several situations ────────────────────────────────────────────

export function ContextTabs({ contexts }: { contexts: WordContext[] }) {
  const { t } = useTranslation()
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ctx = contexts[Math.min(idx, contexts.length - 1)]

  useEffect(() => () => { audioRef.current?.pause() }, [])

  const play = async () => {
    if (playing) return
    setPlaying(true)
    try {
      audioRef.current?.pause()
      audioRef.current = await fetchTTSAudio({ text: ctx.zh, retries: 1 })
      await audioRef.current.play()
    } catch { /* TTS errors are logged inside fetchTTSAudio */ }
    finally { setPlaying(false) }
  }

  return (
    <div className="w-full max-w-xs bg-primary-50/60 dark:bg-primary-950/30 border border-primary-100 dark:border-primary-900/40 rounded-2xl p-3.5 text-left">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-bold text-primary-500 uppercase tracking-widest">{t('session.inContext')}</p>
        <button type="button" onClick={play} disabled={playing} aria-label={t('session.playExample')}
          className="p-1.5 rounded-lg bg-white dark:bg-gray-800 text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors disabled:opacity-60"
        >
          {playing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>
      {contexts.length > 1 && (
        <div className="flex flex-wrap gap-1 mb-2" role="tablist">
          {contexts.map((c, i) => (
            <button key={c.label} type="button" role="tab" aria-selected={i === idx} onClick={() => setIdx(i)}
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                i === idx
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-primary-100 dark:hover:bg-primary-900/40'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.15 }}>
          <p><HanziBreakdown text={ctx.zh} className="font-chinese text-xl text-gray-900 dark:text-gray-100" /></p>
          <p className="text-xs mt-0.5"><TonedPinyin py={ctx.py} /></p>
          <p className="text-xs text-gray-500 dark:text-gray-400 italic mt-0.5">{ctx.en}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

// ── How to write it (hanzi-writer animation) ─────────────────────────────────

const HANZI_RE = /\p{Script=Han}/u

export function StrokeToggle({ word }: { word: string }) {
  const { t } = useTranslation()
  const chars = [...word].filter(c => HANZI_RE.test(c))
  const [open, setOpen] = useState(false)
  const [char, setChar] = useState(chars[0])
  if (chars.length === 0) return null

  return (
    <div className="w-full max-w-xs">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
        className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
      >
        <PenLine className="w-3.5 h-3.5" /> {t('session.howToWrite')}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mt-2 bg-white dark:bg-surface-card border border-gray-100 dark:border-gray-700 rounded-2xl p-3 flex flex-col items-center gap-2">
              {chars.length > 1 && (
                <div className="flex gap-1">
                  {chars.map((c, i) => (
                    <button key={c + i} type="button" onClick={() => setChar(c)}
                      className={`font-chinese text-lg w-9 h-9 rounded-lg ${c === char ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200'}`}
                    >{c}</button>
                  ))}
                </div>
              )}
              <StrokeOrderDisplay key={char} character={char} size={150} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── "Did you know?" interlude ────────────────────────────────────────────────

export function FactCard({ text, onNext }: { text: string; onNext: () => void }) {
  const { t } = useTranslation()
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="flex flex-col items-center text-center gap-5 py-8"
    >
      <motion.div animate={{ rotate: [0, -10, 10, -6, 0] }} transition={{ delay: 0.3, duration: 0.8 }} className="text-6xl" aria-hidden>
        🏮
      </motion.div>
      <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">{t('session.didYouKnow')}</p>
      <p className="max-w-sm text-sm text-gray-700 dark:text-gray-200 leading-relaxed">{text}</p>
      <button onClick={onNext}
        className="mt-2 w-full max-w-xs py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
      >
        {t('session.continue')} <ChevronRight className="w-4 h-4" />
      </button>
    </motion.div>
  )
}

// ── Sentence ordering ────────────────────────────────────────────────────────

export interface OrderData { zh: string; py: string; en: string; tiles: string[]; answer: string }

const PUNCT_RE = /[。！？，、；：—…“”「」.!?,;:\s]/g

/**
 * Split a sentence into tiles using the known vocabulary (greedy longest
 * match, max 4 chars), falling back to single characters. Returns null when
 * the sentence is too short/long to make a good puzzle.
 */
export function buildOrder(s: { zh: string; py: string; en: string }, vocab: Set<string>): OrderData | null {
  if (s.zh.includes('—')) return null // dialogue pairs make confusing puzzles
  const answer = s.zh.replace(PUNCT_RE, '')
  const tokens: string[] = []
  for (let i = 0; i < answer.length;) {
    let len = Math.min(4, answer.length - i)
    while (len > 1 && !vocab.has(answer.slice(i, i + len))) len--
    tokens.push(answer.slice(i, i + len))
    i += len
  }
  if (tokens.length < 3 || tokens.length > 7) return null
  let tiles = tokens
  // shuffle until the order differs from the answer (tokens are not all equal for length ≥3 in practice)
  for (let n = 0; n < 10 && tiles.join('') === answer; n++) tiles = [...tokens].sort(() => Math.random() - 0.5)
  if (tiles.join('') === answer) tiles = [...tokens].reverse()
  return { ...s, tiles, answer }
}

export function OrderCard({ data, onCorrect, onWrong }: { data: OrderData; onCorrect: () => void; onWrong: () => void }) {
  const { t } = useTranslation()
  const [picked, setPicked] = useState<number[]>([])
  const [result, setResult] = useState<'ok' | 'bad' | null>(null)

  const built = picked.map(i => data.tiles[i]).join('')
  const full = picked.length === data.tiles.length

  const check = () => {
    const ok = built === data.answer
    setResult(ok ? 'ok' : 'bad')
    setTimeout(ok ? onCorrect : onWrong, ok ? 900 : 1800)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{t('session.orderTitle')}</p>
        <p className="text-base font-semibold text-gray-900 dark:text-gray-100 mt-1">“{data.en}”</p>
      </div>

      <motion.div
        animate={result === 'bad' ? { x: [0, -8, 8, -6, 6, 0] } : {}}
        className={`min-h-[64px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap gap-2 justify-center items-center ${
          result === 'ok' ? 'border-success-500 bg-success-50 dark:bg-success-950/30'
            : result === 'bad' ? 'border-error-400 bg-error-50 dark:bg-error-950/30'
              : 'border-gray-200 dark:border-gray-600'
        }`}
      >
        {picked.map((ti, pos) => (
          <motion.button layoutId={`tile-${ti}`} key={ti} type="button" disabled={result !== null}
            onClick={() => setPicked(p => p.filter((_, j) => j !== pos))}
            className="font-chinese text-xl font-bold px-3 py-1.5 rounded-xl bg-primary-600 text-white shadow-sm"
          >{data.tiles[ti]}</motion.button>
        ))}
      </motion.div>

      <div className="flex flex-wrap gap-2 justify-center">
        {data.tiles.map((tile, i) => picked.includes(i) ? (
          <span key={i} className="px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 font-chinese text-xl text-transparent select-none">{tile}</span>
        ) : (
          <motion.button layoutId={`tile-${i}`} key={i} type="button" disabled={result !== null}
            onClick={() => setPicked(p => [...p, i])}
            className="flex flex-col items-center px-3 py-1 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-surface-card text-gray-800 dark:text-gray-100 hover:border-primary-400"
          >
            <span className="font-chinese text-xl font-bold leading-tight">{tile}</span>
            <span className="text-[10px] font-mono opacity-70">{toPinyin(tile, { toneType: 'symbol', type: 'string' })}</span>
          </motion.button>
        ))}
      </div>

      {result === 'bad' && (
        <div className="text-center">
          <p className="font-chinese text-lg text-success-700 dark:text-success-300">{data.zh}</p>
          <p className="text-xs"><TonedPinyin py={data.py} /></p>
        </div>
      )}

      <div className="flex gap-2">
        <button type="button" onClick={() => setPicked([])} disabled={picked.length === 0 || result !== null} aria-label={t('session.orderReset')}
          className="px-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-gray-500 disabled:opacity-40"
        ><RotateCcw className="w-4 h-4" /></button>
        <button type="button" onClick={check} disabled={!full || result !== null}
          className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl disabled:opacity-40 transition-colors"
        >{t('session.orderCheck')}</button>
      </div>
    </motion.div>
  )
}
