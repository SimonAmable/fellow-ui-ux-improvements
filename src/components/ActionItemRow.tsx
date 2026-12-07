import React, { useEffect, useRef, useState } from 'react';
import { ActionItem, ActionItemGroup } from '../types';
import { Avatar } from './Avatar';
import { ClockIcon, EllipsisVerticalIcon, NoteCheckbox } from './Icons';

interface ActionItemRowProps {
  item: ActionItem;
  groupId: string;
  allGroups: ActionItemGroup[];
  onToggleComplete: (groupId: string, itemId: string) => void;
  onUpdateText: (groupId: string, itemId: string, text: string) => void;
  onUpdateDueDate: (
    groupId: string,
    itemId: string,
    dueDate: string | undefined,
    isOverdue?: boolean,
  ) => void;
  onMoveItem: (fromGroupId: string, toGroupId: string, itemId: string) => void;
  onAcceptAiItem?: (itemId: string) => void;
  onDeleteItem: (groupId: string, itemId: string) => void;
  onMeetingClick?: (title: string, timestamp?: string) => void;
}

const DUE_DATE_PRESETS = [
  { label: 'Today', value: 'Sun, Dec 6', overdue: false },
  { label: 'Tomorrow', value: 'Mon, Dec 7', overdue: false },
  { label: 'Next week', value: 'Mon, Dec 14', overdue: false },
  { label: 'Overdue (Nov 14)', value: 'Sat, Nov 14', overdue: true },
];

