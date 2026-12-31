import { useState } from 'react';
import { newJourney, type JourneyState } from './engine/journey';
import { sceneUrl } from './assets';
import { Journey, loadJourney } from './ui/Journey';
import { Title } from './ui/Screens';
import { sfx } from './ui/audio';

export function App() {
  const [game, setGame] = useState<JourneyState | null>(null);
  const [key, setKey] = useState(0);
  // 存档只在进标题页时读一次，不必每次重新渲染都解析 localStorage。
  const [saved, setSaved] = useState(loadJourney);
  if (game) return <Journey key={key} initial={game} onExit={() => { setSaved(loadJourney()); setGame(null); }} />;
  return (
    <div className="title-screen photo-title" style={{ backgroundImage: `url(${sceneUrl('station')})` }}>
      <Title
        hasSave={!!saved}
        onNew={(name, look) => { sfx('day'); setKey((k) => k + 1); setGame(newJourney((Date.now() & 0x7fffffff) || 1, name, look)); }}
        onContinue={() => { if (saved) { setKey((k) => k + 1); setGame(saved); } }}
      />
    </div>
  );
}
