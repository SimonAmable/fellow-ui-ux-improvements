import React from 'react';
import { PrimaryNavSection } from '../types';
import { WORKSPACE_AVATAR_URL } from '../data/initialData';
import { Avatar } from './Avatar';
import {
  ActionItemsNavIcon,
  ArrowUpIcon,
  BellIcon,
  CalendarNavIcon,
  LibraryNavIcon,
  MagnifyingGlassIcon,
} from './Icons';
import { FellowMarbleIcon, NebulaMarbleCanvas } from './NebulaMarbleShader';

const TOP_BLUR_BANDS = [
  { blur: 48, stop: '0%', end: '25%' },
  { blur: 24, stop: '12%', end: '37%' },
  { blur: 12, stop: '25%', end: '50%' },
  { blur: 6, stop: '37%', end: '62%' },
  { blur: 3, stop: '50%', end: '75%' },
  { blur: 1.5, stop: '62%', end: '87%' },
  { blur: 0.75, stop: '75%', end: '95%' },
  { blur: 0.375, stop: '87%', end: '100%' },
];

const BOTTOM_BLUR_BANDS = [
  { blur: 0.375, top: '0%', bottom: '83%' },
  { blur: 0.75, top: '16%', bottom: '66%' },
  { blur: 1.5, top: '33%', bottom: '50%' },
  { blur: 3, top: '50%', bottom: '33%' },
  { blur: 6, top: '66%', bottom: '16%' },
  { blur: 12, top: '83%', bottom: '0%' },
];

export function MobileHeader({
  onOpenSearch,
  onOpenNotifications,
  onOpenWorkspace,
  notificationsUnread,
}: {
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onOpenWorkspace: () => void;
  notificationsUnread: boolean;
}) {
  return (
    <header className="md:hidden fixed top-0 inset-x-0 z-30 min-h-[56px] px-[16px] pt-[8px] pb-[4px] flex items-center justify-between pointer-events-none">
      {/* Progressive upward blur backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[76px] pointer-events-none overflow-hidden"
        style={{
          background:
            'linear-gradient(to bottom, rgba(24, 34, 38, 0.85) 0%, rgba(24, 34, 38, 0.4) 55%, rgba(24, 34, 38, 0) 100%)',
        }}
      >
        {TOP_BLUR_BANDS.map((band, idx) => (
          <div
            key={idx}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${band.blur}px)`,
              WebkitBackdropFilter: `blur(${band.blur}px)`,
              maskImage: `linear-gradient(to bottom, black ${band.stop}, transparent ${band.end})`,
              WebkitMaskImage: `linear-gradient(to bottom, black ${band.stop}, transparent ${band.end})`,
            }}
          />
        ))}
      </div>

      {/* Left: 44x44 Frosted Glass Workspace Avatar Button */}
      <button
        type="button"
        aria-label="Workspace menu"
        onClick={onOpenWorkspace}
        className="mobile-glass-pill pointer-events-auto relative z-10 w-[44px] h-[44px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
      >
        <Avatar
          src={WORKSPACE_AVATAR_URL}
          alt="Simon Amable's Workspace"
          initials="SW"
          bgColor="#596FFF"
          className="w-[32px] h-[32px] rounded-full"
          textClassName="text-[12px] font-bold"
        />
      </button>

      {/* Right: Bell + Search 44x44 Frosted Glass Buttons */}
      <div className="pointer-events-auto relative z-10 flex items-center gap-[8px]">
        <button
          type="button"
          aria-label="Notifications"
          onClick={onOpenNotifications}
          className="mobile-glass-pill relative w-[44px] h-[44px] rounded-full flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
        >
          <BellIcon size={17} />
          {notificationsUnread && (
            <span className="absolute top-[11px] right-[12px] w-[7px] h-[7px] rounded-full bg-[rgb(89,148,242)]" />
          )}
        </button>

        <button
          type="button"
          aria-label="Search action items"
          onClick={onOpenSearch}
          className="mobile-glass-pill w-[44px] h-[44px] rounded-full flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
        >
          <MagnifyingGlassIcon size={17} />
        </button>
      </div>
    </header>
  );
}

