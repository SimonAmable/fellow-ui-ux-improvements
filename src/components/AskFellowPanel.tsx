import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { ActionItemGroup, ChatMessage, SavedChat, ShortcutDefinition } from '../types';
import { ASK_FELLOW_SHORTCUTS, INITIAL_SAVED_CHATS } from '../data/initialData';
import {
  ArrowUpIcon,
  BullseyeIcon,
  ChartLineIcon,
  ClockIcon,
  ClockRotateLeftIcon,
  CommentIcon,
  FileLinesIcon,
  MoreDotsNavIcon,
  PaperclipIcon,
  SlashForwardIcon,
  SparklesIcon,
  TrophyIcon,
  UserGraduateIcon,
  XmarkIcon,
} from './Icons';
import {
  FellowMarbleIcon,
  MarblePaletteKey,
  NebulaMarbleCanvas,
} from './NebulaMarbleShader';

interface AskFellowPanelProps {
  isOpen: boolean;
  isMobileDrawer?: boolean;
  onClose: () => void;
  groups: ActionItemGroup[];
  width: number;
  onResizeWidth: (width: number) => void;
}

function ShortcutIcon({
  icon,
  size = 14,
}: {
  icon: ShortcutDefinition['icon'];
  size?: number;
}) {
  switch (icon) {
    case 'comment':
      return <CommentIcon size={size} />;
    case 'user-graduate':
      return <UserGraduateIcon size={size} />;
    case 'bullseye':
      return <BullseyeIcon size={size} />;
    case 'trophy':
      return <TrophyIcon size={size} />;
    case 'chart-line':
      return <ChartLineIcon size={size} />;
    case 'file-lines':
      return <FileLinesIcon size={size} />;
    case 'sparkles':
      return <SparklesIcon size={size} />;
    case 'clock':
      return <ClockIcon size={size} />;
  }
}

function ShaderIconTile({
  palette,
  seed,
  children,
}: {
  palette: MarblePaletteKey;
  seed: number;
  children: React.ReactNode;
}) {
  return (
    <span className="relative w-[24px] h-[24px] rounded-[6px] inline-flex items-center justify-center text-white shrink-0 overflow-hidden">
      <NebulaMarbleCanvas
        palette={palette}
        seed={seed}
        speed={0.65}
        scale={2.15}
        className="absolute inset-0 w-full h-full"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[rgba(8,12,18,0.2)] ring-1 ring-inset ring-white/15 pointer-events-none"
      />
      <span className="relative z-10 inline-flex items-center justify-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
        {children}
      </span>
    </span>
  );
}

