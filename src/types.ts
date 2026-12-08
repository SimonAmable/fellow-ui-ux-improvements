import type { MarblePaletteKey } from './components/NebulaMarbleShader';

export type PrimaryNavSection = 'calendar' | 'library' | 'action-items' | 'templates' | 'tags';

export type ActionItemsTab = 'my-items' | 'assigned-to-others';

export type CompletionFilter = 'all' | 'incomplete' | 'completed';

export interface ActionItem {
  id: string;
  text: string;
  completed: boolean;
  isAiSuggestion?: boolean;
  meetingTitle?: string;
  meetingTimestamp?: string;
  ageLabel?: string;
  noSeries?: boolean;
  dueDate?: string;
  isOverdue?: boolean;
  assigneeName: string;
  assigneeEmail: string;
  assigneeAvatar: string;
  assigneeInitials: string;
  assigneeColor?: string;
}

export interface ActionItemGroup {
  id: string;
  title: string;
  kind: 'ai-suggestions' | 'inbox' | 'custom';
  collapsed: boolean;
  items: ActionItem[];
}

export interface ShortcutDefinition {
  id: string;
  label: string;
  icon:
    | 'comment'
    | 'user-graduate'
    | 'bullseye'
    | 'trophy'
    | 'chart-line'
    | 'file-lines'
    | 'sparkles'
    | 'clock';
  shaderPalette: MarblePaletteKey;
  shaderSeed: number;
  prompt: string;
  featured?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SavedChat {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}
