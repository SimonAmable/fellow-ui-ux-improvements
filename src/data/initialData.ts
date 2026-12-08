import { ActionItemGroup, SavedChat, ShortcutDefinition } from '../types';

export const WORKSPACE_AVATAR_URL =
  'https://fellow.app/public/avatar/initials/SW/200/596FFF/FFFFFF.png';

export const USER_AVATAR_URL =
  'https://assets.fellow.app/public/user/1556837/image.1556837-2026-11-13T142438.7070640000.bpzC2tOcbGYcmYR5wFTyxOmyjc-Z9gWAs3u9YkPdLSI.png';

export const CURRENT_USER = {
  name: 'Simon Amable',
  email: 'simonamable@gmail.com',
  avatar: USER_AVATAR_URL,
  initials: 'SA',
};

export const AI_SUGGESTIONS_BG_URL =
  "url(\"data:image/svg+xml,%3csvg%20width='995'%20height='264'%20viewBox='0%200%20995%20264'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cg%20opacity='0.6'%20filter='url(%23filter0_f_2240_47785)'%3e%3cpath%20d='M907%20320.445C907%20408.041%20656.966%20326.46%20479.469%20326.46C315.343%20326.46%2074%20408.041%2074%20320.445C74%20232.849%20260.738%20121%20491.503%20121C722.268%20121%20907%20232.849%20907%20320.445Z'%20fill='url(%23paint0_linear_2240_47785)'/%3e%3c/g%3e%3cdefs%3e%3cfilter%20id='filter0_f_2240_47785'%20x='-201.6'%20y='-154.6'%20width='1384.2'%20height='791.2'%20filterUnits='userSpaceOnUse'%20color-interpolation-filters='sRGB'%3e%3cfeFlood%20flood-opacity='0'%20result='BackgroundImageFix'/%3e%3cfeBlend%20mode='normal'%20in='SourceGraphic'%20in2='BackgroundImageFix'%20result='shape'/%3e%3cfeGaussianBlur%20stdDeviation='137.8'%20result='effect1_foregroundBlur_2240_47785'/%3e%3c/filter%3e%3clinearGradient%20id='paint0_linear_2240_47785'%20x1='-408.005'%20y1='864.063'%20x2='865.223'%20y2='186.155'%20gradientUnits='userSpaceOnUse'%3e%3cstop%20stop-color='%23004FCF'/%3e%3cstop%20offset='0.846154'%20stop-color='%23795AFA'/%3e%3c/linearGradient%3e%3c/defs%3e%3c/svg%3e\")";

