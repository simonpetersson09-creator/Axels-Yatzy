import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { getGuideCopy } from '@/lib/guide-copy';

export default function GuidePage() {
  const navigate = useNavigate();
  const { lang } = useTranslation();
  const copy = getGuideCopy(lang);
  return (
    <div className="overflow-y-auto overscroll-contain px-5" style={{ height: 'var(--app-dvh, 100dvh)', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', paddingTop: 'calc(24px + env(safe-area-inset-top))', paddingBottom: 'calc(40px + env(safe-area-inset-bottom))' }}>
      <motion.div className="max-w-sm md:max-w-xl mx-auto space-y-4 mt-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
        <div className="flex items-center gap-3">
          <motion.button onClick={() => navigate('/settings')} aria-label="Back" className="p-2.5 -ml-2 rounded-xl active:bg-secondary/80 transition-colors" whileTap={{ scale: 0.92 }}>
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </motion.button>
          <h1 className="text-2xl font-display font-bold">{copy.title}</h1>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{copy.intro}</p>
        {copy.sections.map((s) => (
          <section key={s.title} className="rounded-2xl border border-border/50 bg-card/60 p-4 space-y-2">
            <h2 className="text-base font-display font-semibold text-primary">{s.title}</h2>
            <ul className="space-y-1.5">
              {s.items.map((it) => (
                <li key={it} className="text-sm text-foreground/90 leading-relaxed flex gap-2">
                  <span className="text-primary">•</span><span>{it}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </motion.div>
    </div>
  );
}