function generateLocalAssistantReply(prompt: string, groups: ActionItemGroup[]): string {
  const allItems = groups.flatMap((g) => g.items.map((item) => ({ ...item, groupTitle: g.title })));
  const openItems = allItems.filter((i) => !i.completed);
  const completedItems = allItems.filter((i) => i.completed);
  const aiItems = allItems.filter((i) => i.isAiSuggestion && !i.completed);
  const overdueItems = openItems.filter((i) => i.isOverdue);
  const lower = prompt.toLowerCase();

  if (lower.includes('overdue') || lower.includes('priorit') || lower.includes('coach')) {
    const overdueLines = overdueItems.length
      ? overdueItems.map((i) => `• ${i.text} (Due ${i.dueDate})`).join('\n')
      : '• No overdue items right now.';
    const topNext = openItems
      .filter((i) => !i.isAiSuggestion && !i.isOverdue)
      .slice(0, 3)
      .map((i) => `• ${i.text} (${i.groupTitle})`)
      .join('\n');
    return `Here is your prioritized focus plan:\n\nOverdue items (${overdueItems.length}):\n${overdueLines}\n\nNext open action items:\n${topNext || '• All non-AI items are completed.'}\n\nTip: Review your ${aiItems.length} AI suggestion(s) from Getting Started with Fellow and move key ones into Top priority.`;
  }

  if (lower.includes('ai action item') || lower.includes('pending ai')) {
    const aiLines = aiItems.length
      ? aiItems
          .map(
            (i) =>
              `• ${i.text}${i.meetingTimestamp ? ` ${i.meetingTimestamp}` : ''}`,
          )
          .join('\n')
      : '• All AI suggestions have been reviewed.';
    return `Pending AI Suggestions (${aiItems.length}):\n${aiLines}\n\nRecommendation: Accept the recording and automated email setup items first so future meetings capture notes automatically.`;
  }

  if (lower.includes('recap') || lower.includes('status report') || lower.includes('brief')) {
    return `Weekly Action Items Summary:\n• Open action items: ${openItems.length} (${aiItems.length} AI suggestions awaiting review)\n• Completed items: ${completedItems.length}\n• Overdue items: ${overdueItems.length}\n\nActive meetings referenced:\n• Getting Started with Fellow (${aiItems.length} suggestions)\n• Interview with Fellow Insights Inc. (Inbox)`;
  }

  if (lower.includes('brag')) {
    const completedList = completedItems.length
      ? completedItems.map((i) => `• Completed: ${i.text}`).join('\n')
      : '• Set up Simon Amable’s Workspace and synced calendar meetings\n• Captured automated notes for Getting Started with Fellow & Interview with Fellow Insights Inc.';
    return `Brag Doc Draft:\n${completedList}\n\nNext wins to close out:\n• Finalize Fellow AI Notetaker recording preferences\n• Clear ${overdueItems.length} overdue item(s) before end of week`;
  }

  if (lower.includes('who has action items') || lower.includes('meeting')) {
    const meetingItems = allItems.filter((i) => i.meetingTitle);
    const list = meetingItems
      .slice(0, 5)
      .map(
        (i) =>
          `• ${i.assigneeName}: ${i.text}${i.meetingTimestamp ? ` ${i.meetingTimestamp}` : ''}`,
      )
      .join('\n');
    return `Action items linked to your recent meetings (${meetingItems.length}):\n${list || '• No meeting-linked action items found.'}`;
  }

  return `Based on your workspace (${openItems.length} open, ${completedItems.length} completed):\n• ${aiItems.length} AI suggestion(s) are ready to accept or dismiss.\n• ${overdueItems.length} item(s) are past due${overdueItems[0] ? ` (${overdueItems[0].dueDate})` : ''}.\n• Ask me to summarize priorities, draft a weekly status report, or review meeting follow-ups.`;
}

const FEATURED_SHORTCUTS = ASK_FELLOW_SHORTCUTS.filter((s) => s.featured !== false);

