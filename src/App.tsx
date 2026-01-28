import { useState, useEffect } from 'react';
import './App.css';
import type { Daughter, Strike, BehaviorType, WeekData } from './types';
import { BEHAVIOR_LABELS, BEHAVIOR_EMOJIS, MAX_STRIKES } from './types';

const STORAGE_KEY = 'costa-reward-tracker';

function getWeekStart(): string {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().split('T')[0];
}

function createDefaultDaughters(): Daughter[] {
  return [
    { id: '1', name: 'Daughter 1', strikes: [], emoji: '👧' },
    { id: '2', name: 'Daughter 2', strikes: [], emoji: '👧' },
  ];
}

function loadData(): WeekData {
  const stored = localStorage.getItem(STORAGE_KEY);
  const currentWeekStart = getWeekStart();

  if (stored) {
    const data: WeekData = JSON.parse(stored);
    if (data.weekStart === currentWeekStart) {
      return data;
    }
  }

  return {
    weekStart: currentWeekStart,
    daughters: createDefaultDaughters(),
  };
}

function saveData(data: WeekData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function App() {
  const [weekData, setWeekData] = useState<WeekData>(loadData);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');

  useEffect(() => {
    saveData(weekData);
  }, [weekData]);

  const addStrike = (daughterId: string, behavior: BehaviorType) => {
    setWeekData(prev => ({
      ...prev,
      daughters: prev.daughters.map(d => {
        if (d.id === daughterId && d.strikes.length < MAX_STRIKES) {
          const newStrike: Strike = {
            id: crypto.randomUUID(),
            behavior,
            timestamp: new Date(),
          };
          return { ...d, strikes: [...d.strikes, newStrike] };
        }
        return d;
      }),
    }));
  };

  const removeStrike = (daughterId: string, strikeId: string) => {
    setWeekData(prev => ({
      ...prev,
      daughters: prev.daughters.map(d => {
        if (d.id === daughterId) {
          return { ...d, strikes: d.strikes.filter(s => s.id !== strikeId) };
        }
        return d;
      }),
    }));
  };

  const resetWeek = () => {
    if (confirm('Are you sure you want to reset the week? This will clear all strikes.')) {
      setWeekData({
        weekStart: getWeekStart(),
        daughters: weekData.daughters.map(d => ({ ...d, strikes: [] })),
      });
    }
  };

  const startEditingName = (daughter: Daughter) => {
    setEditingName(daughter.id);
    setTempName(daughter.name);
  };

  const saveName = (daughterId: string) => {
    if (tempName.trim()) {
      setWeekData(prev => ({
        ...prev,
        daughters: prev.daughters.map(d =>
          d.id === daughterId ? { ...d, name: tempName.trim() } : d
        ),
      }));
    }
    setEditingName(null);
    setTempName('');
  };

  const getRewardStatus = (daughter: Daughter) => {
    const strikesLeft = MAX_STRIKES - daughter.strikes.length;
    if (strikesLeft <= 0) {
      return { eligible: false, message: 'No Costa this week!', class: 'status-lost' };
    }
    if (strikesLeft === 1) {
      return { eligible: true, message: 'Last chance! 1 strike left', class: 'status-warning' };
    }
    return { eligible: true, message: `Costa earned! ${strikesLeft} strikes left`, class: 'status-good' };
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Costa Reward Tracker</h1>
        <p className="subtitle">Be good, get Costa!</p>
      </header>

      <div className="dashboard">
        {weekData.daughters.map(daughter => {
          const status = getRewardStatus(daughter);
          return (
            <div key={daughter.id} className={`daughter-card ${status.class}`}>
              <div className="daughter-header">
                <span className="daughter-emoji">{daughter.emoji}</span>
                {editingName === daughter.id ? (
                  <div className="name-edit">
                    <input
                      type="text"
                      value={tempName}
                      onChange={e => setTempName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && saveName(daughter.id)}
                      autoFocus
                    />
                    <button onClick={() => saveName(daughter.id)} className="save-btn">Save</button>
                  </div>
                ) : (
                  <h2 onClick={() => startEditingName(daughter)} className="daughter-name">
                    {daughter.name}
                    <span className="edit-hint">click to edit</span>
                  </h2>
                )}
              </div>

              <div className={`reward-status ${status.class}`}>
                <span className="costa-icon">{status.eligible ? '☕' : '🚫'}</span>
                <span>{status.message}</span>
              </div>

              <div className="strikes-display">
                <h3>Strikes: {daughter.strikes.length}/{MAX_STRIKES}</h3>
                <div className="strike-indicators">
                  {[...Array(MAX_STRIKES)].map((_, i) => (
                    <span
                      key={i}
                      className={`strike-dot ${i < daughter.strikes.length ? 'active' : ''}`}
                    >
                      {i < daughter.strikes.length ? '❌' : '⭕'}
                    </span>
                  ))}
                </div>
              </div>

              {daughter.strikes.length > 0 && (
                <div className="strike-list">
                  <h4>Strike History:</h4>
                  {daughter.strikes.map(strike => (
                    <div key={strike.id} className="strike-item">
                      <span>{BEHAVIOR_EMOJIS[strike.behavior]} {BEHAVIOR_LABELS[strike.behavior]}</span>
                      <button
                        onClick={() => removeStrike(daughter.id, strike.id)}
                        className="remove-strike-btn"
                        title="Remove strike"
                      >
                        Undo
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {daughter.strikes.length < MAX_STRIKES && (
                <div className="behavior-buttons">
                  <h4>Add Strike:</h4>
                  <div className="button-group">
                    {(Object.keys(BEHAVIOR_LABELS) as BehaviorType[]).map(behavior => (
                      <button
                        key={behavior}
                        onClick={() => addStrike(daughter.id, behavior)}
                        className="behavior-btn"
                      >
                        {BEHAVIOR_EMOJIS[behavior]} {BEHAVIOR_LABELS[behavior]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <footer className="footer">
        <button onClick={resetWeek} className="reset-btn">
          Reset Week
        </button>
        <p className="week-info">Week of: {new Date(weekData.weekStart).toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'long'
        })}</p>
      </footer>
    </div>
  );
}

export default App;
