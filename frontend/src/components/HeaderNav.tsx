import type { NavTab } from '../types/fleet';
import { CarFlowCrest } from './HeritageIcons';

/**
 * Props for the HeaderNav component.
 */
interface HeaderNavProps {
  /** Currently active navigation tab. */
  activeTab: NavTab;
  /** Callback invoked when the user switches tabs. */
  onTabChange: (s_tab: NavTab) => void;
}

/**
 * Primary navigation items rendered in the header bar.
 */
const A_NAV_ITEMS: { s_key: NavTab; text_label: string }[] = [
  { s_key: 'ALL_CARS', text_label: 'ALL CARS' },
  { s_key: 'MANUFACTURERS', text_label: 'MANUFACTURERS' },
  { s_key: 'DEALERS', text_label: 'DEALER NETWORK' },
  { s_key: 'SETTINGS', text_label: 'SETTINGS' },
];

/**
 * Renders the CarFlow application header with spinning wheel crest and navigation tabs.
 *
 * @param o_props Component props.
 * @returns Rendered header element.
 */
export function HeaderNav(o_props: HeaderNavProps) {
  const { activeTab: s_active_tab, onTabChange } = o_props;

  return (
    <header className="w-full bg-[#F3ECDA] border-b border-[#CFC2A4]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {/* Brand Emblem & Wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('ALL_CARS')}
          className="flex items-center gap-3 text-left group shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5836] rounded cursor-pointer"
        >
          <CarFlowCrest className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 group-hover:animate-[spin_1.6s_linear_infinite]" />
          <div>
            <h1
              className="text-[25px] sm:text-[28px] leading-none font-extrabold tracking-tight text-[#1D252C]"
              style={{ fontFamily: 'var(--font-serif-brand)' }}
            >
              CarFlow
            </h1>
          </div>
        </button>

        {/* Primary Navigation Tabs */}
        <nav
          aria-label="Primary Fleet Navigation"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {A_NAV_ITEMS.map((o_item) => {
            const is_active = s_active_tab === o_item.s_key;
            return (
              <button
                key={o_item.s_key}
                type="button"
                onClick={() => onTabChange(o_item.s_key)}
                className={`relative px-3 py-1.5 text-[13.5px] sm:text-[14px] font-bold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 rounded-[3px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5836] ${
                  is_active
                    ? 'bg-[#1A5634] text-[#FBF7EC] shadow-sm'
                    : 'text-[#2B2620] hover:bg-[#E4D9BF] hover:text-[#121619]'
                }`}
              >
                {o_item.text_label}
                {is_active && (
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
