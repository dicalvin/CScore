
import React from 'react';
import { Match } from '../types';

interface MatchCardProps {
  match: Match;
  onClick: (match: Match) => void;
  isAlert?: boolean;
  size?: 'normal' | 'large' | 'compact';
}

const MatchCard: React.FC<MatchCardProps> = ({ match, onClick, isAlert, size = 'normal' }) => {
  const isLive = ['1H', '2H', 'HT', 'ET', 'P', 'BT'].includes(match.fixture.status.short);
  const isFinished = match.fixture.status.short === 'FT';

  if (size === 'compact') {
    return (
      <div 
        onClick={() => onClick(match)}
        className={`glass-card rounded-xl p-3 cursor-pointer hover:border-blue-500/50 transition-all duration-300 group relative overflow-hidden flex flex-col justify-between h-full border-l-4 ${isAlert ? 'goal-blink' : 'border-l-blue-600/30'}`}
      >
        <div className="flex justify-between items-center mb-2 border-b border-white/5 pb-1">
           <span className="text-[9px] font-bold text-slate-500 uppercase truncate max-w-[60%] tracking-widest">{match.league.name}</span>
           {isLive ? (
             <span className="text-[9px] font-black text-cyan-400 animate-pulse">{match.fixture.status.elapsed}'</span>
           ) : (
             <span className="text-[9px] font-bold text-slate-600">{match.fixture.status.short}</span>
           )}
        </div>
        
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <img src={match.teams.home.logo} alt="" className="w-4 h-4 object-contain" />
              <span className="text-[11px] font-bold truncate text-slate-200">{match.teams.home.name}</span>
            </div>
            <span className={`text-[11px] font-black ${match.goals.home !== null ? 'text-white' : 'text-slate-700'}`}>{match.goals.home ?? '-'}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <img src={match.teams.away.logo} alt="" className="w-4 h-4 object-contain" />
              <span className="text-[11px] font-bold truncate text-slate-200">{match.teams.away.name}</span>
            </div>
            <span className={`text-[11px] font-black ${match.goals.away !== null ? 'text-white' : 'text-slate-700'}`}>{match.goals.away ?? '-'}</span>
          </div>
        </div>

        {isAlert && (
          <div className="absolute inset-0 bg-cyan-500/10 pointer-events-none" />
        )}
      </div>
    );
  }

  return (
    <div 
      onClick={() => onClick(match)}
      className={`glass-card rounded-2xl p-4 cursor-pointer hover:border-blue-400/50 transition-all duration-300 group relative overflow-hidden ${isAlert ? 'goal-blink' : ''} ${size === 'large' ? 'p-8 border-2' : ''}`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-900/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-800/20 transition-all"></div>
      
      {isAlert && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-cyan-500 text-black px-4 py-1 rounded-b-xl text-[10px] font-black uppercase tracking-widest z-20 shadow-xl">
          Goal Alert
        </div>
      )}

      <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
        <div className="flex items-center gap-2">
          <img src={match.league.logo} alt={match.league.name} className="w-4 h-4 object-contain" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{match.league.name}</span>
        </div>
        <div className="flex items-center gap-2">
          {isLive && (
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span className="text-[10px] font-bold text-cyan-400">{match.fixture.status.elapsed}'</span>
            </div>
          )}
          {!isLive && !isFinished && (
            <span className="text-[10px] font-bold text-slate-500">
              {new Date(match.fixture.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          {isFinished && <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Finished</span>}
        </div>
      </div>

      <div className={`grid grid-cols-3 items-center gap-2 ${size === 'large' ? 'gap-6 py-4' : ''}`}>
        <div className="flex flex-col items-center text-center gap-2">
          <div className={`${size === 'large' ? 'w-24 h-24' : 'w-12 h-12'} flex items-center justify-center p-2 rounded-xl bg-slate-900/50 group-hover:scale-110 transition-transform`}>
            <img src={match.teams.home.logo} alt={match.teams.home.name} className="max-w-full max-h-full object-contain" />
          </div>
          <span className={`${size === 'large' ? 'text-xl' : 'text-sm'} font-bold truncate w-full text-slate-100`}>{match.teams.home.name}</span>
        </div>

        <div className="flex flex-col items-center justify-center">
            <div className={`${size === 'large' ? 'text-7xl' : 'text-3xl'} font-bold flex items-center gap-3`}>
                <span className={match.goals.home === null ? 'text-slate-800' : 'text-white'}>
                    {match.goals.home ?? '-'}
                </span>
                <span className="text-blue-500/30 text-xl font-serif tracking-tighter">—</span>
                <span className={match.goals.away === null ? 'text-slate-800' : 'text-white'}>
                    {match.goals.away ?? '-'}
                </span>
            </div>
            <span className="text-[10px] text-blue-500/60 mt-1 uppercase tracking-[0.2em] font-black">Live Pulse</span>
        </div>

        <div className="flex flex-col items-center text-center gap-2">
          <div className={`${size === 'large' ? 'w-24 h-24' : 'w-12 h-12'} flex items-center justify-center p-2 rounded-xl bg-slate-900/50 group-hover:scale-110 transition-transform`}>
            <img src={match.teams.away.logo} alt={match.teams.away.name} className="max-w-full max-h-full object-contain" />
          </div>
          <span className={`${size === 'large' ? 'text-xl' : 'text-sm'} font-bold truncate w-full text-slate-100`}>{match.teams.away.name}</span>
        </div>
      </div>
    </div>
  );
};

export default MatchCard;
