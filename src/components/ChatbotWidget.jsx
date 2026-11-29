import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, MessageCircle, RefreshCw, Send, X } from 'lucide-react';
import { PawIcon } from './Logo';
import { useAuth } from '../context/AuthContext';
import { chatbotService } from '../services/chatbotService';
import { useMediaQuery } from '../hooks/hooks';
import { pauseSmoothScroll, resumeSmoothScroll } from '../hooks/useSmoothScroll';
import { easeOutExpo, spring } from './motion';
import { cx } from '../utils/format';
import { Spinner } from './States';

const SUGGESTIONS = ['Berapa keuntungan bulan ini?', 'Produk apa yang paling laris?', 'Berapa total modal bulan ini?'];

/**
 * Chatbot Gen AI (UI). Hanya berbicara ke Back-End REST `/api/v1/ai/chat`.
 * Riwayat chat dimuat dari Back-End (`GET /api/v1/ai/chat/history`).
 */
export default function ChatbotWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [historyState, setHistoryState] = useState({ loading: false, error: null, loaded: false });
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(null); // pesan terakhir yang gagal dikirim
  const endRef = useRef(null);
  const isSm = useMediaQuery('(min-width: 640px)');

  useEffect(() => {
    if (!open || isSm) return undefined;
    pauseSmoothScroll();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      resumeSmoothScroll();
      document.body.style.overflow = prev;
    };
  }, [open, isSm]);

  const loadHistory = async () => {
    setHistoryState((s) => ({ ...s, loading: true, error: null }));
    try {
      setMessages(await chatbotService.history());
      setHistoryState({ loading: false, error: null, loaded: true });
    } catch (error) {
      setHistoryState({ loading: false, error, loaded: false });
    }
  };

  useEffect(() => {
    if (open && !historyState.loaded && !historyState.loading) loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending, open]);

  const send = async (raw) => {
    const message = (raw ?? text).trim();
    if (!message || sending) return;
    setText('');
    setFailed(null);
    setSending(true);
    const temp = { id: `tmp-${Date.now()}`, role: 'user', text: message };
    setMessages((m) => [...m, temp]);
    try {
      const reply = await chatbotService.send(message);
      setMessages((m) => [...m, reply]);
    } catch (error) {
      setFailed({ message, error });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((o) => !o)}
        className="no-print fixed bottom-20 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#424242] text-white shadow-pop sm:bottom-20 sm:right-6"
        aria-label={open ? 'Tutup asisten' : 'Buka asisten AI'}
      >
        {open ? <X size={22} /> : <MessageCircle size={24} />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97, transition: { duration: 0.16, ease: easeOutExpo } }}
            transition={spring}
            className="no-print fixed inset-x-3 bottom-3 top-16 z-50 flex flex-col overflow-hidden rounded-2xl border border-surface-line bg-white shadow-pop sm:inset-auto sm:bottom-36 sm:right-6 sm:h-[520px] sm:max-h-[calc(100dvh-10rem)] sm:w-96"
          >
            <header className="flex items-center gap-3 bg-[#424242] px-4 py-3.5 text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/25">
                <PawIcon size={28} className="mt-0" />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-sm font-bold">Asisten Pawlet</p>
                <p className="text-[11.5px] text-white/85">Tanya rekap penjualan toko Anda</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/90 hover:bg-white/15 sm:hidden" aria-label="Tutup asisten">
                <X size={18} />
              </button>
            </header>

            <div data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto bg-surface-muted/60 p-4">
              {historyState.loading && (
                <div className="flex items-center justify-center gap-2 py-6 text-sm text-ink-500">
                  <Spinner size={16} /> Memuat riwayat…
                </div>
              )}
              {historyState.error && (
                <div className="rounded-xl bg-danger-50 p-3 text-[13px] text-danger-600" role="alert">
                  Riwayat chat gagal dimuat. {historyState.error.message}
                  <button onClick={loadHistory} className="ml-2 font-bold underline">
                    Coba lagi
                  </button>
                </div>
              )}
              {!historyState.loading && messages.length === 0 && (
                <div className="py-4 text-center">
                  <span className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary-500">
                    <Bot size={24} />
                  </span>
                  <p className="text-sm font-bold text-ink-900">Halo{user?.nama ? `, ${user.nama}` : ''} 👋</p>
                  <p className="mx-auto mt-1 max-w-[240px] text-[13px] text-ink-500">Coba salah satu pertanyaan di bawah atau ketik sendiri.</p>
                  <div className="mt-3 flex flex-col gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} onClick={() => send(s)} className="rounded-xl border border-surface-line bg-white px-3 py-2 text-[13px] font-semibold text-ink-700 transition hover:border-primary-300 hover:text-primary-600">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <p className={cx('max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed', m.role === 'user' ? 'rounded-br-md bg-[#fceec9] text-[#1C1A18]' : 'rounded-bl-md bg-white text-ink-900 shadow-card')}>{m.text}</p>
                </motion.div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <span className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-card">
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="h-2 w-2 rounded-full bg-ink-300" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />
                    ))}
                  </span>
                </div>
              )}
              {failed && (
                <div className="rounded-xl bg-danger-50 p-3 text-[13px] text-danger-600" role="alert">
                  <p className="font-bold">Asisten sedang tidak dapat menjawab.</p>
                  <p className="mt-0.5">{failed.error.message}</p>
                  <button onClick={() => { setMessages((m) => m.slice(0, -1)); send(failed.message); }} className="mt-2 inline-flex items-center gap-1.5 font-bold underline">
                    <RefreshCw size={13} /> Kirim ulang
                  </button>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-surface-line bg-white p-3"
            >
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Tulis pertanyaan…" className="input" aria-label="Pesan" />
              <button disabled={!text.trim() || sending} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-500 text-white transition hover:bg-primary-600 disabled:opacity-50" aria-label="Kirim">
                <Send size={17} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
