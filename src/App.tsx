import React, { useState, useEffect } from 'react';
import { Paint } from './labs/Paint';
import { SharedCanvas } from './labs/SharedCanvas';
import { BankTransfer } from './labs/BankTransfer';
import { WordProcessor } from './labs/WordProcessor';
import { Reversible } from './final/Reversible';
import { Undo2, Paintbrush, Users, Landmark, FileText, Sparkles, Sun, Moon } from 'lucide-react';

type TabId = 'paint' | 'canvas' | 'bank' | 'word' | 'final';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'paint', label: '1. Paint', icon: <Paintbrush className="w-4 h-4" /> },
  { id: 'canvas', label: '2. Shared Canvas', icon: <Users className="w-4 h-4" /> },
  { id: 'bank', label: '3. Bank Transfer', icon: <Landmark className="w-4 h-4" /> },
  { id: 'word', label: '4. Word Processor', icon: <FileText className="w-4 h-4" /> },
  { id: 'final', label: 'Is It Reversible?', icon: <Sparkles className="w-4 h-4" /> },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('paint');
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col transition-colors duration-200">
      {/* Top Navbar */}
      <header className="border-b-[1.5px] border-outline-variant bg-surface-lowest sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <Undo2 className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-headline text-lg font-bold tracking-tight text-on-surface leading-none">
                Undo the Undo
              </h1>
              <p className="text-xs text-on-surface-variant mt-0.5">
                The Hidden Engineering of Reversibility
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-surface-container border-[1.5px] border-outline-variant">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-surface-lowest text-primary border border-outline-variant shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </nav>

            <button
              onClick={() => setDark((d) => !d)}
              title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-md border-[1.5px] border-outline-variant bg-surface-low text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {activeTab === 'paint' && <Paint />}
        {activeTab === 'canvas' && <SharedCanvas />}
        {activeTab === 'bank' && <BankTransfer />}
        {activeTab === 'word' && <WordProcessor />}
        {activeTab === 'final' && <Reversible />}
      </main>
    </div>
  );
}

export default App;
