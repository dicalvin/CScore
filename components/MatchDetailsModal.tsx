
import React from 'react';
import { Match } from '../types';

interface MatchDetailsModalProps {
  match: Match;
  onClose: () => void;
}

const MatchDetailsModal: React.FC<MatchDetailsModalProps> = ({ match, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl max-h-[90vh] glass-card rounded-3xl overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="sticky top-0 z-10 p-6 flex items-center justify-between border-b border-white/5 bg-slate-900/80 backdrop-blur-md">
            <div className="flex items-center gap-3">
                <img src={match.league.logo} alt={match.league.name} className="w-6 h-6 object-contain" />
                <h2 className="text-sm font-bold tracking-widest text-blue-500 uppercase">{match.league.name}</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        <div className="p-8">
            <div className="flex flex-col items-center mb-12">
                <div className="flex items-center justify-between w-full max-w-2xl">
                    <div className="flex flex-col items-center gap-4 w-1/3">
                        <div className="w-24 h-24 p-4 glass-card rounded-3xl flex items-center justify-center">
                            <img src={match.teams.home.logo} alt={match.teams.home.name} className="max-w-full max-h-full object-contain" />
                        </div>
                        <h3 className="text-lg font-bold text-center leading-tight text-slate-100">{match.teams.home.name}</h3>
                    </div>

                    <div className="flex flex-col items-center w-1/3">
                        <div className="text-6xl font-serif font-black tracking-tighter mb-2 flex items-center gap-4 text-white">
                            <span>{match.goals.home ?? 0}</span>
                            <span className="text-blue-600/30 font-light">—</span>
                            <span>{match.goals.away ?? 0}</span>
                        </div>
                        <div className="px-4 py-1.5 rounded-full bg-blue-900/20 border border-blue-500/30 text-blue-400 text-xs font-black uppercase tracking-widest text-center">
                            {match.fixture.status.elapsed}' • {match.fixture.status.long}
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-4 w-1/3">
                        <div className="w-24 h-24 p-4 glass-card rounded-3xl flex items-center justify-center">
                            <img src={match.teams.away.logo} alt={match.teams.away.name} className="max-w-full max-h-full object-contain" />
                        </div>
                        <h3 className="text-lg font-bold text-center leading-tight text-slate-100">{match.teams.away.name}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-widest">Venue</p>
                    <p className="text-sm font-semibold truncate text-slate-200">{match.fixture.venue.name || 'N/A'}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-widest">Referee</p>
                    <p className="text-sm font-semibold truncate text-slate-200">{match.fixture.referee || 'N/A'}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-widest">Half-Time</p>
                    <p className="text-sm font-semibold text-slate-200">{match.score.halftime.home ?? 0} - {match.score.halftime.away ?? 0}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-widest">City</p>
                    <p className="text-sm font-semibold truncate text-slate-200">{match.fixture.venue.city || 'N/A'}</p>
                </div>
            </div>

            <div className="mt-12 p-6 rounded-2xl border border-blue-900/30 bg-blue-900/5">
              <h4 className="text-sm font-black uppercase tracking-[0.3em] text-blue-500 mb-4">C-Score Protocol</h4>
              <div className="space-y-3">
                 <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Full Time Data</span>
                   <span className="font-bold text-slate-200">{match.score.fulltime.home ?? 0} - {match.score.fulltime.away ?? 0}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Official Season</span>
                   <span className="font-bold text-slate-200">{match.league.season}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Stage/Round</span>
                   <span className="font-bold text-slate-200">{match.league.round}</span>
                 </div>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MatchDetailsModal;