export const INITIAL_MY_GROUPS: ActionItemGroup[] = [
  {
    id: 'ai-suggestions',
    title: 'AI Suggestions',
    kind: 'ai-suggestions',
    collapsed: false,
    items: [
      {
        id: 'ai-1',
        text: 'Host a meeting with Fellow AI Notetaker',
        completed: false,
        isAiSuggestion: true,
        meetingTitle: 'Getting Started with Fellow',
        meetingTimestamp: '[00:57]',
        ageLabel: '23 days ago',
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
      {
        id: 'ai-2',
        text: 'Review your automatically generated AI meeting notes',
        completed: false,
        isAiSuggestion: true,
        meetingTitle: 'Getting Started with Fellow',
        meetingTimestamp: '[01:18]',
        ageLabel: '23 days ago',
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
      {
        id: 'ai-3',
        text: 'Set Fellow AI Notetaker to record all meetings in your user settings',
        completed: false,
        isAiSuggestion: true,
        meetingTitle: 'Getting Started with Fellow',
        meetingTimestamp: '[04:39]',
        ageLabel: '23 days ago',
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
      {
        id: 'ai-4',
        text: 'Set Fellow AI Notetaker to email AI notes to all invitees in your user settings',
        completed: false,
        isAiSuggestion: true,
        meetingTitle: 'Getting Started with Fellow',
        meetingTimestamp: '[06:17]',
        ageLabel: '23 days ago',
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
    ],
  },
  {
    id: 'inbox',
    title: 'Inbox',
    kind: 'inbox',
    collapsed: false,
    items: [
      {
        id: 'inbox-1',
        text: 'ya',
        completed: false,
        meetingTitle: 'Interview with Fellow Insights Inc.',
        ageLabel: '6 days ago',
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
    ],
  },
  {
    id: 'get-started',
    title: 'Get started with action items',
    kind: 'custom',
    collapsed: false,
    items: [
      {
        id: 'gs-1',
        text: 'On this page you can view, update, and organize all the action items assigned to you, including those from your meetings.',
        completed: false,
        noSeries: true,
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
      {
        id: 'gs-2',
        text: 'Organize your action items into groups like this one or create your own group to organize action items by priority or project.',
        completed: false,
        noSeries: true,
        dueDate: 'Sat, Nov 14',
        isOverdue: true,
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
      {
        id: 'gs-3',
        text: 'To help you get started we created a group for you below. ⬇️',
        completed: false,
        noSeries: true,
        assigneeName: CURRENT_USER.name,
        assigneeEmail: CURRENT_USER.email,
        assigneeAvatar: CURRENT_USER.avatar,
        assigneeInitials: CURRENT_USER.initials,
      },
    ],
  },
  {
    id: 'top-priority',
    title: 'Top priority',
    kind: 'custom',
    collapsed: false,
    items: [],
  },
];

export const INITIAL_ASSIGNED_GROUPS: ActionItemGroup[] = [
  {
    id: 'assigned-fellow-team',
    title: 'Interview with Fellow Insights Inc.',
    kind: 'custom',
    collapsed: false,
    items: [
      {
        id: 'other-1',
        text: 'Share onboarding summary and follow-up timeline with Simon',
        completed: false,
        meetingTitle: 'Interview with Fellow Insights Inc.',
        ageLabel: '6 days ago',
        assigneeName: 'Alex Rivera',
        assigneeEmail: 'alex@fellow.app',
        assigneeAvatar: '',
        assigneeInitials: 'AR',
        assigneeColor: '#596FFF',
      },
      {
        id: 'other-2',
        text: 'Send calendar invite for product walkthrough',
        completed: true,
        meetingTitle: 'Getting Started with Fellow',
        ageLabel: '23 days ago',
        assigneeName: 'Jordan Lee',
        assigneeEmail: 'jordan@fellow.app',
        assigneeAvatar: '',
        assigneeInitials: 'JL',
        assigneeColor: '#25b878',
      },
    ],
  },
];

export const ASK_FELLOW_SHORTCUTS: ShortcutDefinition[] = [
  {
    id: 'weekly-recap',
    label: 'Weekly Recap',
    icon: 'comment',
    shaderPalette: 'teal',
    shaderSeed: 1.3,
    prompt: 'Give me a Weekly Recap of my open and completed action items.',
    featured: true,
  },
  {
    id: 'coach-me',
    label: 'Coach Me',
    icon: 'user-graduate',
    shaderPalette: 'cobalt',
    shaderSeed: 2.7,
    prompt: 'Coach me on how to prioritize my current action items and overdue tasks.',
    featured: true,
  },
  {
    id: 'top-priorities',
    label: 'Top Priorities This Week',
    icon: 'bullseye',
    shaderPalette: 'crimson',
    shaderSeed: 4.1,
    prompt: 'What are my Top Priorities This Week based on my action items?',
    featured: true,
  },
  {
    id: 'brag-doc',
    label: 'Brag Doc',
    icon: 'trophy',
    shaderPalette: 'amber',
    shaderSeed: 5.8,
    prompt: 'Draft a Brag Doc highlighting my recent completed items and meeting progress.',
    featured: true,
  },
  {
    id: 'weekly-status',
    label: 'Weekly Status Report',
    icon: 'chart-line',
    shaderPalette: 'emerald',
    shaderSeed: 7.2,
    prompt: 'Generate a concise Weekly Status Report from my action items.',
    featured: true,
  },
  {
    id: 'meeting-prep',
    label: 'Meeting Prep Brief',
    icon: 'file-lines',
    shaderPalette: 'ocean',
    shaderSeed: 8.6,
    prompt: 'Prepare a concise meeting brief with open follow-ups from my recent meetings.',
    featured: false,
  },
  {
    id: 'ai-suggestions-review',
    label: 'Review AI Suggestions',
    icon: 'sparkles',
    shaderPalette: 'violet',
    shaderSeed: 9.9,
    prompt: 'Summarize my pending AI action item suggestions and recommend which to accept.',
    featured: false,
  },
  {
    id: 'overdue-check',
    label: 'Overdue Triage',
    icon: 'clock',
    shaderPalette: 'crimson',
    shaderSeed: 11.4,
    prompt: 'List all overdue action items and suggest a quick plan to clear them.',
    featured: false,
  },
];

export const INITIAL_SAVED_CHATS: SavedChat[] = [
  {
    id: 'chat-getting-started',
    title: 'Getting Started with Fellow recap',
    updatedAt: 'Nov 13',
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'What were the main follow-ups from Getting Started with Fellow?',
        timestamp: 'Nov 13',
      },
      {
        id: 'm2',
        role: 'assistant',
        content:
          'Four AI suggestions were captured from Getting Started with Fellow:\n• Host a meeting with Fellow AI Notetaker [00:57]\n• Review your automatically generated AI meeting notes [01:18]\n• Set Fellow AI Notetaker to record all meetings in user settings [04:39]\n• Set Fellow AI Notetaker to email AI notes to all invitees [06:17]',
        timestamp: 'Nov 13',
      },
    ],
  },
];
