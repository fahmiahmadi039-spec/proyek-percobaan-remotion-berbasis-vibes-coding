import '@fontsource/montserrat/latin-500.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/caveat/latin-600.css';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player, PlayerRef, Thumbnail} from '@remotion/player';
import {Main, TOTAL_FRAMES} from '../Root';
import {FPS, H, W} from '../lib/core';
import {SCENES_META} from '../story';
import {SR, renderScore} from '../audio';

const css = `
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#050608;color:#f4f1ea;font-family:Montserrat,system-ui,sans-serif}
.app{display:flex;gap:28px;align-items:center;justify-content:center;height:100%;padding:16px;flex-wrap:wrap}
.panel{width:300px;max-width:92vw;display:flex;flex-direction:column;gap:12px}
h1{font-size:15px;letter-spacing:4px;margin:0;color:#f4c877;font-weight:800}
p.sub{margin:0;font-size:12px;line-height:1.5;color:rgba(244,241,234,.6)}
button{font:600 13px Montserrat,sans-serif;background:#161a20;color:#f4f1ea;border:1px solid #2a313b;border-radius:10px;padding:10px 12px;cursor:pointer;text-align:left}
button:hover{border-color:#f4c877}button.on{background:#f4c877;color:#15110d;border-color:#f4c877}
.row{display:flex;gap:8px;flex-wrap:wrap}.row button{padding:8px 10px;font-size:12px}
.chips{display:grid;grid-template-columns:1fr;gap:4px;max-height:44vh;overflow:auto}
.chips button{padding:7px 10px;font-size:12px;font-weight:500}.chips button.on{font-weight:700}
.kbd{font-size:11px;color:rgba(244,241,234,.45)}
`;

const params = new URLSearchParams(location.hash.replace(/^#/, ''));
const still = params.get('still');

const App: React.FC = () => {
  const ref = useRef<PlayerRef>(null);
  const [q, setQ] = useState<number>(Number(params.get('q') ?? 2));
  const [music, setMusic] = useState(true);
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [cur, setCur] = useState(0);
  const [size, setSize] = useState({w: 360, h: 640});
  const bufRef = useRef<AudioBuffer | null>(null);
  const actx = useRef<AudioContext | null>(null);
  const src = useRef<AudioBufferSourceNode | null>(null);
  const musicRef = useRef(music);
  musicRef.current = music;

  useEffect(() => {
    const fit = () => {
      const maxH = Math.max(320, window.innerHeight - 32);
      const maxW = window.innerWidth < 760 ? window.innerWidth - 32 : 900;
      const h = Math.min(maxH, (maxW * 16) / 9);
      setSize({w: Math.round((h * 9) / 16), h: Math.round(h)});
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const stopAudio = useCallback(() => {
    try {
      src.current?.stop();
    } catch {}
    src.current = null;
  }, []);
  const startAudio = useCallback(
    (frame: number) => {
      stopAudio();
      const buf = bufRef.current;
      if (!buf || !musicRef.current) return;
      if (!actx.current) actx.current = new AudioContext({sampleRate: SR});
      const ctx = actx.current;
      ctx.resume();
      const s = ctx.createBufferSource();
      s.buffer = buf;
      s.connect(ctx.destination);
      s.start(0, Math.max(0, frame / FPS));
      src.current = s;
    },
    [stopAudio],
  );

  const startedRef = useRef(false);
  const prepareAudio = useCallback(async () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setAudioState('loading');
    bufRef.current = await renderScore();
    (window as unknown as {__buf?: AudioBuffer}).__buf = bufRef.current;
    setAudioState('ready');
    // bila pengguna sudah menekan play sebelum skor selesai, susul sekarang
    const p = ref.current;
    if (p && p.isPlaying()) startAudio(p.getCurrentFrame());
  }, [startAudio]);
  useEffect(() => {
    prepareAudio();
  }, [prepareAudio]);

  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    const onPlay = () => startAudio(p.getCurrentFrame());
    const onPause = () => stopAudio();
    const onSeek = () => {
      if (p.isPlaying()) startAudio(p.getCurrentFrame());
    };
    const onFrame = (e: {detail: {frame: number}}) => setCur(e.detail.frame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    p.addEventListener('ended', onPause);
    p.addEventListener('seeked', onSeek);
    p.addEventListener('frameupdate', onFrame as never);
    return () => {
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
      p.removeEventListener('ended', onPause);
      p.removeEventListener('seeked', onSeek);
      p.removeEventListener('frameupdate', onFrame as never);
    };
  }, [startAudio, stopAudio, audioState]);

  useEffect(() => {
    if (!music) stopAudio();
    else if (ref.current?.isPlaying()) startAudio(ref.current.getCurrentFrame());
  }, [music, startAudio, stopAudio]);

  useEffect(() => {
    (window as unknown as {__player?: PlayerRef | null}).__player = ref.current;
  });
  const sec = cur / FPS;
  const active = SCENES_META.findIndex((s) => sec >= s.start && sec < s.start + s.dur);
  const inputProps = useMemo(() => ({q}), [q]);

  return (
    <div className="app">
      <style>{css}</style>
      <div style={{width: size.w, height: size.h, borderRadius: 6, overflow: 'hidden', boxShadow: '0 20px 80px rgba(0,0,0,.6)', background: '#000'}}>
        <Player
          ref={ref}
          component={Main}
          inputProps={inputProps}
          durationInFrames={TOTAL_FRAMES}
          fps={FPS}
          compositionWidth={W}
          compositionHeight={H}
          style={{width: size.w, height: size.h}}
          controls
          clickToPlay
          doubleClickToFullscreen
          spaceKeyToPlayOrPause
          acknowledgeRemotionLicense
          initiallyMuted={false}
          numberOfSharedAudioTags={0}
        />
      </div>
      <div className="panel">
        <h1>RANGE</h1>
        <p className="sub">Mengapa Orang yang Menguasai Banyak Hal Bisa Lebih Unggul · 03:10 · 1080×1920 · 30 fps. Dirender langsung di browser (TypeScript + React + HTML5), tanpa MP4.</p>
        <button className={audioState === 'ready' ? 'on' : ''} onClick={prepareAudio}>
          {audioState === 'ready' ? '♪ Musik & sound design siap' : '… menyintesis musik di latar (10–60 dtk). Video bisa diputar dulu; suara menyusul otomatis.'}
        </button>
        <div className="row">
          <button className={music ? 'on' : ''} onClick={() => setMusic(!music)}>Suara {music ? 'ON' : 'OFF'}</button>
          {[0, 1, 2].map((v) => (
            <button key={v} className={q === v ? 'on' : ''} onClick={() => setQ(v)}>
              Efek {['ringan', 'sedang', 'penuh'][v]}
            </button>
          ))}
        </div>
        <div className="chips">
          {SCENES_META.map((s, i) => (
            <button key={s.id} className={active === i ? 'on' : ''} onClick={() => ref.current?.seekTo(Math.round(s.start * FPS))}>
              {String(i + 1).padStart(2, '0')} · {s.title}
            </button>
          ))}
        </div>
        <div className="kbd">Spasi = play/pause · klik layar = play/pause · efek “ringan” bila perangkat lambat</div>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
if (still !== null) {
  root.render(
    <div style={{width: W, height: H, background: '#000'}}>
      <Thumbnail component={Main} inputProps={{q: 2}} durationInFrames={TOTAL_FRAMES} fps={FPS} compositionWidth={W} compositionHeight={H} frameToDisplay={Number(still)} style={{width: W, height: H}} />
    </div>,
  );
} else {
  root.render(<App />);
}
