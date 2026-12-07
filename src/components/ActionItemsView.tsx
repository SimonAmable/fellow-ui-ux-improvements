import React, { useEffect, useRef, useState } from 'react';
import { ActionItemGroup, ActionItemsTab, CompletionFilter } from '../types';
import { AI_SUGGESTIONS_BG_URL } from '../data/initialData';
import { ActionItemRow } from './ActionItemRow';
import {
  CheckDoubleIcon,
  ChevronDownIcon,
  EllipsisVerticalIcon,
  InboxIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SlidersIcon,
  SparklesIcon,
  TrashCanIcon,
  XmarkIcon,
} from './Icons';

interface ActionItemsViewProps {
  activeTab: ActionItemsTab;
  onTabChange: (tab: ActionItemsTab) => void;
  groups: ActionItemGroup[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  completionFilter: CompletionFilter;
  onCompletionFilterChange: (f: CompletionFilter) => void;
  onlyOverdue: boolean;
  onOnlyOverdueChange: (v: boolean) => void;
  onToggleCollapse: (groupId: string) => void;
  onToggleComplete: (groupId: string, itemId: string) => void;
  onUpdateText: (groupId: string, itemId: string, text: string) => void;
  onUpdateDueDate: (
    groupId: string,
    itemId: string,
    dueDate: string | undefined,
    isOverdue?: boolean,
  ) => void;
  onMoveItem: (fromGroupId: string, toGroupId: string, itemId: string) => void;
  onAddItem: (groupId: string, text: string) => void;
  onDeleteItem: (groupId: string, itemId: string) => void;
  onAcceptAllAi: () => void;
  onDismissAllAi: () => void;
  onAcceptAiItem: (itemId: string) => void;
  onCreateGroup: (title: string) => void;
  onRenameGroup: (groupId: string, title: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onMeetingClick: (title: string, timestamp?: string) => void;
}

export function ActionItemsView({
  activeTab,
  onTabChange,
  groups,
  searchQuery,
  onSearchChange,
  searchInputRef,
  completionFilter,
  onCompletionFilterChange,
  onlyOverdue,
  onOnlyOverdueChange,
  onToggleCollapse,
  onToggleComplete,
  onUpdateText,
  onUpdateDueDate,
  onMoveItem,
  onAddItem,
  onDeleteItem,
  onAcceptAllAi,
  onDismissAllAi,
  onAcceptAiItem,
  onCreateGroup,
  onRenameGroup,
  onDeleteGroup,
  onMeetingClick,
}: ActionItemsViewProps) {
  const [addingInGroupId, setAddingInGroupId] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [renamingGroupId, setRenamingGroupId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [openGroupMenuId, setOpenGroupMenuId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileTabDropdownOpen, setMobileTabDropdownOpen] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);
  const mobileTabRef = useRef<HTMLDivElement>(null);
  const groupMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFiltersOpen(false);
      }
      if (mobileTabRef.current && !mobileTabRef.current.contains(e.target as Node)) {
        setMobileTabDropdownOpen(false);
      }
      if (groupMenuRef.current && !groupMenuRef.current.contains(e.target as Node)) {
        setOpenGroupMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const activeFilterCount =
    (completionFilter !== 'all' ? 1 : 0) + (onlyOverdue ? 1 : 0);

  const filteredGroups = groups.map((group) => {
    const items = group.items.filter((item) => {
      if (completionFilter === 'incomplete' && item.completed) return false;
      if (completionFilter === 'completed' && !item.completed) return false;
      if (onlyOverdue && !item.isOverdue) return false;
      if (normalizedQuery) {
        const hay = `${item.text} ${item.meetingTitle || ''} ${item.assigneeName}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
    return { ...group, items };
  });

  const handleStartQuickAdd = (groupId?: string) => {
    const target =
      groupId ||
      groups.find((g) => g.kind === 'inbox')?.id ||
      groups.find((g) => g.kind !== 'ai-suggestions')?.id ||
      groups[0]?.id;
    if (!target) return;
    setAddingInGroupId(target);
    setNewItemText('');
  };

  const submitNewItem = (groupId: string) => {
    const trimmed = newItemText.trim();
    if (trimmed) {
      onAddItem(groupId, trimmed);
    }
    setNewItemText('');
    setAddingInGroupId(null);
  };

  const submitNewGroup = () => {
    const trimmed = newGroupTitle.trim();
    if (trimmed) {
      onCreateGroup(trimmed);
    }
    setNewGroupTitle('');
    setCreatingGroup(false);
  };

  const submitRenameGroup = (groupId: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onRenameGroup(groupId, trimmed);
    }
    setRenamingGroupId(null);
  };

  return (
    <section
      aria-label="Action items"
      className="flex flex-col flex-1 min-w-0 h-full bg-[rgb(24,34,38)] md:rounded-t-[8px] md:mr-[8px] md:shadow-[0_9px_20px_rgba(0,0,0,0.25)] overflow-hidden"
    >
      {/* Desktop Header */}
      <div className="hidden md:flex flex-col gap-[8px] px-[24px] pt-[16px] pb-[8px] shrink-0">
        {/* Row 1: Title + Primary CTA */}
        <div className="flex items-center justify-between min-h-[28px]">
          <h1 className="font-display text-[14.496px] font-medium leading-[20.7px] text-white m-0">
            Action items
          </h1>
          <button
            type="button"
            onClick={() => handleStartQuickAdd()}
            className="fellow-primary-btn inline-flex items-center gap-[6px] h-[28px] px-[12px] rounded-[6px] text-white text-[13px] font-medium leading-[18px] cursor-pointer"
          >
            <PlusIcon size={12} />
            <span>New action item</span>
          </button>
        </div>

        {/* Row 2: Tabs + Filters & Search */}
        <div className="flex items-center justify-between gap-[16px]">
          <div role="tablist" aria-label="Action item views" className="flex items-center gap-[14px]">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'my-items'}
              onClick={() => onTabChange('my-items')}
              className={`Tabs-module__tab__Ra7zN Tabs-module__tabHover__ebYSY ${
                activeTab === 'my-items' ? 'Tabs-module__tabActive__kYGJx' : ''
              } py-[6px] text-[14.496px] font-display font-medium leading-[20.7px] cursor-pointer bg-transparent border-0 transition-colors ${
                activeTab === 'my-items'
                  ? 'text-[rgb(143,182,246)]'
                  : 'text-[rgb(180,196,204)]'
              }`}
            >
              My items
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'assigned-to-others'}
              onClick={() => onTabChange('assigned-to-others')}
              className={`Tabs-module__tab__Ra7zN Tabs-module__tabHover__ebYSY ${
                activeTab === 'assigned-to-others' ? 'Tabs-module__tabActive__kYGJx' : ''
              } py-[6px] text-[14.496px] font-display font-medium leading-[20.7px] cursor-pointer bg-transparent border-0 transition-colors ${
                activeTab === 'assigned-to-others'
                  ? 'text-[rgb(143,182,246)]'
                  : 'text-[rgb(180,196,204)]'
              }`}
            >
              Assigned to others
            </button>
          </div>

          <div className="flex items-center gap-[8px]">
            {/* Filters */}
            <div ref={filterRef} className="relative">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="fellow-secondary-btn inline-flex items-center gap-[6px] h-[28px] px-[10px] rounded-[6px] text-white text-[13px] font-medium cursor-pointer"
              >
                <SlidersIcon size={12} className="text-[rgb(180,196,204)]" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="ml-[2px] px-[5px] py-[1px] rounded-full bg-[rgb(89,148,242)] text-[10px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {filtersOpen && (
                <div className="absolute right-0 top-[34px] w-[228px] rounded-[10px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.45)] p-[10px] z-40">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[rgb(154,171,178)] mb-[6px]">
                    Status
                  </div>
                  <div className="space-y-[2px]">
                    {(
                      [
                        ['all', 'All items'],
                        ['incomplete', 'Incomplete only'],
                        ['completed', 'Completed only'],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onCompletionFilterChange(value)}
                        className={`w-full flex items-center justify-between px-[8px] py-[6px] rounded-[6px] text-[12.5px] cursor-pointer ${
                          completionFilter === value
                            ? 'bg-[rgba(89,148,242,0.16)] text-[rgb(143,182,246)] font-medium'
                            : 'text-[rgb(180,196,204)] hover:bg-[rgba(245,245,247,0.06)] hover:text-white'
                        }`}
                      >
                        <span>{label}</span>
                        {completionFilter === value && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                  <div className="my-[8px] border-t border-[rgb(39,50,56)]" />
                  <label className="flex items-center justify-between px-[8px] py-[4px] text-[12.5px] text-white cursor-pointer">
                    <span>Overdue only</span>
                    <input
                      type="checkbox"
                      checked={onlyOverdue}
                      onChange={(e) => onOnlyOverdueChange(e.target.checked)}
                      className="accent-[rgb(89,148,242)] cursor-pointer"
                    />
                  </label>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onCompletionFilterChange('all');
                        onOnlyOverdueChange(false);
                      }}
                      className="mt-[8px] w-full text-center py-[5px] rounded-[6px] text-[12px] text-[rgb(143,182,246)] hover:bg-[rgba(245,245,247,0.06)] cursor-pointer"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Search Input */}
            <div className="Input-module__inputContainer__XGcwk Input-module__primary__8Z3XX flex items-center gap-[8px] h-[28px] w-[205px] px-[10px] rounded-[6px] border border-[rgb(59,71,77)] bg-[rgb(24,34,38)] transition-colors">
              <MagnifyingGlassIcon size={13} className="text-[rgb(154,171,178)] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search for items…"
                aria-label="Search for items"
                className="w-full bg-transparent border-0 outline-none text-[13px] text-white placeholder:text-[rgb(154,171,178)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  className="text-[rgb(154,171,178)] hover:text-white cursor-pointer"
                >
                  <XmarkIcon size={11} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Body (on Mobile includes Mobile Action Items Header right below sticky top bar) */}
      <div className="styledScroll flex-1 overflow-y-auto overflow-x-hidden">
        {/* Mobile Action Items Header */}
        <div className="flex md:hidden items-center justify-between h-[58px] px-[16px] py-[12px] pt-[64px]">
          <div ref={mobileTabRef} className="relative">
            <button
              type="button"
              onClick={() => setMobileTabDropdownOpen((v) => !v)}
              className="flex items-center gap-[8px] font-display text-[15px] font-medium leading-[22px] text-white cursor-pointer bg-transparent border-0 p-0"
            >
              <span>{activeTab === 'my-items' ? 'My items' : 'Assigned to others'}</span>
              <ChevronDownIcon size={13} className="text-[rgb(180,196,204)]" />
            </button>

            {mobileTabDropdownOpen && (
              <div className="absolute left-0 top-[34px] w-[200px] rounded-[10px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-[6px] z-40">
                <button
                  type="button"
                  onClick={() => {
                    onTabChange('my-items');
                    setMobileTabDropdownOpen(false);
                  }}
                  className={`w-full text-left px-[10px] py-[8px] rounded-[6px] text-[14px] cursor-pointer ${
                    activeTab === 'my-items'
                      ? 'bg-[rgba(89,148,242,0.15)] text-[rgb(143,182,246)] font-medium'
                      : 'text-white'
                  }`}
                >
                  My items
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTabChange('assigned-to-others');
                    setMobileTabDropdownOpen(false);
                  }}
                  className={`w-full text-left px-[10px] py-[8px] rounded-[6px] text-[14px] cursor-pointer ${
                    activeTab === 'assigned-to-others'
                      ? 'bg-[rgba(89,148,242,0.15)] text-[rgb(143,182,246)] font-medium'
                      : 'text-white'
                  }`}
                >
                  Assigned to others
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-[8px]">
            <button
              type="button"
              onClick={() =>
                onCompletionFilterChange(
                  completionFilter === 'all' ? 'incomplete' : 'all',
                )
              }
              className="fellow-secondary-btn inline-flex items-center gap-[6px] h-[34px] px-[12px] rounded-[8px] text-white text-[13px] font-medium cursor-pointer"
            >
              <SlidersIcon size={13} className="text-[rgb(180,196,204)]" />
              <span>
                {completionFilter === 'all' ? 'Filters' : 'Incomplete'}
              </span>
            </button>
            <button
              type="button"
              aria-label="New action item"
              onClick={() => handleStartQuickAdd()}
              className="fellow-primary-btn inline-flex items-center justify-center w-[34px] h-[34px] rounded-[8px] text-white cursor-pointer"
            >
              <PlusIcon size={14} />
            </button>
          </div>
        </div>

        {/* Active Mobile Search Chip */}
        {searchQuery && (
          <div className="flex md:hidden items-center justify-between mx-[16px] mt-[8px] px-[10px] py-[6px] rounded-[8px] bg-[rgba(245,245,247,0.06)] text-[13px] text-[rgb(180,196,204)]">
            <span>
              Filtering by &ldquo;<strong className="text-white">{searchQuery}</strong>&rdquo;
            </span>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-[rgb(143,182,246)] text-[12px] font-medium cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* Centered Content Container (max-width 1024px) */}
        <div className="max-w-[1024px] mx-auto w-full px-0 md:px-[24px] pt-[12px] md:pt-[24px] pb-[164px] md:pb-[64px]">
          <div className="flex flex-col gap-[24px]">
            {filteredGroups.map((group) => {
              const isAiGroup = group.kind === 'ai-suggestions';

              // Hide AI suggestions card when empty (e.g., all accepted/dismissed)
              if (isAiGroup && group.items.length === 0 && !normalizedQuery && activeFilterCount === 0) {
                return null;
              }

              const totalCount = group.items.length;

              return (
                <div
                  key={group.id}
                  style={
                    isAiGroup
                      ? {
                          backgroundImage: AI_SUGGESTIONS_BG_URL,
                          backgroundSize: 'cover',
                          backgroundPosition: '0px 50%',
                          backgroundRepeat: 'no-repeat',
                        }
                      : undefined
                  }
                  className={
                    isAiGroup
                      ? 'border-y md:border border-[rgba(255,255,255,0.04)] md:rounded-[12px] py-[16px] md:px-[16px] md:py-[20px]'
                      : ''
                  }
                >
                  {/* Group Header */}
                  <div className="ActionItemGroup-module__groupHeader__iufvn group/header flex items-center justify-between min-h-[32px] pl-[16px] pr-[12px] md:px-[6px] mb-[6px] relative">
                    <div className="flex items-center gap-[8px] min-w-0">
                      {/* Collapse Chevron Caret */}
                      <button
                        type="button"
                        aria-label={group.collapsed ? `Expand ${group.title}` : `Collapse ${group.title}`}
                        onClick={() => onToggleCollapse(group.id)}
                        className={`ActionItemGroup-module__collapseButtonCaret__K3zxB inline-flex items-center justify-center w-[22px] h-[22px] rounded-[4px] text-[rgb(180,196,204)] transition-all cursor-pointer shrink-0 ${
                          group.collapsed
                            ? 'opacity-100 -rotate-90'
                            : 'opacity-100 md:opacity-0'
                        }`}
                      >
                        <ChevronDownIcon size={11} />
                      </button>

                      {/* Group Icon (AI Sparkles or Inbox) */}
                      {isAiGroup && (
                        <SparklesIcon
                          size={14}
                          className="text-[rgb(197,185,250)] shrink-0"
                        />
                      )}
                      {group.kind === 'inbox' && (
                        <InboxIcon
                          size={14}
                          className="text-[rgb(180,196,204)] shrink-0"
                        />
                      )}

                      {/* Group Title or Inline Rename */}
                      {renamingGroupId === group.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => submitRenameGroup(group.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') submitRenameGroup(group.id);
                            if (e.key === 'Escape') setRenamingGroupId(null);
                          }}
                          className="bg-[rgb(16,22,26)] text-white font-display text-[14.5px] font-medium px-[8px] py-[2px] rounded-[4px] border border-[rgb(89,148,242)] outline-none"
                        />
                      ) : (
                        <h2
                          onClick={() => onToggleCollapse(group.id)}
                          className="font-display text-[15px] md:text-[14.496px] font-medium leading-[22px] md:leading-[20.7px] text-white m-0 truncate max-w-[145px] sm:max-w-[240px] md:max-w-none cursor-pointer"
                        >
                          {group.title}
                        </h2>
                      )}

                      {/* Item Count Badge */}
                      {totalCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[22px] h-[20px] px-[6px] rounded-[6px] bg-[rgba(245,245,247,0.06)] text-[12px] font-medium text-[rgb(180,196,204)] leading-none shrink-0">
                          {totalCount}
                        </span>
                      )}
                    </div>

                    {/* Group Header Right Controls (+ and Kebab) */}
                    {!isAiGroup && (
                      <div
                        ref={openGroupMenuId === group.id ? groupMenuRef : undefined}
                        className={`ActionItemGroup-module__groupHeaderRight__3fQCX flex items-center gap-[2px] transition-opacity ${
                          openGroupMenuId === group.id
                            ? 'opacity-100'
                            : 'opacity-100 md:opacity-0'
                        }`}
                      >
                        <button
                          type="button"
                          aria-label={`Add item to ${group.title}`}
                          onClick={() => handleStartQuickAdd(group.id)}
                          className="fellow-icon-btn inline-flex items-center justify-center w-[32px] h-[32px] md:w-[26px] md:h-[26px] rounded-[6px] text-[rgb(180,196,204)] hover:text-white cursor-pointer"
                        >
                          <PlusIcon size={13} />
                        </button>
                        <div className="relative">
                          <button
                            type="button"
                            aria-label={`${group.title} options`}
                            onClick={() =>
                              setOpenGroupMenuId((cur) => (cur === group.id ? null : group.id))
                            }
                            className="fellow-icon-btn inline-flex items-center justify-center w-[32px] h-[32px] md:w-[26px] md:h-[26px] rounded-[6px] text-[rgb(180,196,204)] hover:text-white cursor-pointer"
                          >
                            <EllipsisVerticalIcon size={13} />
                          </button>

                          {openGroupMenuId === group.id && (
                            <div className="absolute right-0 top-[30px] w-[176px] rounded-[8px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_12px_28px_rgba(0,0,0,0.45)] p-[6px] z-40">
                              <button
                                type="button"
                                onClick={() => {
                                  handleStartQuickAdd(group.id);
                                  setOpenGroupMenuId(null);
                                }}
                                className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
                              >
                                Add action item
                              </button>
                              {group.kind === 'custom' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenameDraft(group.title);
                                    setRenamingGroupId(group.id);
                                    setOpenGroupMenuId(null);
                                  }}
                                  className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
                                >
                                  Rename group
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  onToggleCollapse(group.id);
                                  setOpenGroupMenuId(null);
                                }}
                                className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-white hover:bg-[rgba(245,245,247,0.08)] cursor-pointer"
                              >
                                {group.collapsed ? 'Expand group' : 'Collapse group'}
                              </button>
                              {group.kind === 'custom' && (
                                <>
                                  <div className="my-[4px] border-t border-[rgb(39,50,56)]" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteGroup(group.id);
                                      setOpenGroupMenuId(null);
                                    }}
                                    className="w-full text-left px-[8px] py-[6px] rounded-[6px] text-[12.5px] text-[rgb(250,130,131)] hover:bg-[rgba(250,130,131,0.1)] cursor-pointer"
                                  >
                                    Delete group
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Group Items */}
                  {!group.collapsed && (
                    <div className="flex flex-col gap-[2px] md:pl-[18px]">
                      {group.items.map((item) => (
                        <ActionItemRow
                          key={item.id}
                          item={item}
                          groupId={group.id}
                          allGroups={groups}
                          onToggleComplete={onToggleComplete}
                          onUpdateText={onUpdateText}
                          onUpdateDueDate={onUpdateDueDate}
                          onMoveItem={onMoveItem}
                          onAcceptAiItem={isAiGroup ? onAcceptAiItem : undefined}
                          onDeleteItem={onDeleteItem}
                          onMeetingClick={onMeetingClick}
                        />
                      ))}

                      {/* Inline Quick-Add Row */}
                      {addingInGroupId === group.id && (
                        <div className="flex items-center gap-[10px] px-[16px] md:px-[10px] py-[6px]">
                          <div className="w-[19px] h-[19px] rounded-[4px] border-2 border-[rgb(89,148,242)] shrink-0 opacity-70" />
                          <input
                            type="text"
                            autoFocus
                            value={newItemText}
                            onChange={(e) => setNewItemText(e.target.value)}
                            placeholder="Write an action item and press Enter…"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') submitNewItem(group.id);
                              if (e.key === 'Escape') {
                                setNewItemText('');
                                setAddingInGroupId(null);
                              }
                            }}
                            onBlur={() => {
                              if (newItemText.trim()) {
                                submitNewItem(group.id);
                              } else {
                                setAddingInGroupId(null);
                              }
                            }}
                            className="flex-1 bg-[rgb(16,22,26)] text-white text-[14px] px-[10px] py-[5px] rounded-[6px] border border-[rgb(89,148,242)] outline-none placeholder:text-[rgb(154,171,178)]"
                          />
                        </div>
                      )}

                      {/* Empty group "+ New action item" button (matches Top priority) */}
                      {!isAiGroup &&
                        group.items.length === 0 &&
                        addingInGroupId !== group.id && (
                          <div className="px-[16px] md:px-[10px] py-[4px]">
                            <button
                              type="button"
                              onClick={() => handleStartQuickAdd(group.id)}
                              className="inline-flex items-center gap-[6px] text-[14px] md:text-[13px] font-medium text-[rgb(180,196,204)] hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0"
                            >
                              <PlusIcon size={12} />
                              <span>New action item</span>
                            </button>
                          </div>
                        )}

                      {/* AI Suggestions Bulk Action Row */}
                      {isAiGroup && group.items.length > 0 && (
                        <div className="flex items-center gap-[8px] mt-[12px] px-[16px] md:px-[10px]">
                          <button
                            type="button"
                            onClick={onAcceptAllAi}
                            className="ActionItemGroup-module__aiBulkActionButton__paepi flex-1 md:flex-none inline-flex items-center justify-center gap-[6px] h-[37px] md:h-[24px] px-[12px] md:px-[8px] rounded-[8px] md:rounded-[6px] border border-[rgb(59,71,77)] bg-transparent hover:bg-[rgba(245,245,247,0.08)] text-[15px] md:text-[12px] font-medium text-white transition-colors cursor-pointer"
                          >
                            <CheckDoubleIcon size={12} className="text-[rgb(180,196,204)]" />
                            <span className="hidden md:inline">Accept all suggestions</span>
                            <span className="md:hidden">Accept all</span>
                          </button>
                          <button
                            type="button"
                            onClick={onDismissAllAi}
                            className="ActionItemGroup-module__aiBulkActionButton__paepi flex-1 md:flex-none inline-flex items-center justify-center gap-[6px] h-[37px] md:h-[24px] px-[12px] md:px-[8px] rounded-[8px] md:rounded-[6px] border border-[rgb(59,71,77)] md:border-transparent bg-transparent hover:bg-[rgba(245,245,247,0.08)] text-[15px] md:text-[12px] font-medium text-[rgb(180,196,204)] hover:text-white transition-colors cursor-pointer"
                          >
                            <TrashCanIcon size={12} />
                            <span>Dismiss all</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom "+ New group" Button */}
          <div className="mt-[24px] px-[16px] md:px-[24px]">
            {creatingGroup ? (
              <div className="flex items-center gap-[8px] max-w-[340px]">
                <input
                  type="text"
                  autoFocus
                  value={newGroupTitle}
                  onChange={(e) => setNewGroupTitle(e.target.value)}
                  placeholder="Group name…"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitNewGroup();
                    if (e.key === 'Escape') {
                      setNewGroupTitle('');
                      setCreatingGroup(false);
                    }
                  }}
                  className="flex-1 h-[30px] px-[10px] rounded-[6px] bg-[rgb(16,22,26)] border border-[rgb(89,148,242)] text-[13.5px] text-white outline-none placeholder:text-[rgb(154,171,178)]"
                />
                <button
                  type="button"
                  onClick={submitNewGroup}
                  className="fellow-primary-btn h-[30px] px-[12px] rounded-[6px] text-[12.5px] font-medium text-white cursor-pointer"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewGroupTitle('');
                    setCreatingGroup(false);
                  }}
                  className="h-[30px] px-[8px] rounded-[6px] text-[12.5px] text-[rgb(180,196,204)] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCreatingGroup(true)}
                className="CreateActionItemGroupButton-module__createButton__rWg-L inline-flex items-center gap-[6px] text-[14px] font-medium text-[rgb(180,196,204)] hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0"
              >
                <PlusIcon size={12} />
                <span>New group</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
