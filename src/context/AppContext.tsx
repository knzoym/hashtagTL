import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AppState, AppMode, TabType, AVAILABLE_TABS } from '@/types/AppTypes';
import { Event, Timeline, TimelineEventOverride } from '@/types';
import { sampleEvents, sampleTimelines } from '@/data/sampleData';

interface AppContextType extends AppState {
  // State setters
  setMode: (mode: AppMode) => void;
  setActiveTab: (tab: TabType) => void;
  setCurrentFile: (filename?: string) => void;
  setShowPendingEvents: (show: boolean) => void;
  
  // Data
  events: Event[];
  timelines: Timeline[];
  timelineOverrides: TimelineEventOverride[];
  
  // Event management
  selectedEventId: string | null;
  setSelectedEventId: (id: string | null) => void;
  
  // Timeline management
  selectedTimelineId: string | null;
  setSelectedTimelineId: (id: string | null) => void;
  visibleTimelines: string[];
  setVisibleTimelines: React.Dispatch<React.SetStateAction<string[]>>;
  
  // Search and filtering
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  highlightedEvents: string[];
  setHighlightedEvents: (eventIds: string[]) => void;
  
  // Override management (仮登録・仮削除)
  addOverride: (timelineId: string, eventId: string, type: 'register' | 'hide', notes?: string) => void;
  removeOverride: (timelineId: string, eventId: string) => void;
  getOverridesForTimeline: (timelineId: string) => TimelineEventOverride[];
  
  // File operations
  loadFile: (filename: string) => void;
  saveFile: (filename?: string) => void;
  exportFile: (format: 'json' | 'csv' | 'ical') => void;
  
  // Authentication
  login: () => void;
  logout: () => void;
  
  // Utility functions
  canUseTab: (tab: TabType) => boolean;
  getAvailableTabs: () => TabType[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  // App state
  const [mode, setMode] = useState<AppMode>('personal');
  const [activeTab, setActiveTab] = useState<TabType>('timeline');
  const [currentFile, setCurrentFile] = useState<string | undefined>(undefined);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showPendingEvents, setShowPendingEvents] = useState(false);
  
  // Data state
  const [events] = useState<Event[]>(sampleEvents);
  const [timelines] = useState<Timeline[]>(sampleTimelines);
  const [timelineOverrides, setTimelineOverrides] = useState<TimelineEventOverride[]>([]);
  
  // UI state
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedTimelineId, setSelectedTimelineId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedEvents, setHighlightedEvents] = useState<string[]>([]);
  const [visibleTimelines, setVisibleTimelines] = useState<string[]>(['5']); // Default to technology timeline
  
  // Override management functions
  const addOverride = (timelineId: string, eventId: string, type: 'register' | 'hide', notes?: string) => {
    const newOverride: TimelineEventOverride = {
      timeline_id: timelineId,
      event_id: eventId,
      override: type,
      notes: notes || '',
      created_at: new Date().toISOString()
    };

    setTimelineOverrides(prev => {
      // Remove existing override for this timeline-event pair
      const filtered = prev.filter(o => !(o.timeline_id === timelineId && o.event_id === eventId));
      return [...filtered, newOverride];
    });
  };

  const removeOverride = (timelineId: string, eventId: string) => {
    setTimelineOverrides(prev => 
      prev.filter(o => !(o.timeline_id === timelineId && o.event_id === eventId))
    );
  };

  const getOverridesForTimeline = (timelineId: string): TimelineEventOverride[] => {
    return timelineOverrides.filter(o => o.timeline_id === timelineId);
  };
  const canUseTab = (tab: TabType): boolean => {
    return AVAILABLE_TABS[mode].includes(tab);
  };
  
  const getAvailableTabs = (): TabType[] => {
    return AVAILABLE_TABS[mode];
  };
  
  const handleSetActiveTab = (tab: TabType) => {
    if (canUseTab(tab)) {
      setActiveTab(tab);
    }
  };
  
  const handleSetMode = (newMode: AppMode) => {
    setMode(newMode);
    
    // Switch to an available tab if current tab is not available in new mode
    if (!AVAILABLE_TABS[newMode].includes(activeTab)) {
      setActiveTab(AVAILABLE_TABS[newMode][0]);
    }
    
    // Reset state when switching modes
    setSelectedEventId(null);
    setSelectedTimelineId(null);
    setSearchQuery('');
    setHighlightedEvents([]);
    
    if (newMode === 'wiki') {
      setCurrentFile(undefined);
    }
  };
  
  // File operations (placeholder implementations)
  const loadFile = (filename: string) => {
    console.log(`Loading file: ${filename}`);
    setCurrentFile(filename);
  };
  
  const saveFile = (filename?: string) => {
    const name = filename || currentFile || 'Untitled';
    console.log(`Saving file: ${name}`);
    setCurrentFile(name);
  };
  
  const exportFile = (format: 'json' | 'csv' | 'ical') => {
    console.log(`Exporting as: ${format}`);
  };
  
  // Authentication
  const login = () => {
    setIsLoggedIn(true);
  };
  
  const logout = () => {
    setIsLoggedIn(false);
    if (mode === 'wiki') {
      setMode('personal');
    }
  };
  
  const value: AppContextType = {
    // App state
    mode,
    activeTab,
    currentFile,
    isLoggedIn,
    showPendingEvents,
    
    // State setters
    setMode: handleSetMode,
    setActiveTab: handleSetActiveTab,
    setCurrentFile,
    setShowPendingEvents,
    
    // Data
    events,
    timelines,
    timelineOverrides,
    
    // Event management
    selectedEventId,
    setSelectedEventId,
    
    // Timeline management
    selectedTimelineId,
    setSelectedTimelineId,
    visibleTimelines,
    setVisibleTimelines,
    
    // Search and filtering
    searchQuery,
    setSearchQuery,
    highlightedEvents,
    setHighlightedEvents,
    
    // Override management
    addOverride,
    removeOverride,
    getOverridesForTimeline,
    
    // File operations
    loadFile,
    saveFile,
    exportFile,
    
    // Authentication
    login,
    logout,
    
    // Utility functions
    canUseTab,
    getAvailableTabs,
  };
  
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};