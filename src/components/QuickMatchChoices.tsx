import { useRef, useState } from 'react';
import { ArrowRight, Globe, Monitor, Play, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n';
import { quickMatchCopy } from '@/lib/quick-match-copy';
import { useBackHandler } from '@/lib/back-handler';

interface Props {
  onOnline: (players: number) => boolean;
  onComputer: (players: number) => boolean;
  onClose: () => void;
}

export function QuickMatchChoices({ onOnline, onComputer, onClose }: Props) {
  const { t, lang } = useTranslation();
  const copy = quickMatchCopy(lang);
  const [mode, setMode] = useState<'online' | 'computer'>('online');
  const [players, setPlayers] = useState(2);
  const starting = useRef(false);
  useBackHandler(true, onClose);

  const start = () => {
    if (starting.current) return;
    starting.current = true;
    try {
      if (!(mode === 'online' ? onOnline(players) : onComputer(players))) starting.current = false;
    } catch (error) {
      starting.current = false;
      throw error;
    }
  };

  return (
    <div className="quick-match-panel" role="group" aria-label={t('quickMatch')}>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('quickMatch')}>
        <Button variant={mode === 'computer' ? 'default' : 'outline'} aria-pressed={mode === 'computer'}
          onClick={() => setMode('computer')}
          className={`quick-match-control min-w-0 px-2 py-2 whitespace-normal font-display ${mode === 'computer' ? 'home-round-action' : 'border-game-gold/50 text-game-gold-light'}`}>
          <Monitor /> <span className="min-w-0 break-words">{copy.computer}</span>
        </Button>
        <Button variant={mode === 'online' ? 'default' : 'outline'} aria-pressed={mode === 'online'}
          onClick={() => setMode('online')}
          className={`quick-match-control min-w-0 px-2 py-2 whitespace-normal font-display ${mode === 'online' ? 'home-round-action' : 'border-game-gold/50 text-game-gold-light'}`}>
          <Globe /> <span className="min-w-0 break-words">{copy.online}</span>
        </Button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="quick-match-label min-w-0 break-words text-foreground font-display">{t('selectPlayerCount')}</p>
        <div className="grid shrink-0 grid-cols-3 gap-1" role="group" aria-label={t('selectPlayerCount')}>
          {[2, 3, 4].map(count => (
            <Button key={count} variant={players === count ? 'default' : 'outline'}
              aria-pressed={players === count} onClick={() => setPlayers(count)}
              className={`quick-match-control quick-match-count px-0 font-display tabular-nums ${players === count ? 'home-round-action' : 'border-game-gold/50 text-game-gold-light'}`}>
              {count}
            </Button>
          ))}
        </div>
      </div>
      <Button variant="default" onClick={start} className="quick-match-control home-round-action relative w-full px-10 py-2 whitespace-normal font-display">
        {mode === 'online' ? <Search /> : <Play />}
        {mode === 'online' ? copy.search : copy.start}
        <ArrowRight aria-hidden="true" className="absolute right-3" />
      </Button>
    </div>
  );
}