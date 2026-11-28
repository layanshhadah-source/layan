import type { CSSProperties } from 'react';

interface ConfettiBurstProps {
  burstKey: number;
}

interface ParticleConfig {
  id: number;
  color: string;
  shape: 'star' | 'rect' | 'circle';
  txMid: string;
  tyMid: string;
  txEnd: string;
  tyEnd: string;
  delay: string;
  size: number;
}

const PARTICLES: ParticleConfig[] = [
  { id: 1, color: '#FACC15', shape: 'star', txMid: '-64px', tyMid: '-58px', txEnd: '-115px', tyEnd: '18px', delay: '0ms', size: 18 },
  { id: 2, color: '#7C3AED', shape: 'rect', txMid: '-36px', tyMid: '-76px', txEnd: '-78px', tyEnd: '-10px', delay: '30ms', size: 11 },
  { id: 3, color: '#06B6D4', shape: 'star', txMid: '-12px', tyMid: '-86px', txEnd: '-28px', tyEnd: '-22px', delay: '15ms', size: 16 },
  { id: 4, color: '#F59E0B', shape: 'circle', txMid: '16px', tyMid: '-84px', txEnd: '36px', tyEnd: '-16px', delay: '45ms', size: 10 },
  { id: 5, color: '#14B8A6', shape: 'rect', txMid: '42px', tyMid: '-72px', txEnd: '86px', tyEnd: '-6px', delay: '20ms', size: 12 },
  { id: 6, color: '#FACC15', shape: 'star', txMid: '68px', tyMid: '-54px', txEnd: '122px', tyEnd: '24px', delay: '55ms', size: 19 },
  { id: 7, color: '#EC4899', shape: 'circle', txMid: '-82px', tyMid: '-28px', txEnd: '-136px', tyEnd: '46px', delay: '40ms', size: 9 },
  { id: 8, color: '#8B5CF6', shape: 'star', txMid: '84px', tyMid: '-26px', txEnd: '138px', tyEnd: '48px', delay: '35ms', size: 15 },
  { id: 9, color: '#06B6D4', shape: 'rect', txMid: '-48px', tyMid: '-42px', txEnd: '-92px', tyEnd: '38px', delay: '60ms', size: 10 },
  { id: 10, color: '#F59E0B', shape: 'star', txMid: '46px', tyMid: '-44px', txEnd: '94px', tyEnd: '34px', delay: '25ms', size: 16 },
  { id: 11, color: '#7C3AED', shape: 'circle', txMid: '-24px', tyMid: '-66px', txEnd: '-44px', tyEnd: '26px', delay: '50ms', size: 9 },
  { id: 12, color: '#14B8A6', shape: 'star', txMid: '24px', tyMid: '-68px', txEnd: '48px', tyEnd: '22px', delay: '10ms', size: 17 },
];

export function ConfettiBurst({ burstKey }: ConfettiBurstProps) {
  if (burstKey === 0) return null;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-1/3 z-50 flex items-center justify-center overflow-visible"
    >
      <div className="relative w-4 h-4">
        {PARTICLES.map((p) => {
          const style = {
            '--tx-mid': p.txMid,
            '--ty-mid': p.tyMid,
            '--tx-end': p.txEnd,
            '--ty-end': p.tyEnd,
            animationDelay: p.delay,
          } as CSSProperties;

          if (p.shape === 'star') {
            return (
              <svg
                key={p.id}
                width={p.size}
                height={p.size}
                viewBox="0 0 24 24"
                fill={p.color}
                style={style}
                className="animate-confetti-piece absolute top-0 left-0"
              >
                <path d="M12 2l2.7 6.6L22 9.2l-5.5 4.7 1.7 7.1L12 17.3 5.8 21l1.7-7.1L2 9.2l7.3-.6L12 2z" />
              </svg>
            );
          }

          if (p.shape === 'circle') {
            return (
              <span
                key={p.id}
                style={{
                  ...style,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                }}
                className="animate-confetti-piece absolute top-0 left-0 rounded-full"
              />
            );
          }

          return (
            <span
              key={p.id}
              style={{
                ...style,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 0.58)}px`,
                backgroundColor: p.color,
              }}
              className="animate-confetti-piece absolute top-0 left-0 rounded-xs"
            />
          );
        })}
      </div>
    </div>
  );
}
