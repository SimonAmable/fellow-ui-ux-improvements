import React, { useMemo, useRef, useState } from 'react';
import {
  ActionItem,
  ActionItemGroup,
  ActionItemsTab,
  CompletionFilter,
  PrimaryNavSection,
} from './types';
import {
  CURRENT_USER,
  INITIAL_ASSIGNED_GROUPS,
  INITIAL_MY_GROUPS,
} from './data/initialData';
import { TitleBar } from './components/TitleBar';
import { BillingBanner } from './components/BillingBanner';
import { PrimaryNav } from './components/PrimaryNav';
import { ActionItemsView } from './components/ActionItemsView';
import { AskFellowPanel } from './components/AskFellowPanel';
import { MobileBottomControls, MobileHeader } from './components/MobileChrome';
import {
  CalendarNavIcon,
  CheckIcon,
  FileLinesIcon,
  HashtagIcon,
  LibraryNavIcon,
  MagnifyingGlassIcon,
  XmarkIcon,
} from './components/Icons';

export default function App() {
  const [activeSection, setActiveSection] = useState<PrimaryNavSection>('action-items');
  const [activeTab, setActiveTab] = useState<ActionItemsTab>('my-items');

  const [myGroups, setMyGroups] = useState<ActionItemGroup[]>(INITIAL_MY_GROUPS);
  const [assignedGroups, setAssignedGroups] =
    useState<ActionItemGroup[]>(INITIAL_ASSIGNED_GROUPS);

  const [bannerVisible, setBannerVisible] = useState(true);
  const [askFellowOpen, setAskFellowOpen] = useState(true);
  const [askFellowWidth, setAskFellowWidth] = useState(360);
  const [mobileAskOpen, setMobileAskOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [completionFilter, setCompletionFilter] = useState<CompletionFilter>('all');
  const [onlyOverdue, setOnlyOverdue] = useState(false);

  const [notificationsUnread, setNotificationsUnread] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const currentGroups = activeTab === 'my-items' ? myGroups : assignedGroups;
  const setCurrentGroups = activeTab === 'my-items' ? setMyGroups : setAssignedGroups;

  const handleToggleCollapse = (groupId: string) => {
    setCurrentGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, collapsed: !g.collapsed } : g)),
    );
  };

  const handleToggleComplete = (groupId: string, itemId: string) => {
    setCurrentGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              items: g.items.map((item) =>
                item.id === itemId ? { ...item, completed: !item.completed } : item,
              ),
            }
          : g,
      ),
    );
  };

  const handleUpdateText = (groupId: string, itemId: string, text: string) => {
    setCurrentGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              items: g.items.map((item) => (item.id === itemId ? { ...item, text } : item)),
            }
          : g,
      ),
    );
  };

  const handleUpdateDueDate = (
    groupId: string,
    itemId: string,
    dueDate: string | undefined,
    isOverdue = false,
  ) => {
    setCurrentGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              items: g.items.map((item) =>
                item.id === itemId ? { ...item, dueDate, isOverdue } : item,
              ),
            }
          : g,
      ),
    );
  };

  const handleMoveItem = (fromGroupId: string, toGroupId: string, itemId: string) => {
    setCurrentGroups((prev) => {
      let movedItem: ActionItem | null = null;
      const without = prev.map((g) => {
        if (g.id !== fromGroupId) return g;
        const found = g.items.find((i) => i.id === itemId);
        if (found) {
          movedItem = { ...found, isAiSuggestion: false };
        }
        return { ...g, items: g.items.filter((i) => i.id !== itemId) };
      });
      if (!movedItem) return prev;
      return without.map((g) =>
        g.id === toGroupId ? { ...g, collapsed: false, items: [...g.items, movedItem!] } : g,
      );
    });
  };

  const handleAddItem = (groupId: string, text: string) => {
    const created: ActionItem = {
      id: `item-${Date.now()}`,
      text,
      completed: false,
      noSeries: true,
      assigneeName: CURRENT_USER.name,
      assigneeEmail: CURRENT_USER.email,
      assigneeAvatar: CURRENT_USER.avatar,
      assigneeInitials: CURRENT_USER.initials,
    };
    setCurrentGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, collapsed: false, items: [...g.items, created] } : g,
      ),
    );
  };

  const handleDeleteItem = (groupId: string, itemId: string) => {
    setCurrentGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, items: g.items.filter((i) => i.id !== itemId) } : g,
      ),
    );
  };

  const handleAcceptAllAi = () => {
    const aiGroup = myGroups.find((g) => g.kind === 'ai-suggestions');
    if (!aiGroup || aiGroup.items.length === 0) return;
    const count = aiGroup.items.length;
    const promoted = aiGroup.items.map((i) => ({ ...i, isAiSuggestion: false }));
    setMyGroups((prev) =>
      prev.map((g) => {
        if (g.kind === 'ai-suggestions') return { ...g, items: [] };
        if (g.kind === 'inbox') {
          return { ...g, collapsed: false, items: [...promoted, ...g.items] };
        }
        return g;
      }),
    );
    showToast(`Accepted ${count} AI suggestions into Inbox`);
  };

  const handleDismissAllAi = () => {
    const aiGroup = myGroups.find((g) => g.kind === 'ai-suggestions');
    if (!aiGroup || aiGroup.items.length === 0) return;
    const count = aiGroup.items.length;
    setMyGroups((prev) =>
      prev.map((g) => (g.kind === 'ai-suggestions' ? { ...g, items: [] } : g)),
    );
    showToast(`Dismissed ${count} AI suggestions`);
  };

  const handleAcceptAiItem = (itemId: string) => {
    const inbox = myGroups.find((g) => g.kind === 'inbox');
    const aiGroup = myGroups.find((g) => g.kind === 'ai-suggestions');
    if (!inbox || !aiGroup) return;
    handleMoveItem(aiGroup.id, inbox.id, itemId);
    showToast('Accepted suggestion into Inbox');
  };

  const handleCreateGroup = (title: string) => {
    const next: ActionItemGroup = {
      id: `group-${Date.now()}`,
      title,
      kind: 'custom',
      collapsed: false,
      items: [],
    };
    setCurrentGroups((prev) => [...prev, next]);
  };

  const handleRenameGroup = (groupId: string, title: string) => {
    setCurrentGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, title } : g)),
    );
  };

  const handleDeleteGroup = (groupId: string) => {
    setCurrentGroups((prev) => prev.filter((g) => g.id !== groupId));
  };

  const allSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...myGroups, ...assignedGroups].flatMap((g) =>
      g.items
        .filter((i) =>
          !q
            ? true
            : `${i.text} ${i.meetingTitle || ''} ${g.title}`.toLowerCase().includes(q),
        )
        .map((item) => ({ item, groupTitle: g.title })),
    );
  }, [myGroups, assignedGroups, searchQuery]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[rgb(24,34,38)] md:bg-[rgb(16,22,26)] text-white">
      {/* Desktop Top Title Bar */}
      <TitleBar
        askFellowOpen={askFellowOpen}
        onToggleAskFellow={() => setAskFellowOpen((v) => !v)}
        onOpenSearch={() => {
          setActiveSection('action-items');
          setSearchModalOpen(true);
        }}
        onOpenUpgrade={() => setUpgradeModalOpen(true)}
        notificationsUnread={notificationsUnread}
        onMarkNotificationsRead={() => setNotificationsUnread(false)}
      />

      {/* Desktop Trial Expiration Banner */}
      {bannerVisible && (
        <BillingBanner
          onUpgrade={() => setUpgradeModalOpen(true)}
          onDismiss={() => setBannerVisible(false)}
        />
      )}

      {/* Mobile Sticky Frosted Header */}
      <MobileHeader
        notificationsUnread={notificationsUnread}
        onOpenWorkspace={() => setUpgradeModalOpen(true)}
        onOpenNotifications={() => {
          setNotificationsUnread(false);
          showToast('All notifications marked as read');
        }}
        onOpenSearch={() => setSearchModalOpen(true)}
      />

      {/* Main Workspace Split */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Desktop 72px Left Primary Rail */}
        <PrimaryNav
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onOpenUpgrade={() => setUpgradeModalOpen(true)}
          isRecording={isRecording}
          onShowToast={showToast}
          onStartRecording={() => {
            setIsRecording((prev) => {
              const next = !prev;
              showToast(
                next
                  ? 'Ad-hoc recording started with Fellow AI Notetaker'
                  : 'Recording saved to Library',
              );
              return next;
            });
          }}
        />

        {/* Center Main Surface */}
        <main className="flex flex-1 min-w-0 h-full overflow-hidden">
          {activeSection === 'action-items' && (
            <ActionItemsView
              activeTab={activeTab}
              onTabChange={setActiveTab}
              groups={currentGroups}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchInputRef={searchInputRef}
              completionFilter={completionFilter}
              onCompletionFilterChange={setCompletionFilter}
              onlyOverdue={onlyOverdue}
              onOnlyOverdueChange={setOnlyOverdue}
              onToggleCollapse={handleToggleCollapse}
              onToggleComplete={handleToggleComplete}
              onUpdateText={handleUpdateText}
              onUpdateDueDate={handleUpdateDueDate}
              onMoveItem={handleMoveItem}
              onAddItem={handleAddItem}
              onDeleteItem={handleDeleteItem}
              onAcceptAllAi={handleAcceptAllAi}
              onDismissAllAi={handleDismissAllAi}
              onAcceptAiItem={handleAcceptAiItem}
              onCreateGroup={handleCreateGroup}
              onRenameGroup={handleRenameGroup}
              onDeleteGroup={handleDeleteGroup}
              onMeetingClick={(title, ts) =>
                showToast(`Opened "${title}"${ts ? ` at ${ts}` : ''}`)
              }
            />
          )}

          {activeSection === 'calendar' && (
            <section className="flex flex-col flex-1 min-w-0 h-full bg-[rgb(24,34,38)] md:rounded-t-[8px] md:mr-[8px] md:shadow-[0_9px_20px_rgba(0,0,0,0.25)] overflow-y-auto p-[24px] pt-[74px] md:pt-[24px] pb-[156px] md:pb-[24px]">
              <div className="max-w-[820px] mx-auto w-full">
                <div className="flex items-center justify-between mb-[20px]">
                  <div className="flex items-center gap-[10px]">
                    <CalendarNavIcon size={22} day={6} className="text-[rgb(89,148,242)]" />
                    <h1 className="font-display text-[16px] font-medium text-white m-0">
                      Sunday, Dec 6
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('action-items')}
                    className="fellow-secondary-btn h-[28px] px-[12px] rounded-[6px] text-[12.5px] font-medium text-white cursor-pointer"
                  >
                    Back to Action items
                  </button>
                </div>
                <div className="space-y-[10px]">
                  {[
                    {
                      title: 'Getting Started with Fellow',
                      time: 'Recorded · 23 days ago',
                      items: '4 AI action item suggestions',
                    },
                    {
                      title: 'Interview with Fellow Insights Inc.',
                      time: 'Recorded · 6 days ago',
                      items: '1 action item in Inbox',
                    },
                  ].map((m) => (
                    <div
                      key={m.title}
                      className="rounded-[10px] border border-[rgb(39,50,56)] bg-[rgb(16,22,26)]/60 p-[16px] flex items-center justify-between gap-[12px]"
                    >
                      <div>
                        <div className="font-display text-[14.5px] font-medium text-white">
                          {m.title}
                        </div>
                        <div className="text-[12.5px] text-[rgb(154,171,178)] mt-[2px]">
                          {m.time} · {m.items}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('action-items')}
                        className="fellow-primary-btn h-[28px] px-[12px] rounded-[6px] text-[12.5px] font-medium text-white cursor-pointer shrink-0"
                      >
                        View items
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeSection === 'library' && (
            <section className="flex flex-col flex-1 min-w-0 h-full bg-[rgb(24,34,38)] md:rounded-t-[8px] md:mr-[8px] md:shadow-[0_9px_20px_rgba(0,0,0,0.25)] overflow-y-auto p-[24px] pt-[74px] md:pt-[24px] pb-[156px] md:pb-[24px]">
              <div className="max-w-[820px] mx-auto w-full">
                <div className="flex items-center justify-between mb-[20px]">
                  <div className="flex items-center gap-[10px]">
                    <LibraryNavIcon size={22} className="text-[rgb(89,148,242)]" />
                    <h1 className="font-display text-[16px] font-medium text-white m-0">
                      Recording Library
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('action-items')}
                    className="fellow-secondary-btn h-[28px] px-[12px] rounded-[6px] text-[12.5px] font-medium text-white cursor-pointer"
                  >
                    Back to Action items
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                  {[
                    {
                      title: 'Getting Started with Fellow',
                      duration: '07:42',
                      date: 'Nov 13, 2026',
                    },
                    {
                      title: 'Interview with Fellow Insights Inc.',
                      duration: '28:15',
                      date: 'Nov 30, 2026',
                    },
                  ].map((rec) => (
                    <div
                      key={rec.title}
                      className="rounded-[10px] border border-[rgb(39,50,56)] bg-[rgb(16,22,26)]/60 p-[16px]"
                    >
                      <div className="font-display text-[14.5px] font-medium text-white">
                        {rec.title}
                      </div>
                      <div className="text-[12px] text-[rgb(154,171,178)] mt-[4px]">
                        {rec.date} · {rec.duration}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('action-items')}
                        className="mt-[12px] text-[12.5px] font-medium text-[rgb(143,182,246)] hover:underline cursor-pointer bg-transparent border-0 p-0"
                      >
                        Open extracted action items →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeSection === 'templates' && (
            <section className="flex flex-col flex-1 min-w-0 h-full bg-[rgb(24,34,38)] md:rounded-t-[8px] md:mr-[8px] md:shadow-[0_9px_20px_rgba(0,0,0,0.25)] overflow-y-auto p-[24px] pt-[74px] md:pt-[24px] pb-[156px] md:pb-[24px]">
              <div className="max-w-[820px] mx-auto w-full">
                <div className="flex items-center justify-between mb-[20px]">
                  <div className="flex items-center gap-[10px]">
                    <FileLinesIcon size={20} className="text-[rgb(89,148,242)]" />
                    <h1 className="font-display text-[16px] font-medium text-white m-0">
                      Templates
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('action-items')}
                    className="fellow-secondary-btn h-[28px] px-[12px] rounded-[6px] text-[12.5px] font-medium text-white cursor-pointer"
                  >
                    Back to Action items
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                  {[
                    {
                      title: 'Weekly Team Sync',
                      desc: 'Agenda, wins, blockers, and assigned follow-ups.',
                    },
                    {
                      title: '1-on-1 Check-in',
                      desc: 'Priorities, feedback, coaching notes, and next steps.',
                    },
                  ].map((tpl) => (
                    <div
                      key={tpl.title}
                      className="rounded-[10px] border border-[rgb(39,50,56)] bg-[rgb(16,22,26)]/60 p-[16px]"
                    >
                      <div className="font-display text-[14.5px] font-medium text-white">
                        {tpl.title}
                      </div>
                      <div className="text-[12.5px] text-[rgb(154,171,178)] mt-[4px]">
                        {tpl.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeSection === 'tags' && (
            <section className="flex flex-col flex-1 min-w-0 h-full bg-[rgb(24,34,38)] md:rounded-t-[8px] md:mr-[8px] md:shadow-[0_9px_20px_rgba(0,0,0,0.25)] overflow-y-auto p-[24px] pt-[74px] md:pt-[24px] pb-[156px] md:pb-[24px]">
              <div className="max-w-[820px] mx-auto w-full">
                <div className="flex items-center justify-between mb-[20px]">
                  <div className="flex items-center gap-[10px]">
                    <HashtagIcon size={20} className="text-[rgb(89,148,242)]" />
                    <h1 className="font-display text-[16px] font-medium text-white m-0">
                      Tags
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('action-items')}
                    className="fellow-secondary-btn h-[28px] px-[12px] rounded-[6px] text-[12.5px] font-medium text-white cursor-pointer"
                  >
                    Back to Action items
                  </button>
                </div>
                <div className="flex flex-wrap gap-[8px]">
                  {['#onboarding', '#interview', '#follow-up', '#ai-notes'].map((tag) => (
                    <span
                      key={tag}
                      className="px-[10px] py-[6px] rounded-[8px] border border-[rgb(39,50,56)] bg-[rgb(16,22,26)]/60 text-[13px] text-[rgb(180,196,204)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Desktop Resizable Ask Fellow Right Panel */}
        <AskFellowPanel
          isOpen={askFellowOpen}
          onClose={() => setAskFellowOpen(false)}
          groups={myGroups}
          width={askFellowWidth}
          onResizeWidth={setAskFellowWidth}
        />
      </div>

      {/* Mobile Floating Ask Fellow Pill + 3-Tab Glass Bottom Bar */}
      <MobileBottomControls
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenAskFellow={() => setMobileAskOpen(true)}
      />

      {/* Mobile Ask Fellow Slide-Up Drawer */}
      <AskFellowPanel
        isOpen={mobileAskOpen}
        isMobileDrawer
        onClose={() => setMobileAskOpen(false)}
        groups={myGroups}
        width={360}
        onResizeWidth={setAskFellowWidth}
      />

      {/* Global Search Modal */}
      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-[16px] bg-black/60 backdrop-blur-[2px]"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] rounded-[12px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_20px_50px_rgba(0,0,0,0.55)] overflow-hidden"
          >
            <div className="flex items-center gap-[10px] px-[14px] h-[48px] border-b border-[rgb(39,50,56)]">
              <MagnifyingGlassIcon size={15} className="text-[rgb(154,171,178)] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search action items, meetings, or groups…"
                className="flex-1 bg-transparent border-0 outline-none text-[14px] text-white placeholder:text-[rgb(154,171,178)]"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchModalOpen(false)}
                className="fellow-icon-btn w-[26px] h-[26px] rounded-[6px] inline-flex items-center justify-center text-[rgb(180,196,204)] hover:text-white cursor-pointer"
              >
                <XmarkIcon size={13} />
              </button>
            </div>
            <div className="styledScroll max-h-[320px] overflow-y-auto p-[8px]">
              {allSearchResults.length === 0 ? (
                <div className="py-[28px] text-center text-[13px] text-[rgb(154,171,178)]">
                  No matching action items found.
                </div>
              ) : (
                allSearchResults.slice(0, 8).map(({ item, groupTitle }) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection('action-items');
                      setSearchModalOpen(false);
                    }}
                    className="w-full text-left px-[10px] py-[8px] rounded-[8px] hover:bg-[rgba(245,245,247,0.06)] transition-colors cursor-pointer"
                  >
                    <div className="text-[13.5px] text-white truncate">{item.text}</div>
                    <div className="text-[11.5px] text-[rgb(154,171,178)] mt-[2px]">
                      {groupTitle}
                      {item.meetingTitle ? ` · ${item.meetingTitle}` : ''}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Plan Modal */}
      {upgradeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/60 backdrop-blur-[2px]"
          onClick={() => setUpgradeModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[12px] bg-[rgb(24,34,38)] border border-[rgb(59,71,77)] shadow-[0_20px_50px_rgba(0,0,0,0.55)] p-[22px]"
          >
            <div className="flex items-center justify-between mb-[12px]">
              <h2 className="font-display text-[16px] font-medium text-white m-0">
                Upgrade Simon Amable&apos;s Workspace
              </h2>
              <button
                type="button"
                aria-label="Close upgrade dialog"
                onClick={() => setUpgradeModalOpen(false)}
                className="fellow-icon-btn w-[26px] h-[26px] rounded-[6px] inline-flex items-center justify-center text-[rgb(180,196,204)] hover:text-white cursor-pointer"
              >
                <XmarkIcon size={13} />
              </button>
            </div>
            <p className="text-[13px] leading-[19px] text-[rgb(180,196,204)] mb-[14px]">
              Your trial expired on <strong className="text-white">Nov 27, 2026</strong>. Upgrade
              to unlock unlimited AI meeting recordings, Ask Fellow history, and automated follow-up
              workflows.
            </p>
            <ul className="space-y-[8px] mb-[18px] p-0 list-none text-[13px] text-white">
              {[
                'Unlimited Fellow AI Notetaker recordings & summaries',
                'Full Ask Fellow workspace search & custom shortcuts',
                'Two-way action item sync with Linear, Jira, and Asana',
              ].map((perk) => (
                <li key={perk} className="flex items-center gap-[8px]">
                  <span className="w-[16px] h-[16px] rounded-full bg-[rgba(37,184,120,0.2)] text-[rgb(37,184,120)] inline-flex items-center justify-center shrink-0">
                    <CheckIcon size={9} />
                  </span>
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-end gap-[8px]">
              <button
                type="button"
                onClick={() => setUpgradeModalOpen(false)}
                className="fellow-secondary-btn h-[32px] px-[12px] rounded-[6px] text-[13px] font-medium text-white cursor-pointer"
              >
                Maybe later
              </button>
              <button
                type="button"
                onClick={() => {
                  setUpgradeModalOpen(false);
                  setBannerVisible(false);
                  showToast('Workspace upgrade request received');
                }}
                className="fellow-primary-btn h-[32px] px-[14px] rounded-[6px] text-[13px] font-medium text-white cursor-pointer"
              >
                Upgrade plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom Toast */}
      {toastMessage && (
        <div className="fixed bottom-[150px] md:bottom-[20px] left-1/2 -translate-x-1/2 z-50 px-[14px] py-[8px] rounded-[8px] bg-[rgb(16,22,26)] border border-[rgb(59,71,77)] shadow-[0_10px_28px_rgba(0,0,0,0.45)] text-[13px] text-white whitespace-nowrap">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
