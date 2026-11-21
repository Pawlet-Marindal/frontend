import { Suspense, useEffect, useState } from 'react';
import { Spinner } from '../components/States';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useMediaQuery } from '../hooks/hooks';
import { pageVariants } from '../components/motion';
import SidebarContent from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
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

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {isDesktop && (
        <motion.aside
          animate={{ width: collapsed ? 80 : 248 }}
          transition={{ type: 'spring', stiffness: 360, damping: 36 }}
          className="no-print sticky top-0 hidden h-screen shrink-0 overflow-hidden border-r border-surface-line bg-white lg:block"
        >
          <SidebarContent collapsed={collapsed} />
        </motion.aside>
      )}

      <AnimatePresence>
        {!isDesktop && drawer && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink-900/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex h-full w-[272px] max-w-[85vw] flex-col bg-white shadow-pop"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            >
              <button onClick={() => setDrawer(false)} className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-ink-400 hover:bg-surface-muted" aria-label="Tutup menu">
                <X size={18} />
              </button>
              <SidebarContent onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <div className="no-print">
          <Topbar onToggleSidebar={() => (isDesktop ? setCollapsed((c) => !c) : setDrawer((d) => !d))} />
        </div>
        <main className="flex-1 w-full min-w-0 max-w-full px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-10">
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
