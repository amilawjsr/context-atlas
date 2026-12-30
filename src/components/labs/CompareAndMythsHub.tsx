import React, { useState } from 'react';
import { Flame, Layers, ShieldCheck } from 'lucide-react';
import { MythBusterStudio } from './MythBusterStudio';
import { TaxonomyExplorer } from './TaxonomyExplorer';
import { CapabilitiesDecisionLab } from './CapabilitiesDecisionLab';

type CompareTab = 'myths' | 'taxonomy' | 'capabilities';

interface CompareAndMythsHubProps {
  initialTab?: CompareTab;
}

export const CompareAndMythsHub: React.FC<CompareAndMythsHubProps> = ({
  initialTab = 'myths',
}) => {
  const [tab, setTab] = useState<CompareTab>(initialTab);

  return (
    <div className="space-y-6">
      {/* Clean 3-Tab Visual Switcher */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-color)] w-fit">
        {[
          { id: 'myths' as CompareTab, label: 'Myth Buster (7 Myths)', icon: Flame },
          { id: 'taxonomy' as CompareTab, label: 'All 23 Techniques', icon: Layers },
          { id: 'capabilities' as CompareTab, label: 'Can / Cannot & Stack', icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'myths' && <MythBusterStudio />}
      {tab === 'taxonomy' && <TaxonomyExplorer />}
      {tab === 'capabilities' && <CapabilitiesDecisionLab />}
    </div>
  );
};
