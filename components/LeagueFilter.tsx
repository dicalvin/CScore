
import React from 'react';
import { LEAGUES_CONFIG } from '../constants';

interface LeagueFilterProps {
  activeLeagueId: number | null;
  onSelect: (id: number | null) => void;
}

const LeagueFilter: React.FC<LeagueFilterProps> = ({ activeLeagueId, onSelect }) => {
  return (
    <div className="flex items-center gap-4 overflow-x-auto pb-6 pt-2 no-scrollbar">
      <button
        onClick={() => onSelect(null)}
        className={`px-6 py-2 rounded-full whitespace-nowrap transition-all duration-300 text-sm font-semibold border ${
          activeLeagueId === null 
            ? 'bg-blue-600/30 border-blue-500 text-blue-100 shadow-[0_0_20px_rgba(37,99,235,0.2)]' 
            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
        }`}
      >
        All Today
      </button>
      {LEAGUES_CONFIG.map((league) => (
        <button
          key={league.id}
          onClick={() => onSelect(league.id)}
          className={`flex items-center gap-3 px-5 py-2 rounded-full whitespace-nowrap transition-all duration-300 text-sm font-semibold border ${
            activeLeagueId === league.id 
              ? 'bg-blue-600/30 border-blue-500 text-blue-100 shadow-[0_0_20px_rgba(37,99,235,0.2)]' 
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
          }`}
        >
          <img src={league.logo} alt={league.name} className="w-5 h-5 object-contain" />
          {league.name}
        </button>
      ))}
    </div>
  );
};

export default LeagueFilter;