export function ActionItemRow({
  item,
  groupId,
  allGroups,
  onToggleComplete,
  onUpdateText,
  onUpdateDueDate,
  onMoveItem,
  onAcceptAiItem,
  onDeleteItem,
  onMeetingClick,
}: ActionItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(item.text);
  const [openPopover, setOpenPopover] = useState<'due' | 'menu' | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftText(item.text);
  }, [item.text]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (!openPopover) return;
    const handleOutside = (e: MouseEvent) => {
      if (rowRef.current && !rowRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openPopover]);

  const commitEdit = () => {
    const trimmed = draftText.trim();
    if (trimmed && trimmed !== item.text) {
      onUpdateText(groupId, item.id, trimmed);
    } else {
      setDraftText(item.text);
    }
    setIsEditing(false);
  };

  const targetMoveGroups = allGroups.filter(
    (g) => g.kind !== 'ai-suggestions' && g.id !== groupId,
  );

  return (
    <div
      ref={rowRef}
      className={`ActionItem-module__actionItem__-Kxu9 ${
        item.isAiSuggestion ? 'ActionItem-module__aiActionItem__KhYjM' : ''
      } group relative flex items-start gap-[10px] rounded-[8px] px-[16px] py-[6px] md:px-[10px] md:py-[6px] transition-colors duration-100`}
    >
      {/* Checkbox */}
      <div className="pt-[1px] md:pt-[1px] shrink-0">
        <NoteCheckbox
          checked={item.completed}
          isAi={Boolean(item.isAiSuggestion)}
          onChange={() => onToggleComplete(groupId, item.id)}
          ariaLabel={`Mark "${item.text}" as ${item.completed ? 'incomplete' : 'complete'}`}
        />
      </div>

      {/* Text + Metadata + Mobile Due Date */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEdit();
              if (e.key === 'Escape') {
                setDraftText(item.text);
                setIsEditing(false);
              }
            }}
            className="w-full bg-[rgb(16,22,26)] text-white text-[15px] md:text-[14px] leading-[20.625px] md:leading-[20px] px-[8px] py-[2px] -ml-[8px] rounded-[4px] border border-[rgb(89,148,242)] outline-none"
          />
        ) : (
          <div
            onDoubleClick={() => setIsEditing(true)}
            className={`text-[15px] md:text-[14px] leading-[20.625px] md:leading-[20px] break-words transition-opacity ${
              item.completed
                ? 'line-through text-[rgb(154,171,178)] opacity-65'
                : 'text-white'
            }`}
          >
            {item.text}
          </div>
        )}

        {/* Mobile inline due date chip */}
        {item.dueDate && (
          <div className="mt-[6px] md:hidden">
            <button
              type="button"
              onClick={() => setOpenPopover((p) => (p === 'due' ? null : 'due'))}
              className={`inline-flex items-center gap-[5px] h-[24px] px-[8px] rounded-[6px] bg-[rgba(245,245,247,0.06)] text-[12px] font-semibold leading-[16px] cursor-pointer ${
                item.isOverdue ? 'text-[rgb(250,130,131)]' : 'text-[rgb(180,196,204)]'
              }`}
            >
              <ClockIcon size={12} />
              <span>{item.dueDate}</span>
            </button>
          </div>
        )}

        {/* Desktop metadata subtitle */}
        {(item.meetingTitle || item.noSeries) && (
          <div className="ActionItem-module__meta__BnFVU hidden md:flex items-center gap-[5px] mt-[2px] text-[12px] leading-[16px] text-[rgb(154,171,178)]">
            {item.meetingTitle ? (
              <>
                <button
                  type="button"
                  onClick={() => onMeetingClick?.(item.meetingTitle!, item.meetingTimestamp)}
                  className="ActionItemMeta-module__meetingsLink__uAyT7 inline-flex items-center gap-[4px] text-[rgb(154,171,178)] transition-colors cursor-pointer bg-transparent border-0 p-0 text-left"
                >
                  <span>{item.meetingTitle}</span>
                  {item.meetingTimestamp && (
                    <strong className="font-semibold text-[rgb(180,196,204)]">
                      {item.meetingTimestamp}
                    </strong>
                  )}
                </button>
                {item.ageLabel && (
                  <>
                    <span className="opacity-65">·</span>
                    <span className="opacity-75 transition-opacity">{item.ageLabel}</span>
                  </>
                )}
              </>
            ) : (
              <span className="opacity-75 transition-opacity">No series</span>
            )}
          </div>
        )}
      </div>

      {/* Right side actions */}
      <div className="ActionItem-module__actions__AF9yJ relative flex items-center gap-[4px] shrink-0 ml-[4px]">
        {/* Desktop Due Date Pill OR Hover Clock Icon */}
        {item.dueDate ? (
          <button
            type="button"
            onClick={() => setOpenPopover((p) => (p === 'due' ? null : 'due'))}
            className={`hidden md:inline-flex items-center gap-[5px] h-[24px] px-[8px] rounded-[6px] bg-[rgba(245,245,247,0.06)] hover:bg-[rgba(245,245,247,0.1)] text-[12px] font-semibold leading-[16px] transition-colors cursor-pointer ${
              item.isOverdue ? 'text-[rgb(250,130,131)]' : 'text-[rgb(180,196,204)]'
            }`}
          >
            <ClockIcon size={12} />
            <span>{item.dueDate}</span>
          </button>
        ) : (
          <button
            type="button"
            aria-label="Set due date"
            onClick={() => setOpenPopover((p) => (p === 'due' ? null : 'due'))}
            className={`ActionItemActions-module__actionsClock__uDtGW hidden md:inline-flex items-center justify-center w-[26px] h-[26px] rounded-[6px] text-[rgb(180,196,204)] transition-opacity cursor-pointer ${
              openPopover === 'due' ? 'opacity-100 bg-[rgba(59,71,77,0.5)]' : 'opacity-0'
            }`}
          >
            <ClockIcon size={14} />
          </button>
        )}

        {/* Desktop Assignee Avatar (opacity 0.3 at rest, 1 on hover) */}
        <button
          type="button"
          title={`Assigned to ${item.assigneeName}`}
          aria-label={`Assigned to ${item.assigneeName}`}
          onClick={() => setOpenPopover((p) => (p === 'menu' ? null : 'menu'))}
          className="ActionItemActions-module__actionsAssignee__JrHZ2 hidden md:inline-flex items-center justify-center w-[26px] h-[26px] rounded-full opacity-30 transition-opacity cursor-pointer"
        >
          <Avatar
            src={item.assigneeAvatar}
            alt={item.assigneeName}
            initials={item.assigneeInitials}
            bgColor={item.assigneeColor || '#596FFF'}
            className="w-[24px] h-[24px] rounded-full"
            textClassName="text-[10px] font-semibold"
          />
        </button>

        {/* Vertical Kebab Menu Trigger (Desktop: hover reveal; Mobile: always visible) */}
        <button
          type="button"
          aria-label="Action item options"
          onClick={() => setOpenPopover((p) => (p === 'menu' ? null : 'menu'))}
          className={`ActionItemActions-module__actionsKebab__CpZYY inline-flex items-center justify-center w-[30px] h-[30px] md:w-[26px] md:h-[26px] rounded-[6px] text-[rgb(180,196,204)] transition-opacity cursor-pointer ${
            openPopover === 'menu'
              ? 'opacity-100 bg-[rgba(59,71,77,0.5)]'
              : 'opacity-100 md:opacity-0'
          }`}
        >
          <EllipsisVerticalIcon size={14} />
        </button>

        {/* Due Date Popover */}
        {openPopover === 'due' && (
          <div className="absolute right-0 top-[30px] w-[190px] rounded-[8px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_28px_rgba(0,0,0,0.45)] p-[6px] z-40">
            <div className="px-[8px] py-[4px] text-[11px] font-medium uppercase tracking-wider text-[rgb(154,171,178)]">
              Due date
            </div>
            {DUE_DATE_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => {
                  onUpdateDueDate(groupId, item.id, preset.value, preset.overdue);
                  setOpenPopover(null);
                }}
                className="w-full flex items-center justify-between px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
              >
                <span>{preset.label}</span>
                <span
                  className={`text-[11px] ${
                    preset.overdue ? 'text-[rgb(250,130,131)]' : 'text-[rgb(154,171,178)]'
                  }`}
                >
                  {preset.value}
                </span>
              </button>
            ))}
            {item.dueDate && (
              <>
                <div className="my-[4px] border-t border-[rgb(39,50,56)]" />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateDueDate(groupId, item.id, undefined, false);
                    setOpenPopover(null);
                  }}
                  className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-[rgb(250,130,131)] hover:bg-[rgba(250,130,131,0.1)] cursor-pointer"
                >
                  Clear due date
                </button>
              </>
            )}
          </div>
        )}

        {/* Kebab Actions Popover */}
        {openPopover === 'menu' && (
          <div className="absolute right-0 top-[30px] w-[205px] rounded-[8px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_28px_rgba(0,0,0,0.45)] p-[6px] z-40">
            {item.isAiSuggestion && onAcceptAiItem && (
              <button
                type="button"
                onClick={() => {
                  onAcceptAiItem(item.id);
                  setOpenPopover(null);
                }}
                className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-[rgb(197,185,250)] hover:bg-[rgba(197,185,250,0.12)] cursor-pointer"
              >
                Accept suggestion to Inbox
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                setIsEditing(true);
              }}
              className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
            >
              Edit text
            </button>
            <button
              type="button"
              onClick={() => setOpenPopover('due')}
              className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
            >
              {item.dueDate ? 'Change due date' : 'Add due date'}
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleComplete(groupId, item.id);
                setOpenPopover(null);
              }}
              className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
            >
              {item.completed ? 'Mark as incomplete' : 'Mark as complete'}
            </button>

            {targetMoveGroups.length > 0 && (
              <>
                <div className="my-[4px] border-t border-[rgb(39,50,56)]" />
                <div className="px-[8px] py-[3px] text-[11px] text-[rgb(154,171,178)]">
                  Move to group
                </div>
                {targetMoveGroups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onMoveItem(groupId, g.id, item.id);
                      setOpenPopover(null);
                    }}
                    className="w-full text-left px-[8px] py-[5px] rounded-[6px] text-[12.5px] text-[rgb(180,196,204)] hover:bg-[rgba(245,245,247,0.08)] hover:text-white truncate cursor-pointer"
                  >
                    {g.title}
                  </button>
                ))}
              </>
            )}

            <div className="my-[4px] border-t border-[rgb(39,50,56)]" />
            <button
              type="button"
              onClick={() => {
                onDeleteItem(groupId, item.id);
                setOpenPopover(null);
              }}
              className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-[rgb(250,130,131)] hover:bg-[rgba(250,130,131,0.1)] cursor-pointer"
            >
              {item.isAiSuggestion ? 'Dismiss suggestion' : 'Delete action item'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
