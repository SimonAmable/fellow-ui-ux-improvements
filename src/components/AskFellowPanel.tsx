import React, { useEffect, useRef, useState } from 'react';
import { ActionItemGroup, ChatMessage, SavedChat, ShortcutDefinition } from '../types';
import { ASK_FELLOW_SHORTCUTS, INITIAL_SAVED_CHATS } from '../data/initialData';
import {
  ArrowUpIcon,
  AskFellowFilledGradientIcon,
  BullseyeIcon,
  ChartLineIcon,
  ClockRotateLeftIcon,
  CommentIcon,
  PaperclipIcon,
  SlashForwardIcon,
  TrophyIcon,
  UserGraduateIcon,
  XmarkIcon,
} from './Icons';

interface AskFellowPanelProps {
  isOpen: boolean;
  isMobileDrawer?: boolean;
  onClose: () => void;
  groups: ActionItemGroup[];
  width: number;
  onResizeWidth: (width: number) => void;
}

function ShortcutIcon({ icon }: { icon: ShortcutDefinition['icon'] }) {
  switch (icon) {
    case 'comment':
      return <CommentIcon size={12} />;
    case 'user-graduate':
      return <UserGraduateIcon size={12} />;
    case 'bullseye':
      return <BullseyeIcon size={12} />;
    case 'trophy':
      return <TrophyIcon size={12} />;
    case 'chart-line':
      return <ChartLineIcon size={12} />;
  }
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

  if (lower.includes('recap') || lower.includes('status report')) {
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

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
    <div
      className={`flex flex-col h-full bg-[rgb(24,34,38)] relative select-none ${
        isMobileDrawer
          ? 'rounded-t-[18px] border-t border-[rgb(59,71,77)]'
          : 'rounded-[8px] shadow-[0_9px_20px_rgba(0,0,0,0.25)]'
      }`}
    >
      {/* Desktop Resize Handle */}
      {!isMobileDrawer && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize Ask Fellow panel"
          onMouseDown={() => setIsDragging(true)}
          className="absolute -left-[4px] top-0 bottom-0 w-[8px] cursor-ew-resize z-20 group"
        >
          <div className="w-[2px] h-full mx-auto bg-transparent group-hover:bg-[rgba(139,92,246,0.5)] transition-colors" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between h-[62px] pl-[24px] pr-[16px] py-[16px] shrink-0 relative">
        <div className="flex items-center gap-[8px]">
          <AskFellowFilledGradientIcon
            size={20}
            idSuffix={isMobileDrawer ? 'mobile-drawer' : 'desktop-panel'}
          />
          <span className="font-display text-[14.496px] font-medium leading-[20.7px] text-white">
            Ask Fellow
          </span>
        </div>

        <div className="flex items-center gap-[6px]">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="text-[11.5px] font-medium text-[rgb(143,182,246)] hover:text-white px-[6px] py-[3px] rounded-[5px] hover:bg-[rgba(245,245,247,0.06)] transition-colors cursor-pointer"
            >
              New chat
            </button>
          )}
          <div className="relative">
            <button
              type="button"
              aria-label="Previous Chats"
              title="Previous Chats"
              onClick={() => setHistoryOpen((v) => !v)}
              className="IconButton-module__button__OB-PR fellow-icon-btn w-[24px] h-[24px] rounded-[6px] inline-flex items-center justify-center text-[rgb(180,196,204)] hover:text-white cursor-pointer"
            >
              <ClockRotateLeftIcon size={14} />
            </button>

            {historyOpen && (
              <div className="absolute right-0 top-[30px] w-[240px] rounded-[10px] bg-[rgb(16,22,26)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-[6px] z-50">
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
            className="IconButton-module__button__OB-PR fellow-icon-btn w-[24px] h-[24px] rounded-[6px] inline-flex items-center justify-center text-[rgb(180,196,204)] hover:text-white cursor-pointer"
          >
            <XmarkIcon size={14} />
          </button>
        </div>
      </div>

      {/* Scrollable Body (Shortcuts Landing OR Conversation Thread) */}
      <div className="styledScroll flex-1 overflow-y-auto px-[20px] pb-[8px] flex flex-col justify-end select-text">
        {messages.length === 0 ? (
          <div className="LandingPage-module__landingPageSnippetSection__hVB3S flex flex-col gap-[8px] pb-[8px]">
            <div className="flex items-center justify-between px-[2px]">
              <div className="flex items-center gap-[6px] font-display text-[12px] font-medium text-[rgb(180,196,204)]">
                <SlashForwardIcon size={10} className="text-[rgb(154,171,178)]" />
                <span>Shortcuts</span>
              </div>
              <button
                type="button"
                onClick={() => setSlashPickerOpen((v) => !v)}
                className="LandingPage-module__allShortcutsButton__5opEs opacity-0 text-[12px] font-medium text-[rgb(143,182,246)] hover:underline transition-opacity cursor-pointer bg-transparent border-0 p-0"
              >
                All shortcuts
              </button>
            </div>

            <div className="flex flex-col items-start gap-[6px]">
              {ASK_FELLOW_SHORTCUTS.map((shortcut) => (
                <button
                  key={shortcut.id}
                  type="button"
                  onClick={() => sendPrompt(shortcut.prompt)}
                  className="Pill-module__pill__EBhNS Pill-module__bordered__TtzRx Pill-module__interactive__7yMdI inline-flex items-center gap-[6px] pl-[3px] pr-[9px] py-[3px] rounded-[8px] border border-[rgb(39,50,56)] bg-transparent text-[14px] leading-[20px] text-white transition-colors cursor-pointer"
                >
                  <span
                    className="w-[24px] h-[24px] rounded-[6px] inline-flex items-center justify-center text-white shrink-0"
                    style={{ backgroundImage: shortcut.gradient }}
                  >
                    <ShortcutIcon icon={shortcut.icon} />
                  </span>
                  <span>{shortcut.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-[12px] py-[8px] my-auto">
            {messages.map((msg) => (
              <div
                key={msg.id}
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
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Message Input Composer */}
      <div className="px-[16px] pb-[16px] pt-[4px] shrink-0 relative">
        {/* Reserved 30px Context Pill Row */}
        <div className="min-h-[30px] flex items-center gap-[6px] mb-[2px]">
          {attachedContext && (
            <span className="inline-flex items-center gap-[6px] px-[8px] py-[3px] rounded-[6px] bg-[rgba(139,92,246,0.16)] border border-[rgba(139,92,246,0.35)] text-[11.5px] text-[rgb(197,185,250)]">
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

        {/* Slash Shortcut Quick Picker Popover */}
        {slashPickerOpen && (
          <div className="absolute left-[16px] right-[16px] bottom-[122px] rounded-[10px] bg-[rgb(16,22,26)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-[6px] z-40">
            <div className="px-[8px] py-[4px] text-[11px] font-medium text-[rgb(154,171,178)]">
              Run a shortcut
            </div>
            {ASK_FELLOW_SHORTCUTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => sendPrompt(s.prompt)}
                className="w-full flex items-center gap-[8px] px-[8px] py-[6px] rounded-[6px] text-[13px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
              >
                <span
                  className="w-[20px] h-[20px] rounded-[5px] inline-flex items-center justify-center text-white shrink-0"
                  style={{ backgroundImage: s.gradient }}
                >
                  <ShortcutIcon icon={s.icon} />
                </span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* 2px Gradient Border Container */}
        <div
          className="MessageInput-module__messageInputContainer__dOd6- p-[2px] rounded-[10px] transition-shadow"
          style={{
            backgroundImage: 'linear-gradient(90deg, rgb(139, 92, 246), rgb(89, 148, 242))',
          }}
        >
          <div className="bg-[rgb(24,34,38)] rounded-[8px] pt-[12px] px-[10px]">
            <textarea
              ref={textareaRef}
              rows={2}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendPrompt(inputValue);
                }
              }}
              placeholder="Who has action items from this meeting?"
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
                  className={`w-[22px] h-[22px] rounded-[6px] border inline-flex items-center justify-center transition-colors cursor-pointer ${
                    attachedContext
                      ? 'border-[rgb(139,92,246)] text-[rgb(197,185,250)] bg-[rgba(139,92,246,0.16)]'
                      : 'border-[rgb(59,71,77)] text-[rgb(180,196,204)] hover:text-white hover:bg-[rgba(245,245,247,0.06)]'
                  }`}
                >
                  <PaperclipIcon size={11} />
                </button>
                <button
                  type="button"
                  aria-label="Browse shortcuts"
                  title="Shortcuts"
                  onClick={() => setSlashPickerOpen((v) => !v)}
                  className={`w-[22px] h-[22px] rounded-[6px] border inline-flex items-center justify-center transition-colors cursor-pointer ${
                    slashPickerOpen
                      ? 'border-[rgb(89,148,242)] text-[rgb(143,182,246)] bg-[rgba(89,148,242,0.16)]'
                      : 'border-[rgb(59,71,77)] text-[rgb(180,196,204)] hover:text-white hover:bg-[rgba(245,245,247,0.06)]'
                  }`}
                >
                  <SlashForwardIcon size={10} />
                </button>
              </div>

              <button
                type="button"
                aria-label="Send message"
                disabled={!inputValue.trim()}
                onClick={() => sendPrompt(inputValue)}
                className="fellow-primary-btn w-[22px] h-[22px] rounded-[6px] inline-flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-default cursor-pointer"
              >
                <ArrowUpIcon size={11} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isMobileDrawer) {
    return (
      <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end bg-black/55 backdrop-blur-[2px]">
        <div className="flex-1" onClick={onClose} />
        <div className="h-[78vh] w-full">{panelBody}</div>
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
