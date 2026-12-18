import { FleetSettings, NavTab } from '../types/fleet';
import { CarFlowCrest } from './HeritageIcons';

interface HeaderNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  dealerCount: number;
  totalChassisStock: number;
  settings: FleetSettings;
}

const NAV_ITEMS: { key: NavTab; label: string }[] = [
  { key: 'LOGBOOK', label: 'LOGBOOK / DASHBOARD' },
  { key: 'MANUFACTURERS', label: 'MANUFACTURERS' },
  { key: 'DEALERS', label: 'DEALER NETWORK' },
  { key: 'ALL_CARS', label: 'ALL CARS' },
  { key: 'SETTINGS', label: 'SETTINGS' },
];

export function HeaderNav({
  activeTab,
  onTabChange,
}: HeaderNavProps) {
  return (
    <header className="w-full bg-[#F3ECDA] border-b border-[#CFC2A4]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {/* Brand Emblem & Wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('ALL_CARS')}
          className="flex items-center gap-3 text-left group shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5836] rounded cursor-pointer"
        >
          <CarFlowCrest className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-200 group-hover:rotate-12" />
          <div>
            <h1
              className="text-[25px] sm:text-[28px] leading-none font-extrabold tracking-tight text-[#1D252C]"
              style={{ fontFamily: 'var(--font-serif-brand)' }}
            >
              CarFlow
            </h1>
            <p className="text-[10.5px] sm:text-[11px] font-semibold tracking-[0.15em] text-[#5B5243] uppercase mt-1 whitespace-nowrap">
              HERITAGE FLEET &amp; DEALER LOG
            </p>
          </div>
        </button>

        {/* Primary Navigation Tabs */}
        <nav
          aria-label="Primary Fleet Navigation"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onTabChange(item.key)}
                className={`relative px-3 py-1.5 text-[13.5px] sm:text-[14px] font-bold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 rounded-[3px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5836] ${
                  isActive
                    ? 'bg-[#1A5634] text-[#FBF7EC] shadow-sm'
                    : 'text-[#2B2620] hover:bg-[#E4D9BF] hover:text-[#121619]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 bottom-0 h-[3px] bg-[#D6632A] rounded-b-[3px]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
