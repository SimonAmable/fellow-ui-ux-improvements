import React, { useEffect, useRef, useState } from 'react';
import { PrimaryNavSection } from '../types';
import {
  ActionItemsNavIcon,
  CalendarNavIcon,
  CheckIcon,
  CircleUpIcon,
  FileLinesIcon,
  HashtagIcon,
  LibraryNavIcon,
  MicrophoneIcon,
  MoreDotsNavIcon,
} from './Icons';

interface PrimaryNavProps {
  activeSection: PrimaryNavSection;
  onSelectSection: (section: PrimaryNavSection) => void;
  onOpenUpgrade: () => void;
  onStartRecording: () => void;
  isRecording: boolean;
  onShowToast?: (message: string) => void;
}

export function PrimaryNav({
  activeSection,
  onSelectSection,
  onOpenUpgrade,
  onStartRecording,
  isRecording,
  onShowToast,
}: PrimaryNavProps) {
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>(['connect-cal', 'install-ext']);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setChecklistOpen(false);
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setChecklistOpen(false);
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const onboardingSteps = [
    { id: 'connect-cal', label: 'Connect Google or Outlook calendar' },
    { id: 'install-ext', label: 'Add Fellow AI Notetaker to a meeting' },
    { id: 'review-actions', label: 'Review AI action item suggestions' },
    { id: 'ask-fellow', label: 'Try a shortcut in Ask Fellow' },
  ];

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <aside
      ref={navRef}
      aria-label="Primary navigation"
      className="hidden md:flex flex-col items-center justify-between w-[72px] shrink-0 pb-[8px] pt-[4px] select-none relative z-40"
    >
      {/* Top nav items */}
      <nav className="w-full">
        <ul className="flex flex-col items-center gap-[8px] m-0 p-0 list-none">
          {/* Upgrade */}
          <li className="w-full flex justify-center">
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="PrimaryNav-module__navButton__j-CEt flex flex-col items-center gap-[2px] w-[60px] py-[4px] text-white cursor-pointer group"
            >
              <div className="PrimaryNav-module__navButtonIconWrapper__LG5IZ w-[36px] h-[36px] rounded-[8px] flex items-center justify-center text-[rgb(227,166,0)] transition-colors">
                <CircleUpIcon size={22} />
              </div>
              <span className="font-display text-[10px] font-bold leading-[12px] text-white">
                Upgrade
              </span>
            </button>
          </li>

          {/* Calendar */}
          <li className="w-full flex justify-center">
            <button
              type="button"
              onClick={() => onSelectSection('calendar')}
              className={`PrimaryNav-module__navButton__j-CEt flex flex-col items-center gap-[2px] w-[60px] py-[2px] cursor-pointer transition-colors ${
                activeSection === 'calendar'
                  ? 'text-[rgb(89,148,242)]'
                  : 'text-[rgb(180,196,204)]'
              }`}
            >
              <div
                className={`PrimaryNav-module__navButtonIconWrapper__LG5IZ w-[36px] h-[36px] rounded-[8px] flex items-center justify-center transition-colors ${
                  activeSection === 'calendar' ? 'bg-[rgba(143,182,246,0.1)]' : ''
                }`}
              >
                <CalendarNavIcon size={24} day={6} />
              </div>
              <span className="font-display text-[9px] font-medium leading-[12px] whitespace-nowrap">
                Calendar
              </span>
            </button>
          </li>

          {/* Library */}
          <li className="w-full flex justify-center">
            <button
              type="button"
              onClick={() => onSelectSection('library')}
              className={`PrimaryNav-module__navButton__j-CEt flex flex-col items-center gap-[2px] w-[60px] py-[2px] cursor-pointer transition-colors ${
                activeSection === 'library'
                  ? 'text-[rgb(89,148,242)]'
                  : 'text-[rgb(180,196,204)]'
              }`}
            >
              <div
                className={`PrimaryNav-module__navButtonIconWrapper__LG5IZ w-[36px] h-[36px] rounded-[8px] flex items-center justify-center transition-colors ${
                  activeSection === 'library' ? 'bg-[rgba(143,182,246,0.1)]' : ''
                }`}
              >
                <LibraryNavIcon size={24} />
              </div>
              <span className="font-display text-[9px] font-medium leading-[12px] whitespace-nowrap">
                Library
              </span>
            </button>
          </li>

          {/* Action items */}
          <li className="w-full flex justify-center">
            <button
              type="button"
              onClick={() => onSelectSection('action-items')}
              aria-current={activeSection === 'action-items' ? 'page' : undefined}
              className={`PrimaryNav-module__navButton__j-CEt flex flex-col items-center gap-[2px] w-[60px] py-[2px] cursor-pointer transition-colors ${
                activeSection === 'action-items'
                  ? 'text-[rgb(89,148,242)]'
                  : 'text-[rgb(180,196,204)]'
              }`}
            >
              <div
                className={`PrimaryNav-module__navButtonIconWrapper__LG5IZ w-[36px] h-[36px] rounded-[8px] flex items-center justify-center transition-colors ${
                  activeSection === 'action-items' ? 'bg-[rgba(143,182,246,0.1)]' : ''
                }`}
              >
                <ActionItemsNavIcon size={24} />
              </div>
              <span className="font-display text-[9px] font-medium leading-[12px] whitespace-nowrap">
                Action items
              </span>
            </button>
          </li>

          {/* More */}
          <li className="w-full flex justify-center relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
              className={`PrimaryNav-module__navButton__j-CEt flex flex-col items-center gap-[2px] w-[60px] py-[2px] cursor-pointer transition-colors ${
                activeSection === 'templates' || activeSection === 'tags'
                  ? 'text-[rgb(89,148,242)]'
                  : moreOpen
                    ? 'text-white'
                    : 'text-[rgb(180,196,204)]'
              }`}
            >
              <div
                className={`PrimaryNav-module__navButtonIconWrapper__LG5IZ w-[36px] h-[36px] rounded-[8px] flex items-center justify-center transition-colors ${
                  activeSection === 'templates' || activeSection === 'tags'
                    ? 'bg-[rgba(143,182,246,0.1)]'
                    : moreOpen
                      ? 'bg-[rgba(245,245,247,0.1)]'
                      : ''
                }`}
              >
                <MoreDotsNavIcon size={24} />
              </div>
              <span className="font-display text-[9px] font-medium leading-[12px] whitespace-nowrap">
                More
              </span>
            </button>

            {moreOpen && (
              <div
                data-side="right"
                data-align="start"
                role="menu"
                aria-orientation="vertical"
                data-state="open"
                className="menu-module__content__ksHJT PreviewPanel-module__thingThatFadesIn__toTYN absolute left-[72px] top-0 w-[312px] min-w-[120px] max-h-[945px] p-[6px] rounded-[10px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] text-white overflow-y-auto z-[9999] text-left flex flex-col gap-[2px]"
              >
                {/* Templates */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreOpen(false);
                    onSelectSection('templates');
                  }}
                  className="menu-module__item__RRfj1 NavMoreMenu-module__moreMenuItem__9AgVW flex items-center gap-[12px] w-full h-[52px] px-[8px] rounded-[8px] bg-transparent border-0 text-left cursor-pointer shrink-0"
                >
                  <span
                    className={`w-[36px] h-[36px] rounded-[8px] inline-flex items-center justify-center shrink-0 transition-colors ${
                      activeSection === 'templates'
                        ? 'bg-[rgba(143,182,246,0.1)] text-[rgb(89,148,242)]'
                        : 'text-white'
                    }`}
                  >
                    <FileLinesIcon size={20} className="w-[20px] h-[20px]" />
                  </span>
                  <span className="NavMoreMenu-module__moreMenuItemContent__CvX20 flex flex-col justify-between h-[36px] min-w-0 flex-1">
                    <span
                      className={`block text-[14px] font-medium leading-[18px] truncate ${
                        activeSection === 'templates' ? 'text-[rgb(89,148,242)]' : 'text-white'
                      }`}
                    >
                      Templates
                    </span>
                    <small className="block text-[12px] font-normal leading-[16px] text-[rgb(180,196,204)] truncate">
                      Create and manage custom templates
                    </small>
                  </span>
                </button>

                {/* Analytics */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenUpgrade();
                  }}
                  className="menu-module__item__RRfj1 NavMoreMenu-module__moreMenuItem__9AgVW flex items-center gap-[12px] w-full h-[52px] px-[8px] rounded-[8px] bg-transparent border-0 text-left cursor-pointer shrink-0"
                >
                  <span className="w-[36px] h-[36px] rounded-[8px] inline-flex items-center justify-center text-[var(--billingColor)] shrink-0">
                    <CircleUpIcon size={20} className="w-[20px] h-[20px]" />
                  </span>
                  <span className="NavMoreMenu-module__moreMenuItemContent__CvX20 flex flex-col justify-between h-[36px] min-w-0 flex-1">
                    <span className="block text-[14px] font-medium leading-[18px] text-white truncate">
                      Analytics
                    </span>
                    <small className="block text-[12px] font-normal leading-[16px] text-[rgb(180,196,204)] truncate">
                      Key metrics for your meetings
                    </small>
                  </span>
                </button>

                {/* Trackers */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenUpgrade();
                  }}
                  className="menu-module__item__RRfj1 NavMoreMenu-module__moreMenuItem__9AgVW flex items-center gap-[12px] w-full h-[52px] px-[8px] rounded-[8px] bg-transparent border-0 text-left cursor-pointer shrink-0"
                >
                  <span className="w-[36px] h-[36px] rounded-[8px] inline-flex items-center justify-center text-[var(--billingColor)] shrink-0">
                    <CircleUpIcon size={20} className="w-[20px] h-[20px]" />
                  </span>
                  <span className="NavMoreMenu-module__moreMenuItemContent__CvX20 flex flex-col justify-between h-[36px] min-w-0 flex-1">
                    <span className="block text-[14px] font-medium leading-[18px] text-white truncate">
                      Trackers
                    </span>
                    <small className="block text-[12px] font-normal leading-[16px] text-[rgb(180,196,204)] truncate">
                      Track keywords, phrases, or concepts
                    </small>
                  </span>
                </button>

                {/* Tags */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreOpen(false);
                    onSelectSection('tags');
                  }}
                  className="menu-module__item__RRfj1 NavMoreMenu-module__moreMenuItem__9AgVW flex items-center gap-[12px] w-full h-[52px] px-[8px] rounded-[8px] bg-transparent border-0 text-left cursor-pointer shrink-0"
                >
                  <span
                    className={`w-[36px] h-[36px] rounded-[8px] inline-flex items-center justify-center shrink-0 transition-colors ${
                      activeSection === 'tags'
                        ? 'bg-[rgba(143,182,246,0.1)] text-[rgb(89,148,242)]'
                        : 'text-white'
                    }`}
                  >
                    <HashtagIcon size={20} className="w-[20px] h-[20px]" />
                  </span>
                  <span className="NavMoreMenu-module__moreMenuItemContent__CvX20 flex flex-col justify-between h-[36px] min-w-0 flex-1">
                    <span
                      className={`block text-[14px] font-medium leading-[18px] truncate ${
                        activeSection === 'tags' ? 'text-[rgb(89,148,242)]' : 'text-white'
                      }`}
                    >
                      Tags
                    </span>
                    <small className="block text-[12px] font-normal leading-[16px] text-[rgb(180,196,204)] truncate">
                      Organize content in your workspace
                    </small>
                  </span>
                </button>
              </div>
            )}
          </li>
        </ul>
      </nav>

      {/* Bottom: Checklist bubble + Record microphone button */}
      <div className="flex flex-col items-center gap-[16px] relative">
        <div className="Checklist-module__bubbleWrapper__9f0sN Checklist-module__pendingCompletion__fOeyj relative w-[42px] h-[42px] flex items-center justify-center">
          <button
            type="button"
            aria-label="Getting started checklist"
            onClick={() => setChecklistOpen((v) => !v)}
            className="Checklist-module__checklistBubble__KFq0s relative w-[36px] h-[36px] rounded-[8px] bg-[rgba(245,245,247,0.06)] flex items-center justify-center text-[18px] transition-all duration-150 cursor-pointer"
          >
            <span className="checklist-hand-wave leading-none">👋</span>
            <span className="absolute -top-[5px] -right-[5px] w-[18px] h-[18px] rounded-full bg-[rgb(37,184,120)] border-2 border-[rgb(16,22,26)] flex items-center justify-center text-white">
              <CheckIcon size={9} />
            </span>
          </button>

          {checklistOpen && (
            <div className="absolute left-[56px] bottom-0 w-[280px] rounded-[10px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-[14px] z-50">
              <div className="flex items-center justify-between mb-[10px]">
                <span className="font-display text-[13.5px] font-medium text-white">
                  Getting started
                </span>
                <span className="text-[11.5px] text-[rgb(37,184,120)] font-medium">
                  {completedSteps.length}/{onboardingSteps.length} done
                </span>
              </div>
              <div className="space-y-[6px]">
                {onboardingSteps.map((step) => {
                  const done = completedSteps.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className="w-full flex items-center gap-[8px] px-[8px] py-[6px] rounded-[6px] hover:bg-[rgba(245,245,247,0.05)] text-left transition-colors cursor-pointer"
                    >
                      <span
                        className={`w-[16px] h-[16px] rounded-full flex items-center justify-center shrink-0 border ${
                          done
                            ? 'bg-[rgb(37,184,120)] border-[rgb(37,184,120)] text-white'
                            : 'border-[rgb(82,96,102)]'
                        }`}
                      >
                        {done && <CheckIcon size={8} />}
                      </span>
                      <span
                        className={`text-[12.5px] leading-[17px] ${
                          done ? 'line-through text-[rgb(154,171,178)]' : 'text-white'
                        }`}
                      >
                        {step.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Record button */}
        <button
          type="button"
          aria-label={isRecording ? 'Stop quick recording' : 'Start ad-hoc recording'}
          onClick={onStartRecording}
          className="RecordButton-module__recordButton__GRkOj w-[36px] h-[36px] rounded-[8px] flex items-center justify-center text-white transition-transform duration-150 cursor-pointer relative"
          style={{
            backgroundImage: 'linear-gradient(rgb(236, 109, 110), rgb(206, 60, 61))',
          }}
        >
          <MicrophoneIcon size={15} />
          {isRecording && (
            <span className="absolute -top-[3px] -right-[3px] w-[10px] h-[10px] rounded-full bg-white animate-pulse border-2 border-[rgb(206,60,61)]" />
          )}
        </button>
      </div>
    </aside>
  );
}
