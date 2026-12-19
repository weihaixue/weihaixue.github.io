import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import {
  loadPhotoCollection,
  resolveVisiblePhotos,
  type LoadedPhoto,
  type PhotoCollection,
} from '../utils/photoManager';
import { GardenScene } from './GardenScene';
import { JourneyCamera, type JourneyPhase } from './JourneyCamera';
import { RoomScene } from './RoomScene';
import { Universe } from './Universe';
import './journey.css';

const PORTFOLIO_URL = 'https://weihaixue.github.io/museum/';
const HOME_URL = 'https://weihaixue.github.io/';
const GITHUB_URL = 'https://github.com/weihaixue/weihaixue.github.io';

const WARP_MS = 1800;
const WALK_MS = 17000;
const ROOM_MS = 10000;

const PHASE_HINT: Record<JourneyPhase, { eyebrow: string; title: string; body: string }> = {
  star: {
    eyebrow: '每个人都有一个小宇宙',
    title: '欢迎光临我的小宇宙',
    body: '轻触星光，进去坐坐',
  },
  warp: {
    eyebrow: '正在穿过星尘',
    title: '',
    body: '',
  },
  garden: {
    eyebrow: '你到了',
    title: '沿着小路，走到我的小屋',
    body: '发光箭头会带你回家',
  },
  room: {
    eyebrow: '这是我的书桌',
    title: '毛毡板上是日子，杯子里是热气',
    body: '那张纸是我的简历 —— 点它，去看我的作品集',
  },
};

export const JourneyApp: React.FC = () => {
  const [phase, setPhase] = useState<JourneyPhase>(() => {
    const act = new URLSearchParams(window.location.search).get('act');
    return act === 'warp' || act === 'garden' || act === 'room' ? act : 'star';
  });
  const [wallPhotos, setWallPhotos] = useState<LoadedPhoto[]>([]);

  // Real photos from public/photos/wall (placeholder-generated ones are ignored for the felt board)
  useEffect(() => {
    let alive = true;
    let col: PhotoCollection | null = null;
    loadPhotoCollection().then((c) => {
      if (!alive) {
        c.dispose();
        return;
      }
      col = c;
      const visible = resolveVisiblePhotos(c.wall, false, 7).filter((p) => !p.isPlaceholder);
      setWallPhotos(visible.slice(0, 7));
    });
    return () => {
      alive = false;
      col?.dispose();
    };
  }, []);
  const [walkPct, setWalkPct] = useState(0);
  const progress = useRef(0);
  const skipRef = useRef(false);

  const lowPower = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 820 || (navigator.hardwareConcurrency ?? 8) <= 4;
  }, []);

  const enterRoom = useCallback(() => {
    skipRef.current = false;
    progress.current = 1;
    setPhase('room');
  }, []);

  const enterWarp = useCallback(() => {
    progress.current = 0;
    setPhase('warp');
  }, []);

  const openPortfolio = useCallback(() => {
    window.open(PORTFOLIO_URL, '_blank', 'noopener,noreferrer');
  }, []);

  const restart = useCallback(() => {
    progress.current = 0;
    setWalkPct(0);
    setPhase('star');
  }, []);

  // Single requestAnimationFrame timeline that drives every act
  useEffect(() => {
    progress.current = 0;
    skipRef.current = false;
    if (phase === 'star') return;

    let raf = 0;
    let start = performance.now();
    let lastPct = -1;

    const duration = phase === 'warp' ? WARP_MS : phase === 'garden' ? WALK_MS : ROOM_MS;

    const tick = (now: number) => {
      if (skipRef.current) {
        start = now - duration;
        skipRef.current = false;
      }
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);
      progress.current = p;

      if (phase === 'garden') {
        const pct = Math.round(p * 100);
        if (pct !== lastPct) {
          lastPct = pct;
          setWalkPct(pct);
        }
        // Freeze the camera at the door for a beat before entering
        if (elapsed >= duration) {
          setPhase('room');
          return;
        }
      } else if (phase === 'warp' && elapsed >= duration) {
        setPhase('garden');
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const isSpace = phase === 'star' || phase === 'warp';
  const hint = PHASE_HINT[phase];

  return (
    <div className={`j-root j-root--${isSpace ? 'space' : 'earth'}`}>
      <Canvas
        shadows
        dpr={lowPower ? [1, 1.4] : [1, 1.85]}
        camera={{ fov: 39, near: 0.1, far: 400, position: [0, 0.4, 7.4] }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = !isSpace;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        {isSpace && <Universe onEnter={enterWarp} lowPower={lowPower} />}
        {phase === 'garden' && <GardenScene onEnterRoom={enterRoom} lowPower={lowPower} />}
        {phase === 'room' && <RoomScene onOpenPortfolio={openPortfolio} lowPower={lowPower} photos={wallPhotos} />}

        <JourneyCamera phase={phase} progress={progress} />

        <EffectComposer key={isSpace ? 'space' : 'earth'} multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={isSpace ? 0.7 : 1.06}
            luminanceSmoothing={0.3}
            intensity={isSpace ? 0.75 : 0.32}
            levels={isSpace ? 6 : 4}
          />
          <Vignette eskil={false} offset={isSpace ? 0.2 : 0.3} darkness={isSpace ? 0.55 : 0.3} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>

      {/* Cinematic scene-change flash / fade-in */}
      <div key={phase} className={`j-flash j-flash--${phase}`} />

      <div className={`j-ui ${isSpace ? 'j-ui--space' : 'j-ui--earth'}`}>
        <div className="j-scrim" />
        <header className="j-brand">
          <span className="j-brand__mark">✦</span>
          <span className="j-brand__text">我的小宇宙</span>
        </header>

        <nav className={`j-nav j-nav--${isSpace ? 'space' : 'earth'}`}>
          <a className="j-nav__link" href={HOME_URL}>
            博客首页
          </a>
          <a className="j-nav__link" href={PORTFOLIO_URL}>
            收藏馆
          </a>
          <a className="j-nav__link j-nav__link--gh" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            <svg className="j-nav__icon" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
              />
            </svg>
            GitHub
          </a>
        </nav>

        <div className={`j-hint j-hint--${phase}`}>
          {hint.eyebrow && <p className="j-hint__eyebrow">{hint.eyebrow}</p>}
          {hint.title && <h1 className="j-hint__title">{hint.title}</h1>}
          {hint.body && <p className="j-hint__body">{hint.body}</p>}

          {phase === 'star' && (
            <button className="j-btn j-btn--primary" onClick={enterWarp}>
              点亮我的星
            </button>
          )}

          {phase === 'garden' && (
            <div className="j-walk">
              <div className="j-walk__bar">
                <div className="j-walk__fill" style={{ width: `${walkPct}%` }} />
              </div>
              <button className="j-btn" onClick={enterRoom}>
                直接进屋
              </button>
            </div>
          )}

          {phase === 'room' && (
            <div className="j-room-actions">
              <button className="j-btn j-btn--primary" onClick={openPortfolio}>
                打开作品集 ↗
              </button>
              <button className="j-btn" onClick={restart}>
                再看一次星空
              </button>
            </div>
          )}
        </div>

        <p className="j-foot">{isSpace ? '你的光，比你以为的更亮' : '魏海雪 · 2026'}</p>
      </div>
    </div>
  );
};

export default JourneyApp;
