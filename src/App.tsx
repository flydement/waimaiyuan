import { useEffect, useRef, useState } from 'react';
import type { GameState } from './engine/types';
import { SAVE_KEY, deserialize, newGame } from './engine/game';
import { CityRenderer } from './render/pixel';
import { Game } from './ui/Game';
import { Title } from './ui/Screens';
import { sfx } from './ui/audio';

export function App() {
  const [game, setGame] = useState<GameState | null>(null);
  const [key, setKey] = useState(0);
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(SAVE_KEY) : null;
  if (game) return <Game key={key} initial={game} onExit={() => setGame(null)} />;
  return (
    <div className="title-screen">
      <TitleBackdrop />
      <Title
        hasSave={!!(saved && deserialize(saved))}
        onNew={(name, look) => { sfx('day'); setKey((k) => k + 1); setGame(newGame((Date.now() & 0x7fffffff) || 1, name, look)); }}
        onContinue={() => { const s = saved && deserialize(saved); if (s) { setKey((k) => k + 1); setGame(s); } }}
      />
    </div>
  );
}

/** 标题背景：同一座城，傍晚 */
function TitleBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const r = new CityRenderer(ref.current!);
    const demo = newGame(7, '阿远', 'a');
    demo.phase = 'shift'; demo.shift = 'dinner'; demo.clock = 120;
    demo.districts = ['laojie', 'jinrong', 'cuihu', 'xincun', 'daxue'];
    let raf = 0;
    const loop = (t: number) => { r.draw(demo, {}, t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} aria-hidden />;
}
