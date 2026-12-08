import React, { useEffect, useRef, useState } from 'react';
import {
  BellIcon,
  ChevronDownIcon,
  CircleQuestionIcon,
  MagnifyingGlassIcon,
  StarIcon,
} from './Icons';
import { FellowStarMark, NebulaMarbleCanvas } from './NebulaMarbleShader';
import { Avatar } from './Avatar';
import { CURRENT_USER, WORKSPACE_AVATAR_URL } from '../data/initialData';

interface TitleBarProps {
  askFellowOpen: boolean;
  onToggleAskFellow: () => void;
  onOpenSearch: () => void;
  onOpenUpgrade: () => void;
  notificationsUnread: boolean;
  onMarkNotificationsRead: () => void;
}

export function TitleBar({
  askFellowOpen,
  onToggleAskFellow,
  onOpenSearch,
  onOpenUpgrade,
  notificationsUnread,
  onMarkNotificationsRead,
}: TitleBarProps) {
  const [openMenu, setOpenMenu] = useState<'workspace' | 'favorites' | 'notifications' | null>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header
      ref={barRef}
      className="hidden md:flex items-center justify-between min-h-[40px] h-[40px] px-[6px] shrink-0 select-none relative z-30"
    >
      {/* Left: Workspace Dropdown */}
      <div className="relative flex items-center pl-[10px]">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'workspace' ? null : 'workspace'))}
          className="IconButton-module__button__OB-PR flex items-center gap-[8px] h-[28px] px-[8px] rounded-[6px] text-white hover:bg-[rgba(245,245,247,0.08)] transition-colors cursor-pointer"
        >
          <Avatar
            src={WORKSPACE_AVATAR_URL}
            alt="Simon Amable's Workspace"
            initials="SW"
            bgColor="#596FFF"
            className="w-[16px] h-[16px] rounded-[25%]"
            textClassName="text-[8px] font-bold"
          />
          <span
            title="Simon Amable's Workspace"
            className="font-display text-[14.496px] font-medium leading-[20.7px] tracking-[-0.01em] text-white truncate max-w-[260px]"
          >
            Simon Amable&apos;s Workspace
          </span>
          <ChevronDownIcon className="w-[10.14px] h-[10.14px] text-[rgb(180,196,204)] shrink-0 ml-[1px]" />
        </button>

        {openMenu === 'workspace' && (
          <div className="absolute left-[10px] top-[34px] w-[264px] rounded-[10px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.45)] p-[6px] z-50">
            <div className="flex items-center gap-[10px] px-[10px] py-[8px] border-b border-[rgb(39,50,56)] mb-[4px]">
              <Avatar
                src={CURRENT_USER.avatar}
                alt={CURRENT_USER.name}
                initials={CURRENT_USER.initials}
                className="w-[30px] h-[30px] rounded-full"
              />
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-white truncate">
                  {CURRENT_USER.name}
                </div>
                <div className="text-[11.5px] text-[rgb(154,171,178)] truncate">
                  {CURRENT_USER.email}
                </div>
              </div>
            </div>
            <div className="px-[10px] py-[6px] text-[11px] uppercase tracking-wider text-[rgb(154,171,178)]">
              Workspaces
            </div>
            <button
              type="button"
              onClick={() => setOpenMenu(null)}
              className="w-full flex items-center justify-between px-[10px] py-[7px] rounded-[6px] bg-[rgba(143,182,246,0.1)] text-[13px] text-white cursor-pointer"
            >
              <span className="flex items-center gap-[8px] truncate">
                <Avatar
                  src={WORKSPACE_AVATAR_URL}
                  alt="SW"
                  initials="SW"
                  className="w-[18px] h-[18px] rounded-[25%]"
                  textClassName="text-[8px] font-bold"
                />
                <span className="truncate">Simon Amable&apos;s Workspace</span>
              </span>
              <span className="text-[11px] text-[rgb(143,182,246)] font-medium">Free</span>
            </button>
            <div className="my-[4px] border-t border-[rgb(39,50,56)]" />
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onOpenUpgrade();
              }}
              className="w-full text-left px-[10px] py-[7px] rounded-[6px] text-[13px] text-[rgb(227,166,0)] hover:bg-[rgba(245,245,247,0.06)] transition-colors cursor-pointer"
            >
              Upgrade workspace plan
            </button>
            <button
              type="button"
              onClick={() => setOpenMenu(null)}
              className="w-full text-left px-[10px] py-[7px] rounded-[6px] text-[13px] text-[rgb(180,196,204)] hover:bg-[rgba(245,245,247,0.06)] hover:text-white transition-colors cursor-pointer"
            >
              User settings
            </button>
          </div>
        )}
      </div>

      {/* Right: Star, Bell, Help, Search, Ask Fellow */}
      <div className="flex items-center gap-[4px] pr-[2px]">
        {/* Favorites Star */}
        <div className="relative">
          <button
            type="button"
            aria-label="Favorites"
            onClick={() => setOpenMenu((m) => (m === 'favorites' ? null : 'favorites'))}
            className="IconButton-module__button__OB-PR fellow-icon-btn w-[28px] h-[28px] rounded-[6px] inline-flex items-center justify-center text-white cursor-pointer"
          >
            <StarIcon size={16} />
          </button>
          {openMenu === 'favorites' && (
            <div className="absolute right-0 top-[34px] w-[248px] rounded-[10px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.45)] p-[12px] z-50">
              <div className="font-display text-[13px] font-medium text-white mb-[6px]">
                Favorites
              </div>
              <p className="text-[12.5px] text-[rgb(154,171,178)] leading-[18px]">
                Star meeting series or channels to pin them here for quick access.
              </p>
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => {
              const next = openMenu === 'notifications' ? null : 'notifications';
              setOpenMenu(next);
              if (next === 'notifications') onMarkNotificationsRead();
            }}
            className="IconButton-module__button__OB-PR fellow-icon-btn w-[28px] h-[28px] rounded-[6px] inline-flex items-center justify-center text-white cursor-pointer relative"
          >
            <BellIcon size={16} />
            {notificationsUnread && (
              <span className="absolute top-[5px] right-[5px] w-[6px] h-[6px] rounded-full bg-[rgb(89,148,242)]" />
            )}
          </button>
          {openMenu === 'notifications' && (
            <div className="absolute right-0 top-[34px] w-[300px] rounded-[10px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.45)] p-[12px] z-50">
              <div className="flex items-center justify-between mb-[8px]">
                <span className="font-display text-[13px] font-medium text-white">
                  Notifications
                </span>
                <span className="text-[11px] text-[rgb(154,171,178)]">All caught up</span>
              </div>
              <div className="space-y-[6px]">
                <div className="rounded-[6px] bg-[rgba(245,245,247,0.04)] p-[8px] text-[12px] text-[rgb(180,196,204)]">
                  <span className="text-white font-medium">Fellow AI</span> extracted 4 action item
                  suggestions from <span className="text-white">Getting Started with Fellow</span>.
                  <div className="text-[11px] text-[rgb(154,171,178)] mt-[3px]">23 days ago</div>
                </div>
                <div className="rounded-[6px] bg-[rgba(245,245,247,0.04)] p-[8px] text-[12px] text-[rgb(180,196,204)]">
                  Reminder: 1 overdue item (<span className="text-[rgb(250,130,131)]">Sat, Nov 14</span>) in Get started with action items.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Help Center Link */}
        <a
          href="https://help.fellow.app/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Help Center"
          className="IconButton-module__button__OB-PR fellow-icon-btn w-[28px] h-[28px] rounded-[6px] inline-flex items-center justify-center text-white cursor-pointer"
        >
          <CircleQuestionIcon size={16} />
        </a>

        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-[8px] w-[180px] h-[28px] px-[10px] ml-[4px] rounded-[6px] border border-[rgb(59,71,77)] bg-transparent text-[rgb(154,171,178)] text-[14px] leading-[19.6px] hover:border-[rgb(82,96,102)] hover:text-[rgb(180,196,204)] transition-colors cursor-pointer text-left"
        >
          <MagnifyingGlassIcon size={14} className="shrink-0 text-[rgb(154,171,178)]" />
          <span className="truncate">Search…</span>
        </button>

        {/* Ask Fellow Toggle Button (Nebula Marble Shader + High-Contrast Scrim) */}
        <button
          type="button"
          onClick={onToggleAskFellow}
          aria-pressed={askFellowOpen}
          className={`group relative overflow-hidden flex items-center gap-[6px] h-[26px] px-[10px] ml-[4px] rounded-[6px] cursor-pointer shrink-0 transition-[box-shadow,transform] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[rgb(178,205,249)] focus-visible:outline-offset-2 ${
            askFellowOpen
              ? 'ring-1 ring-inset ring-[rgba(202,212,255,0.52)] shadow-[0_0_14px_rgba(75,57,200,0.42)]'
              : 'ring-1 ring-inset ring-[rgba(180,192,255,0.28)] hover:ring-[rgba(196,208,255,0.46)]'
          }`}
        >
          <NebulaMarbleCanvas
            palette="fellow"
            seed={1.4}
            speed={0.75}
            scale={1.65}
            className="absolute inset-0 w-full h-full"
          />
          <span
            aria-hidden="true"
            className={`absolute inset-0 transition-colors pointer-events-none ${
              askFellowOpen
                ? 'bg-[rgba(10,12,24,0.32)] group-hover:bg-[rgba(10,12,24,0.24)]'
                : 'bg-[rgba(10,12,24,0.48)] group-hover:bg-[rgba(10,12,24,0.34)]'
            }`}
          />
          <FellowStarMark
            size={13}
            className="relative z-10 text-white shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]"
          />
          <span className="relative z-10 text-[12px] font-semibold tracking-[-0.01em] leading-[15px] text-white whitespace-nowrap [text-shadow:0_1px_2px_rgba(0,0,0,0.75)]">
            Ask Fellow
          </span>
        </button>
      </div>
    </header>
  );
}