export function MobileBottomControls({
  activeSection,
  onSelectSection,
  onOpenAskFellow,
}: {
  activeSection: PrimaryNavSection;
  onSelectSection: (section: PrimaryNavSection) => void;
  onOpenAskFellow: () => void;
}) {
  const tabs: { id: PrimaryNavSection; label: string }[] = [
    { id: 'calendar', label: 'Calendar' },
    { id: 'library', label: 'Library' },
    { id: 'action-items', label: 'Action items' },
  ];

  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeSection),
  );

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 px-[16px] pt-[12px] pb-[20px] flex flex-col gap-[8px] pointer-events-none">
      {/* Progressive downward blur backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[156px] pointer-events-none overflow-hidden"
        style={{
          background:
            'linear-gradient(to top, rgba(24, 34, 38, 0.92) 0%, rgba(24, 34, 38, 0.55) 55%, rgba(24, 34, 38, 0) 100%)',
        }}
      >
        {BOTTOM_BLUR_BANDS.map((band, idx) => (
          <div
            key={idx}
            className="absolute inset-x-0"
            style={{
              top: band.top,
              bottom: band.bottom,
              backdropFilter: `blur(${band.blur}px)`,
              WebkitBackdropFilter: `blur(${band.blur}px)`,
            }}
          />
        ))}
      </div>

      {/* Floating Glass "Ask Fellow anything…" Pill */}
      <button
        type="button"
        onClick={onOpenAskFellow}
        className="AskFellowInput-module__askFellowInput__bjzmk mobile-glass-pill pointer-events-auto relative z-10 w-full flex items-center justify-between pl-[10px] pr-[6px] py-[6px] rounded-[50px] cursor-pointer text-left"
      >
        <div className="flex items-center gap-[10px] min-w-0">
          <FellowMarbleIcon
            size={26}
            palette="fellow"
            seed={2.4}
            className="AskFellowInput-module__askFellowIcon__d3YFY shrink-0"
          />
          <span className="text-[15px] text-[rgb(196,210,218)] truncate">
            Ask Fellow anything…
          </span>
        </div>
        <span className="AskFellowInput-module__arrowUpIcon__9f3Ty relative overflow-hidden w-[34px] h-[34px] rounded-full flex items-center justify-center text-white shrink-0 ring-1 ring-inset ring-white/25">
          <NebulaMarbleCanvas
            palette="fellow"
            seed={4.8}
            speed={0.8}
            scale={1.9}
            orbMode
            className="absolute inset-0 w-full h-full"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[rgba(10,12,24,0.22)] pointer-events-none"
          />
          <ArrowUpIcon
            size={13}
            className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
          />
        </span>
      </button>

      {/* Floating Glass 3-Tab Bottom Navbar */}
      <nav
        aria-label="Mobile navigation"
        className="mobile-glass-pill pointer-events-auto relative z-10 w-full h-[62px] rounded-[50px] p-[4px] px-[6px] flex items-center"
      >
        <div className="relative w-full h-[54px] grid grid-cols-3 items-center">
          {/* Sliding Active Pill Indicator */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-1/3 rounded-[44px] bg-[rgba(245,245,247,0.06)] transition-transform duration-200 ease-out pointer-events-none"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />

          {tabs.map((tab) => {
            const isActive = tab.id === activeSection;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSection(tab.id)}
                className={`Navbar-module__navButton__3vHn8 relative z-10 flex flex-col items-center justify-center gap-[3px] h-full rounded-[44px] transition-colors cursor-pointer bg-transparent border-0 ${
                  isActive ? 'text-[rgb(89,148,242)]' : 'text-[rgb(180,196,204)]'
                }`}
              >
                {tab.id === 'calendar' && <CalendarNavIcon size={20} day={6} />}
                {tab.id === 'library' && <LibraryNavIcon size={20} />}
                {tab.id === 'action-items' && <ActionItemsNavIcon size={20} />}
                <span className="font-display text-[10px] font-medium leading-[12px]">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
