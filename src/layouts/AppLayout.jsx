import { Suspense, useEffect, useState } from 'react';
import { Spinner } from '../components/States';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useMediaQuery } from '../hooks/hooks';
import { pauseSmoothScroll, resumeSmoothScroll, useSmoothScroll } from '../hooks/useSmoothScroll';
import { backdropVariants, pageVariants, spring } from '../components/motion';
import SidebarContent from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  useSmoothScroll();

  const location = useLocation();
  const outlet = useOutlet();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    setDrawer(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isDesktop) setDrawer(false);
  }, [isDesktop]);

  useEffect(() => {
    if (!drawer || isDesktop) return undefined;
    pauseSmoothScroll();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      resumeSmoothScroll();
      document.body.style.overflow = prev;
    };
  }, [drawer, isDesktop]);

  return (
    <div className="flex min-h-dvh w-full overflow-x-clip bg-[#F8FAFC]">
      {isDesktop && (
        <motion.aside
          animate={{ width: collapsed ? 80 : 248 }}
          transition={spring}
          className="no-print hidden overflow-hidden border-r border-surface-line bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:shrink-0 lg:flex-col"
        >
          <SidebarContent collapsed={collapsed} />
        </motion.aside>
      )}

      <AnimatePresence>
        {!isDesktop && drawer && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ink-900/40 backdrop-blur-[2px]"
              variants={backdropVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-pop"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={spring}
            >
              <button onClick={() => setDrawer(false)} className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-ink-400 hover:bg-surface-muted" aria-label="Tutup menu">
                <X size={18} />
              </button>
              <SidebarContent onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <div className="no-print">
          <Topbar onToggleSidebar={() => (isDesktop ? setCollapsed((c) => !c) : setDrawer((d) => !d))} />
        </div>
        <main className="w-full max-w-full min-w-0 flex-1 px-3 pb-24 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <Suspense fallback={<div className="grid h-[50vh] place-items-center"><Spinner size={28} className="text-primary-500" /></div>}>{outlet}</Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
