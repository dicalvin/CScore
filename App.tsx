
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Match } from './types';
import { fetchLiveMatches, fetchAllTodayFixtures, fetchNextLeagueFixtures } from './services/footballApi';
import MatchCard from './components/MatchCard';
import LeagueFilter from './components/LeagueFilter';
import MatchDetailsModal from './components/MatchDetailsModal';
import { LEAGUES_CONFIG } from './constants';

const GOAL_ALERT_DURATION = 30000; // 30 seconds

const App: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [leagueMatches, setLeagueMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeLeagueId, setActiveLeagueId] = useState<number | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [goalAlerts, setGoalAlerts] = useState<Record<number, number>>({});
  const [isConferenceMode, setIsConferenceMode] = useState(false);
  const [conferenceLeagueId, setConferenceLeagueId] = useState<number | null>(null);
  
  const prevScores = useRef<Record<number, { home: number | null; away: number | null }>>({});

  // Priority Sorting Logic
  const priorityOrder = [39, 140, 78, 135, 61, 2, 3]; 

  const loadData = useCallback(async () => {
    try {
      const live = await fetchLiveMatches();
      const today = await fetchAllTodayFixtures();
      
      const liveIds = new Set(live.map(m => m.fixture.id));
      const combined = [...live, ...today.filter(m => !liveIds.has(m.fixture.id))];
      
      const sorted = combined.sort((a, b) => {
        const idxA = priorityOrder.indexOf(a.league.id);
        const idxB = priorityOrder.indexOf(b.league.id);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return a.league.id - b.league.id;
      });

      // Goal Alert Detection
      const newAlerts = { ...goalAlerts };
      let hasNewGoal = false;

      sorted.forEach(match => {
        const prev = prevScores.current[match.fixture.id];
        if (prev) {
          const homeChanged = match.goals.home !== null && prev.home !== null && match.goals.home > prev.home;
          const awayChanged = match.goals.away !== null && prev.away !== null && match.goals.away > prev.away;
          
          if (homeChanged || awayChanged) {
            newAlerts[match.fixture.id] = Date.now();
            hasNewGoal = true;
          }
        }
        prevScores.current[match.fixture.id] = { home: match.goals.home, away: match.goals.away };
      });

      if (hasNewGoal) setGoalAlerts(newAlerts);
      setMatches(sorted);
    } catch (err) {
      console.error("Failed to load matches", err);
    } finally {
      if (!activeLeagueId) setLoading(false);
    }
  }, [goalAlerts, activeLeagueId]);

  const loadLeagueData = useCallback(async (id: number) => {
    setLoading(true);
    try {
        const nextFixtures = await fetchNextLeagueFixtures(id);
        setLeagueMatches(nextFixtures);
    } catch (err) {
        console.error("Failed to load league fixtures", err);
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); 
    return () => clearInterval(interval);
  }, [loadData]);

  useEffect(() => {
    if (activeLeagueId) {
        loadLeagueData(activeLeagueId);
    } else {
        setLeagueMatches([]);
    }
  }, [activeLeagueId, loadLeagueData]);

  useEffect(() => {
    const cleaner = setInterval(() => {
      const now = Date.now();
      setGoalAlerts(prev => {
        const next = { ...prev };
        let changed = false;
        Object.entries(next).forEach(([id, time]) => {
          if (now - (time as number) > GOAL_ALERT_DURATION) {
            delete next[parseInt(id)];
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }, 5000);
    return () => clearInterval(cleaner);
  }, []);

  const displayedMatches = activeLeagueId ? leagueMatches : matches;

  const liveMatches = displayedMatches.filter(m => ['1H', '2H', 'HT', 'ET', 'P', 'BT'].includes(m.fixture.status.short));
  const upcomingMatches = displayedMatches.filter(m => m.fixture.status.short === 'NS' || m.fixture.status.short === 'TBD');
  const finishedMatches = displayedMatches.filter(m => m.fixture.status.short === 'FT' || m.fixture.status.short === 'AET' || m.fixture.status.short === 'PEN');

  const selectedLeague = LEAGUES_CONFIG.find(l => l.id === activeLeagueId);

  // Filter conference matches by chosen league
  const conferenceMatches = conferenceLeagueId 
    ? matches.filter(m => m.league.id === conferenceLeagueId)
    : matches.filter(m => ['1H', '2H', 'HT', 'ET', 'P', 'BT'].includes(m.fixture.status.short));

  return (
    <div className={`min-h-screen pb-20 transition-all duration-700 ${isConferenceMode ? 'bg-[#020410]' : 'bg-[#020617]'}`}>
      {/* Navigation */}
      <nav className={`sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 transition-transform ${isConferenceMode ? '-translate-y-full h-0' : 'h-20'}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 blue-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-900/30">
              <span className="text-xl font-serif font-black">C</span>
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold tracking-tight">C-Score</h1>
              <p className="text-[10px] text-blue-500 font-bold uppercase tracking-[0.2em] leading-none">Intelligence. Alerts. LIVE.</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
            <button 
              onClick={() => setIsConferenceMode(true)}
              className="px-4 py-2 rounded-lg bg-blue-900/20 text-blue-400 hover:bg-blue-900/40 transition-all flex items-center gap-2 border border-blue-500/20"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6a1 1 0 011-1h2z" /></svg>
              Conference Center
            </button>
          </div>
        </div>
      </nav>

      {/* Conference Mode Big Screen */}
      {isConferenceMode && (
        <div className="fixed inset-0 z-50 bg-[#020410] overflow-y-auto animate-in fade-in slide-in-from-bottom duration-500 flex flex-col">
          <header className="p-4 md:p-6 flex flex-col md:flex-row items-center justify-between border-b border-blue-500/10 bg-slate-950/90 backdrop-blur-md sticky top-0 z-20 gap-4">
            <div className="flex items-center gap-6">
              <div className="flex flex-col">
                <div className="text-2xl font-serif font-black text-white tracking-tighter">C-SCORE <span className="text-blue-500">CONFERENCE</span></div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Multi-League Intelligence Stream</div>
              </div>
              
              <div className="h-10 w-px bg-white/10 hidden lg:block" />
              
              {/* League Focus Dropdown */}
              <div className="relative group">
                <label className="text-[10px] text-blue-500/60 uppercase font-black tracking-widest absolute -top-3 left-2 bg-slate-950 px-2 z-10">League Focus</label>
                <select 
                  value={conferenceLeagueId || ""}
                  onChange={(e) => setConferenceLeagueId(e.target.value ? parseInt(e.target.value) : null)}
                  className="bg-slate-900 border border-white/10 text-slate-200 text-xs font-bold rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-all appearance-none pr-10 min-w-[200px]"
                >
                  <option value="">All Live Matches</option>
                  {LEAGUES_CONFIG.map(l => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
            
            <button onClick={() => setIsConferenceMode(false)} className="px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold tracking-widest uppercase text-xs transition-all border border-white/10 flex items-center gap-3">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              Exit Dashboard
            </button>
          </header>
          
          <main className="flex-1 p-4 md:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {conferenceMatches.length > 0 ? (
                conferenceMatches.slice(0, 18).map(match => (
                  <MatchCard 
                    key={match.fixture.id} 
                    match={match} 
                    size="compact" 
                    onClick={setSelectedMatch} 
                    isAlert={!!goalAlerts[match.fixture.id]} 
                  />
                ))
              ) : (
                <div className="col-span-full py-40 flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full bg-blue-900/10 flex items-center justify-center mb-6 animate-pulse border border-blue-500/20">
                    <svg className="w-12 h-12 text-blue-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>
                  <h2 className="text-3xl font-serif font-black text-slate-800 mb-2 uppercase tracking-tight">System Idle</h2>
                  <p className="text-slate-600 text-lg tracking-widest uppercase font-bold text-center max-w-md">No live matches detected for the selected protocol.</p>
                </div>
              )}
            </div>
            {conferenceMatches.length > 18 && (
              <div className="text-center mt-12">
                <div className="inline-block px-6 py-2 rounded-full border border-white/5 bg-white/5 text-slate-500 text-[10px] uppercase font-black tracking-[0.4em]">
                  Display Limit: 18 Active Signals
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* Main Content (Dashboard) */}
      {!isConferenceMode && (
        <main className="max-w-7xl mx-auto px-6 py-10">
          <header className="mb-12 relative">
              <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />
              <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-white">
                {activeLeagueId ? `${selectedLeague?.name}` : 'C-Score Intelligence'}
              </h2>
              <p className="text-slate-500 max-w-2xl text-lg leading-relaxed">
                {activeLeagueId 
                  ? `Forthcoming fixtures and recent results from ${selectedLeague?.name}.` 
                  : `Real-time football intelligence for today's global elite fixtures.`}
              </p>
          </header>

          <LeagueFilter activeLeagueId={activeLeagueId} onSelect={setActiveLeagueId} />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 glass-card rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-12 mt-8">
              {liveMatches.length > 0 && (
                <section>
                  <div className="flex items-center gap-3 mb-6">
                      <div className="flex items-center justify-center px-4 py-1.5 bg-blue-600/10 border border-blue-500/40 rounded-full">
                          <span className="relative flex h-2 w-2 mr-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                          </span>
                          <span className="text-xs font-black uppercase text-cyan-400 tracking-[0.2em]">Signal: Active</span>
                      </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {liveMatches.map(match => (
                      <MatchCard key={match.fixture.id} match={match} onClick={setSelectedMatch} isAlert={!!goalAlerts[match.fixture.id]} />
                    ))}
                  </div>
                </section>
              )}

              {upcomingMatches.length > 0 && (
                <section>
                  <h3 className="text-xl font-serif font-bold text-white mb-6 flex items-center gap-3">
                      <span className="w-10 h-[2px] bg-blue-600/40 rounded-full"></span>
                      {activeLeagueId ? 'Scheduled Protocol' : 'Upcoming Today'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {upcomingMatches.map(match => (
                      <MatchCard key={match.fixture.id} match={match} onClick={setSelectedMatch} />
                    ))}
                  </div>
                </section>
              )}

              {finishedMatches.length > 0 && (
                <section>
                  <h3 className="text-xl font-serif font-bold text-white mb-6 flex items-center gap-3">
                      <span className="w-10 h-[2px] bg-blue-600/40 rounded-full"></span>
                      Historical Record
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {finishedMatches.map(match => (
                      <MatchCard key={match.fixture.id} match={match} onClick={setSelectedMatch} />
                    ))}
                  </div>
                </section>
              )}

              {!loading && displayedMatches.length === 0 && (
                <div className="flex flex-col items-center justify-center py-32 text-center">
                  <div className="w-20 h-20 glass-card rounded-3xl flex items-center justify-center mb-6 text-slate-700 border border-white/5">
                      <svg className="w-10 h-10 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                  </div>
                  <h3 className="text-2xl font-serif font-bold mb-2 text-slate-400 tracking-tight">No Active Signals</h3>
                  <p className="text-slate-600 max-w-sm font-medium">There are no matches currently scheduled for this selection in the current protocol window.</p>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {selectedMatch && (
        <MatchDetailsModal 
          match={selectedMatch} 
          onClose={() => setSelectedMatch(null)} 
        />
      )}

      <footer className="mt-20 border-t border-white/5 py-16 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="text-center md:text-left">
                <div className="text-3xl font-serif font-black mb-2 text-white tracking-tighter">C-SCORE</div>
                <p className="text-slate-500 text-sm max-w-xs font-medium">Advanced Global Sports Intelligence Engine. Distributed under premium protocol.</p>
            </div>
            <div className="flex flex-col items-center md:items-end gap-3">
                <span className="text-[10px] font-black text-blue-900 uppercase tracking-[0.5em] px-4 py-1 border border-blue-900/30 rounded-full">Precision • Global • Elite</span>
                <p className="text-[10px] text-slate-600 text-center md:text-right font-bold uppercase tracking-widest">CDR &copy; 2024 • All Intelligence Reserved</p>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