export function AskFellowPanel({
  isOpen,
  isMobileDrawer = false,
  onClose,
  groups,
  width,
  onResizeWidth,
}: AskFellowPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [slashPickerOpen, setSlashPickerOpen] = useState(false);
  const [attachedContext, setAttachedContext] = useState<string | null>(null);
  const [savedChats, setSavedChats] = useState<SavedChat[]>(INITIAL_SAVED_CHATS);
  const [isDragging, setIsDragging] = useState(false);

  const prefersReducedMotion = useReducedMotion();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const composerAreaRef = useRef<HTMLDivElement>(null);

  const hasMessages = messages.length > 0;
  const layoutScope = isMobileDrawer ? 'ask-fellow-mobile' : 'ask-fellow-desktop';

  const marbleSpring = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 300, damping: 27, mass: 0.88 };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!slashPickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (composerAreaRef.current && !composerAreaRef.current.contains(e.target as Node)) {
        setSlashPickerOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSlashPickerOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [slashPickerOpen]);

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: MouseEvent) => {
      const nextWidth = Math.min(540, Math.max(300, window.innerWidth - e.clientX - 8));
      onResizeWidth(nextWidth);
    };
    const handleUp = () => setIsDragging(false);
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp);
    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleUp);
    };
  }, [isDragging, onResizeWidth]);

  if (!isOpen) return null;

  const openShortcutsInComposer = () => {
    setSlashPickerOpen(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const sendPrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const nowLabel = 'Just now';
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: attachedContext ? `[${attachedContext}] ${trimmed}` : trimmed,
      timestamp: nowLabel,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      content: generateLocalAssistantReply(trimmed, groups),
      timestamp: nowLabel,
    };

    const updatedMessages = [...messages, userMsg, replyMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setAttachedContext(null);
    setSlashPickerOpen(false);

    setSavedChats((prev) => {
      const title = trimmed.slice(0, 42);
      const next: SavedChat = {
        id: `chat-${Date.now()}`,
        title,
        updatedAt: 'Just now',
        messages: updatedMessages,
      };
      return [next, ...prev.slice(0, 5)];
    });
  };

  const panelBody = (
    <LayoutGroup id={layoutScope}>
      <div
        className={`flex flex-col h-full bg-[rgb(24,34,38)] relative select-none ${
          isMobileDrawer
            ? 'rounded-t-[20px] border-t border-[rgb(59,71,77)]'
            : 'rounded-[8px] shadow-[0_9px_20px_rgba(0,0,0,0.25)]'
        }`}
      >
        {/* Mobile Pull Handle */}
        {isMobileDrawer && (
          <div className="flex justify-center pt-[10px] pb-[2px] shrink-0">
            <span
              aria-hidden="true"
              className="w-[36px] h-[4px] rounded-full bg-[rgba(180,196,204,0.26)]"
            />
          </div>
        )}

        {/* Desktop Resize Handle */}
        {!isMobileDrawer && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize Ask Fellow panel"
            onMouseDown={() => setIsDragging(true)}
            className="absolute -left-[4px] top-0 bottom-0 w-[8px] cursor-ew-resize z-20 group"
          >
            <div className="w-[2px] h-full mx-auto bg-transparent group-hover:bg-[rgba(116,102,240,0.55)] transition-colors" />
          </div>
        )}

        {/* Header: Marble morphs smoothly into top-left slot and shifts title rightward once chat starts */}
        <div
          className={`flex items-center justify-between ${
            isMobileDrawer ? 'h-[52px] pl-[20px] pr-[16px]' : 'h-[60px] pl-[22px] pr-[16px]'
          } shrink-0 relative z-20`}
        >
          <div className="flex items-center gap-[8px] min-w-0">
            {hasMessages && (
              <motion.div
                layoutId={`${layoutScope}-marble`}
                transition={marbleSpring}
                className="shrink-0 flex items-center justify-center relative z-30"
              >
                <FellowMarbleIcon size={22} palette="fellow" seed={2.4} />
              </motion.div>
            )}
            <motion.span
              layout="position"
              transition={marbleSpring}
              className="font-display text-[14.496px] font-medium leading-[20.7px] text-white"
            >
              Ask Fellow
            </motion.span>
          </div>

          <div className="flex items-center gap-[6px]">
            <AnimatePresence initial={false}>
              {hasMessages && (
                <motion.button
                  key="new-chat"
                  type="button"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setMessages([])}
                  className="text-[11.5px] font-medium text-[rgb(143,182,246)] hover:text-white px-[7px] py-[3px] rounded-[5px] hover:bg-[rgba(245,245,247,0.06)] transition-colors cursor-pointer"
                >
                  New chat
                </motion.button>
              )}
            </AnimatePresence>

            <div className="relative">
              <button
                type="button"
                aria-label="Previous Chats"
                title="Previous Chats"
                onClick={() => setHistoryOpen((v) => !v)}
                className="IconButton-module__button__OB-PR fellow-icon-btn w-[26px] h-[26px] rounded-[6px] inline-flex items-center justify-center text-[rgb(180,196,204)] hover:text-white cursor-pointer"
              >
                <ClockRotateLeftIcon size={14} />
              </button>

              {historyOpen && (
                <div className="absolute right-0 top-[32px] w-[240px] rounded-[10px] bg-[rgb(16,22,26)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-[6px] z-50">
                  <div className="px-[8px] py-[5px] text-[11px] font-medium uppercase tracking-wider text-[rgb(154,171,178)]">
                    Previous Chats
                  </div>
                  {savedChats.map((chat) => (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => {
                        setMessages(chat.messages);
                        setHistoryOpen(false);
                      }}
                      className="w-full text-left px-[8px] py-[7px] rounded-[6px] hover:bg-[rgba(245,245,247,0.08)] transition-colors cursor-pointer"
                    >
                      <div className="text-[12.5px] text-white truncate">{chat.title}</div>
                      <div className="text-[11px] text-[rgb(154,171,178)]">{chat.updatedAt}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Close Ask Fellow"
              title="Close"
              onClick={onClose}
              className="IconButton-module__button__OB-PR fellow-icon-btn w-[26px] h-[26px] rounded-[6px] inline-flex items-center justify-center text-[rgb(180,196,204)] hover:text-white cursor-pointer"
            >
              <XmarkIcon size={14} />
            </button>
          </div>
        </div>

        {/* Main Body: Centered Hero Marble + Wrapped Shortcuts OR Conversation Thread */}
        <div
          className={`styledScroll flex-1 min-h-0 px-[20px] pb-[8px] flex flex-col select-text ${
            hasMessages ? 'overflow-y-auto justify-end' : 'overflow-y-auto justify-center'
          }`}
        >
          {!hasMessages ? (
            <div className="flex flex-col items-center justify-center text-center py-[12px] my-auto">
              {/* Centered Large Marble Emblem (springs to top-left on chat start) */}
              <motion.div
                layoutId={`${layoutScope}-marble`}
                transition={marbleSpring}
                className="mb-[22px] relative z-30"
              >
                <FellowMarbleIcon
                  size={isMobileDrawer ? 58 : 64}
                  palette="fellow"
                  seed={2.4}
                  glow
                />
              </motion.div>

              {/* Refined Slash Shortcuts Divider Cue */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex items-center justify-center gap-[8px] w-full max-w-[248px] mb-[12px]"
              >
                <span aria-hidden="true" className="h-[1px] flex-1 bg-[rgba(154,171,178,0.16)]" />
                <button
                  type="button"
                  onClick={openShortcutsInComposer}
                  className="inline-flex items-center gap-[5px] text-[11.5px] font-medium tracking-[0.01em] text-[rgb(154,171,178)] hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0"
                >
                  <kbd className="inline-flex items-center justify-center w-[16px] h-[16px] rounded-[4px] bg-[rgba(245,245,247,0.06)] border border-[rgba(154,171,178,0.24)] text-[10px] font-mono text-[rgb(180,196,204)]">
                    /
                  </kbd>
                  <span>Shortcuts</span>
                </button>
                <span aria-hidden="true" className="h-[1px] flex-1 bg-[rgba(154,171,178,0.16)]" />
              </motion.div>

              {/* Wrapped Row of Action Suggestions + "More" as Last Option */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.04, ease: 'easeOut' }}
                className="flex flex-wrap items-center justify-center gap-[7px] w-full max-w-[360px]"
              >
                {FEATURED_SHORTCUTS.map((shortcut) => (
                  <button
                    key={shortcut.id}
                    type="button"
                    onClick={() => sendPrompt(shortcut.prompt)}
                    className="Pill-module__pill__EBhNS Pill-module__bordered__TtzRx Pill-module__interactive__7yMdI inline-flex items-center gap-[7px] pl-[3px] pr-[10px] py-[3px] rounded-[8px] border border-[rgb(43,55,62)] bg-[rgba(16,22,26,0.42)] hover:border-[rgb(68,83,92)] text-[13px] leading-[19px] text-white transition-colors cursor-pointer"
                  >
                    <ShaderIconTile
                      palette={shortcut.shaderPalette}
                      seed={shortcut.shaderSeed}
                    >
                      <ShortcutIcon icon={shortcut.icon} size={14} />
                    </ShaderIconTile>
                    <span className="whitespace-nowrap">{shortcut.label}</span>
                  </button>
                ))}

                {/* "More" Option — Last Item — Triggers Front-Box Slash Shortcuts */}
                <button
                  type="button"
                  onClick={openShortcutsInComposer}
                  aria-expanded={slashPickerOpen}
                  aria-haspopup="menu"
                  className={`Pill-module__pill__EBhNS Pill-module__bordered__TtzRx Pill-module__interactive__7yMdI inline-flex items-center gap-[7px] pl-[3px] pr-[10px] py-[3px] rounded-[8px] border text-[13px] leading-[19px] text-white transition-colors cursor-pointer ${
                    slashPickerOpen
                      ? 'border-[rgba(143,182,246,0.55)] bg-[rgb(16,22,26)]'
                      : 'border-[rgb(43,55,62)] bg-[rgba(16,22,26,0.42)] hover:border-[rgb(68,83,92)]'
                  }`}
                >
                  <ShaderIconTile palette="slate" seed={12.5}>
                    <MoreDotsNavIcon size={15} />
                  </ShaderIconTile>
                  <span className="whitespace-nowrap">More</span>
                </button>
              </motion.div>
            </div>
          ) : (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="flex flex-col gap-[12px] py-[8px] mt-auto"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-[10px] px-[12px] py-[9px] text-[13px] leading-[19px] whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[rgba(89,148,242,0.18)] border border-[rgba(89,148,242,0.3)] text-white'
                        : 'bg-[rgb(16,22,26)] border border-[rgb(39,50,56)] text-[rgb(228,236,240)]'
                    }`}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </motion.div>
          )}
        </div>

        {/* Bottom Message Input Composer */}
        <div
          ref={composerAreaRef}
          className={`px-[16px] pt-[4px] shrink-0 relative ${
            isMobileDrawer ? 'pb-[20px]' : 'pb-[16px]'
          }`}
        >
          {/* Context Pill Row */}
          <div className="min-h-[26px] flex items-center gap-[6px] mb-[4px]">
            {attachedContext && (
              <span className="inline-flex items-center gap-[6px] px-[8px] py-[3px] rounded-[6px] bg-[rgba(116,102,240,0.16)] border border-[rgba(136,124,250,0.35)] text-[11.5px] text-[rgb(208,200,255)]">
                <span>{attachedContext}</span>
                <button
                  type="button"
                  aria-label="Remove attached context"
                  onClick={() => setAttachedContext(null)}
                  className="hover:text-white cursor-pointer"
                >
                  <XmarkIcon size={10} />
                </button>
              </span>
            )}
          </div>

          {/* Slash Shortcut Quick Picker Popover (triggered by More pill, / button, or typing /) */}
          <AnimatePresence>
            {slashPickerOpen && (
              <motion.div
                role="menu"
                aria-label="Ask Fellow shortcuts"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="absolute left-[16px] right-[16px] bottom-[126px] max-h-[280px] overflow-y-auto styledScroll rounded-[10px] bg-[rgb(16,22,26)] border border-[rgb(59,71,77)] shadow-[0_14px_34px_rgba(0,0,0,0.55)] p-[6px] z-40"
              >
                <div className="flex items-center justify-between px-[8px] py-[5px]">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[rgb(154,171,178)]">
                    Shortcuts
                  </span>
                  <span className="text-[10.5px] text-[rgb(130,148,156)]">Esc to close</span>
                </div>
                <div className="flex flex-col gap-[2px]">
                  {ASK_FELLOW_SHORTCUTS.map((s) => (
                    <button
                      key={s.id}
                      role="menuitem"
                      type="button"
                      onClick={() => sendPrompt(s.prompt)}
                      className="w-full flex items-center gap-[9px] px-[8px] py-[6px] rounded-[7px] text-[13px] text-white hover:bg-[rgba(245,245,247,0.08)] transition-colors cursor-pointer text-left"
                    >
                      <ShaderIconTile palette={s.shaderPalette} seed={s.shaderSeed}>
                        <ShortcutIcon icon={s.icon} size={14} />
                      </ShaderIconTile>
                      <span className="truncate">{s.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Nebula Marble Shader Border Frame */}
          <div className="MessageInput-module__messageInputContainer__dOd6- relative p-[1.5px] rounded-[10px] overflow-hidden transition-shadow">
            <NebulaMarbleCanvas
              palette="fellow"
              seed={3.7}
              speed={0.55}
              scale={1.55}
              className="absolute inset-0 w-full h-full opacity-85"
            />

            <div className="relative z-10 bg-[rgb(24,34,38)] rounded-[8.5px] pt-[12px] px-[10px]">
              <textarea
                ref={textareaRef}
                rows={2}
                value={inputValue}
                onChange={(e) => {
                  const val = e.target.value;
                  setInputValue(val);
                  if (val === '/') {
                    setSlashPickerOpen(true);
                  } else if (slashPickerOpen && val.length > 0 && !val.startsWith('/')) {
                    setSlashPickerOpen(false);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendPrompt(inputValue);
                  }
                }}
                placeholder="Ask anything or type / for shortcuts…"
                aria-label="Ask Fellow a question"
                className="w-full min-h-[52px] max-h-[120px] resize-none bg-transparent border-0 outline-none text-[14px] leading-[20px] text-white placeholder:text-[rgb(154,171,178)]"
              />

              {/* Bottom Toolbar */}
              <div className="flex items-center justify-between py-[8px]">
                <div className="flex items-center gap-[8px]">
                  <button
                    type="button"
                    aria-label="Attach current action items context"
                    title="Attach action items context"
                    onClick={() =>
                      setAttachedContext((prev) =>
                        prev ? null : 'Action items (My items)',
                      )
                    }
                    className={`w-[24px] h-[24px] rounded-[6px] border inline-flex items-center justify-center transition-colors cursor-pointer ${
                      attachedContext
                        ? 'border-[rgba(145,134,255,0.6)] text-[rgb(208,200,255)] bg-[rgba(116,102,240,0.18)]'
                        : 'border-[rgb(59,71,77)] text-[rgb(180,196,204)] hover:text-white hover:bg-[rgba(245,245,247,0.06)]'
                    }`}
                  >
                    <PaperclipIcon size={12} />
                  </button>
                  <button
                    type="button"
                    aria-label="Browse shortcuts"
                    aria-expanded={slashPickerOpen}
                    title="Shortcuts (/)"
                    onClick={() => setSlashPickerOpen((v) => !v)}
                    className={`w-[24px] h-[24px] rounded-[6px] border inline-flex items-center justify-center transition-colors cursor-pointer ${
                      slashPickerOpen
                        ? 'border-[rgba(143,182,246,0.65)] text-[rgb(178,205,249)] bg-[rgba(89,148,242,0.18)]'
                        : 'border-[rgb(59,71,77)] text-[rgb(180,196,204)] hover:text-white hover:bg-[rgba(245,245,247,0.06)]'
                    }`}
                  >
                    <SlashForwardIcon size={11} />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Send message"
                  disabled={!inputValue.trim()}
                  onClick={() => sendPrompt(inputValue)}
                  className="relative w-[24px] h-[24px] rounded-[6px] inline-flex items-center justify-center text-white overflow-hidden disabled:opacity-45 disabled:cursor-default cursor-pointer transition-opacity ring-1 ring-inset ring-white/20"
                >
                  <NebulaMarbleCanvas
                    palette="fellow"
                    seed={5.4}
                    speed={0.8}
                    scale={2.0}
                    orbMode
                    className="absolute inset-0 w-full h-full"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[rgba(12,14,28,0.22)] pointer-events-none"
                  />
                  <ArrowUpIcon
                    size={12}
                    className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );

  if (isMobileDrawer) {
    return (
      <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end bg-black/55 backdrop-blur-[2px]">
        <div className="flex-1" onClick={onClose} />
        <motion.div
          initial={prefersReducedMotion ? false : { y: 40, opacity: 0.92 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          className="h-[82vh] w-full"
        >
          {panelBody}
        </motion.div>
      </div>
    );
  }

  return (
    <aside
      aria-label="Ask Fellow assistant panel"
      style={{ width: `${width}px` }}
      className="hidden md:block shrink-0 h-[calc(100%-8px)] mr-[8px] mb-[8px]"
    >
      {panelBody}
    </aside>
  );
}
