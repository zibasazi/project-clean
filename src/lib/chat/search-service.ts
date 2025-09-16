'use client';

import { Message, Conversation, ChatUser } from '@/contexts/ChatContextNew';

export interface SearchResult {
  id: string;
  type: 'message' | 'conversation' | 'user';
  content: string;
  title: string;
  subtitle?: string;
  timestamp: number;
  conversationId?: string;
  messageId?: string;
  userId?: string;
  relevanceScore: number;
  highlights: {
    field: string;
    text: string;
    start: number;
    end: number;
  }[];
}

export interface SearchFilters {
  type?: 'message' | 'conversation' | 'user' | 'all';
  conversationId?: string;
  userId?: string;
  dateFrom?: number;
  dateTo?: number;
  messageType?: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
  hasAttachments?: boolean;
  isRead?: boolean;
  isUnread?: boolean;
}

export interface SearchOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'date' | 'alphabetical';
  sortOrder?: 'asc' | 'desc';
  includeHighlights?: boolean;
  maxHighlights?: number;
}

export class SearchService {
  private static instance: SearchService;
  private searchIndex: Map<string, SearchResult> = new Map();
  private conversations: Conversation[] = [];
  private messages: { [conversationId: string]: Message[] } = {};
  private users: { [userId: string]: ChatUser } = {};

  static getInstance(): SearchService {
    if (!SearchService.instance) {
      SearchService.instance = new SearchService();
    }
    return SearchService.instance;
  }

  // Update search index with new data
  updateIndex(data: {
    conversations?: Conversation[];
    messages?: { [conversationId: string]: Message[] };
    users?: { [userId: string]: ChatUser };
  }): void {
    if (data.conversations) {
      this.conversations = data.conversations;
    }
    if (data.messages) {
      this.messages = data.messages;
    }
    if (data.users) {
      this.users = data.users;
    }

    this.rebuildIndex();
  }

  // Search messages
  searchMessages(
    query: string,
    filters: SearchFilters = {},
    options: SearchOptions = {}
  ): SearchResult[] {
    if (!query.trim()) return [];

    const {
      limit = 50,
      offset = 0,
      sortBy = 'relevance',
      sortOrder = 'desc',
      includeHighlights = true,
      maxHighlights = 3,
    } = options;

    const results: SearchResult[] = [];

    // Search in messages
    if (filters.type === 'all' || filters.type === 'message' || !filters.type) {
      Object.entries(this.messages).forEach(([conversationId, messages]) => {
        if (filters.conversationId && filters.conversationId !== conversationId) {
          return;
        }

        messages.forEach(message => {
          if (this.matchesMessage(message, query, filters)) {
            const result = this.createMessageResult(message, query, includeHighlights, maxHighlights);
            if (result) {
              results.push(result);
            }
          }
        });
      });
    }

    // Search in conversations
    if (filters.type === 'all' || filters.type === 'conversation' || !filters.type) {
      this.conversations.forEach(conversation => {
        if (this.matchesConversation(conversation, query, filters)) {
          const result = this.createConversationResult(conversation, query, includeHighlights, maxHighlights);
          if (result) {
            results.push(result);
          }
        }
      });
    }

    // Search in users
    if (filters.type === 'all' || filters.type === 'user' || !filters.type) {
      Object.values(this.users).forEach(user => {
        if (this.matchesUser(user, query, filters)) {
          const result = this.createUserResult(user, query, includeHighlights, maxHighlights);
          if (result) {
            results.push(result);
          }
        }
      });
    }

    // Sort results
    this.sortResults(results, sortBy, sortOrder);

    // Apply pagination
    return results.slice(offset, offset + limit);
  }

  // Search with autocomplete
  getSuggestions(query: string, limit: number = 10): string[] {
    if (!query.trim()) return [];

    const suggestions = new Set<string>();
    const queryLower = query.toLowerCase();

    // Get suggestions from message content
    Object.values(this.messages).forEach(messages => {
      messages.forEach(message => {
        if (message.type === 'text') {
          const words = message.content.toLowerCase().split(/\s+/);
          words.forEach(word => {
            if (word.startsWith(queryLower) && word.length > query.length) {
              suggestions.add(word);
            }
          });
        }
      });
    });

    // Get suggestions from conversation names
    this.conversations.forEach(conversation => {
      const name = conversation.name || conversation.requestTitle || '';
      if (name.toLowerCase().includes(queryLower)) {
        const words = name.toLowerCase().split(/\s+/);
        words.forEach(word => {
          if (word.startsWith(queryLower) && word.length > query.length) {
            suggestions.add(word);
          }
        });
      }
    });

    // Get suggestions from user names
    Object.values(this.users).forEach(user => {
      const name = user.name || user.displayName || '';
      if (name.toLowerCase().includes(queryLower)) {
        const words = name.toLowerCase().split(/\s+/);
        words.forEach(word => {
          if (word.startsWith(queryLower) && word.length > query.length) {
            suggestions.add(word);
          }
        });
      }
    });

    return Array.from(suggestions).slice(0, limit);
  }

  // Get recent searches
  getRecentSearches(): string[] {
    const recent = localStorage.getItem('chat_recent_searches');
    return recent ? JSON.parse(recent) : [];
  }

  // Add to recent searches
  addToRecentSearches(query: string): void {
    if (!query.trim()) return;

    const recent = this.getRecentSearches();
    const filtered = recent.filter(item => item !== query);
    filtered.unshift(query);
    
    // Keep only last 10 searches
    const limited = filtered.slice(0, 10);
    localStorage.setItem('chat_recent_searches', JSON.stringify(limited));
  }

  // Clear recent searches
  clearRecentSearches(): void {
    localStorage.removeItem('chat_recent_searches');
  }

  // Check if message matches search criteria
  private matchesMessage(message: Message, query: string, filters: SearchFilters): boolean {
    const queryLower = query.toLowerCase();
    
    // Check content match
    if (message.type === 'text' && !message.content.toLowerCase().includes(queryLower)) {
      return false;
    }

    // Check message type filter
    if (filters.messageType && message.type !== filters.messageType) {
      return false;
    }

    // Check date filters
    if (filters.dateFrom && message.timestamp < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && message.timestamp > filters.dateTo) {
      return false;
    }

    // Check read status
    if (filters.isRead !== undefined) {
      const isRead = message.readBy && Object.keys(message.readBy).length > 0;
      if (filters.isRead !== isRead) {
        return false;
      }
    }

    // Check unread status
    if (filters.isUnread !== undefined) {
      const isUnread = !message.readBy || Object.keys(message.readBy).length === 0;
      if (filters.isUnread !== isUnread) {
        return false;
      }
    }

    // Check attachments
    if (filters.hasAttachments !== undefined) {
      const hasAttachments = message.type !== 'text';
      if (filters.hasAttachments !== hasAttachments) {
        return false;
      }
    }

    return true;
  }

  // Check if conversation matches search criteria
  private matchesConversation(conversation: Conversation, query: string, filters: SearchFilters): boolean {
    const queryLower = query.toLowerCase();
    const name = conversation.name || conversation.requestTitle || '';
    
    return name.toLowerCase().includes(queryLower);
  }

  // Check if user matches search criteria
  private matchesUser(user: ChatUser, query: string, filters: SearchFilters): boolean {
    const queryLower = query.toLowerCase();
    const name = user.name || user.displayName || '';
    const username = user.username || '';
    
    return name.toLowerCase().includes(queryLower) || 
           username.toLowerCase().includes(queryLower);
  }

  // Create message search result
  private createMessageResult(
    message: Message, 
    query: string, 
    includeHighlights: boolean, 
    maxHighlights: number
  ): SearchResult | null {
    const conversation = this.conversations.find(c => c.id === message.conversationId);
    if (!conversation) return null;

    const sender = this.users[message.senderId];
    const title = conversation.name || conversation.requestTitle || 'گفتگو';
    const subtitle = sender ? sender.name : 'کاربر ناشناس';

    const result: SearchResult = {
      id: `msg_${message.id}`,
      type: 'message',
      content: message.content,
      title,
      subtitle,
      timestamp: message.timestamp,
      conversationId: message.conversationId,
      messageId: message.id,
      relevanceScore: this.calculateRelevanceScore(message.content, query),
      highlights: includeHighlights ? this.createHighlights(message.content, query, maxHighlights) : [],
    };

    return result;
  }

  // Create conversation search result
  private createConversationResult(
    conversation: Conversation, 
    query: string, 
    includeHighlights: boolean, 
    maxHighlights: number
  ): SearchResult | null {
    const name = conversation.name || conversation.requestTitle || 'گفتگو';
    const subtitle = conversation.type === 'group' ? 'گروه' : 'گفتگوی خصوصی';

    const result: SearchResult = {
      id: `conv_${conversation.id}`,
      type: 'conversation',
      content: name,
      title: name,
      subtitle,
      timestamp: conversation.lastMessageAt || conversation.createdAt,
      conversationId: conversation.id,
      relevanceScore: this.calculateRelevanceScore(name, query),
      highlights: includeHighlights ? this.createHighlights(name, query, maxHighlights) : [],
    };

    return result;
  }

  // Create user search result
  private createUserResult(
    user: ChatUser, 
    query: string, 
    includeHighlights: boolean, 
    maxHighlights: number
  ): SearchResult | null {
    const name = user.name || user.displayName || 'کاربر ناشناس';
    const subtitle = user.username ? `@${user.username}` : '';

    const result: SearchResult = {
      id: `user_${user.id}`,
      type: 'user',
      content: name,
      title: name,
      subtitle,
      timestamp: user.joinedAt,
      userId: user.id,
      relevanceScore: this.calculateRelevanceScore(name, query),
      highlights: includeHighlights ? this.createHighlights(name, query, maxHighlights) : [],
    };

    return result;
  }

  // Calculate relevance score
  private calculateRelevanceScore(content: string, query: string): number {
    const contentLower = content.toLowerCase();
    const queryLower = query.toLowerCase();
    
    let score = 0;
    
    // Exact match gets highest score
    if (contentLower === queryLower) {
      score += 100;
    }
    
    // Starts with query gets high score
    if (contentLower.startsWith(queryLower)) {
      score += 50;
    }
    
    // Contains query gets medium score
    if (contentLower.includes(queryLower)) {
      score += 25;
    }
    
    // Word boundary matches get bonus
    const words = contentLower.split(/\s+/);
    words.forEach(word => {
      if (word.startsWith(queryLower)) {
        score += 10;
      }
    });
    
    return score;
  }

  // Create highlights
  private createHighlights(content: string, query: string, maxHighlights: number): any[] {
    const highlights: any[] = [];
    const queryLower = query.toLowerCase();
    const contentLower = content.toLowerCase();
    
    let startIndex = 0;
    let highlightCount = 0;
    
    while (startIndex < content.length && highlightCount < maxHighlights) {
      const index = contentLower.indexOf(queryLower, startIndex);
      if (index === -1) break;
      
      highlights.push({
        field: 'content',
        text: content.substring(index, index + query.length),
        start: index,
        end: index + query.length,
      });
      
      startIndex = index + query.length;
      highlightCount++;
    }
    
    return highlights;
  }

  // Sort results
  private sortResults(results: SearchResult[], sortBy: string, sortOrder: string): void {
    results.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'relevance':
          comparison = b.relevanceScore - a.relevanceScore;
          break;
        case 'date':
          comparison = b.timestamp - a.timestamp;
          break;
        case 'alphabetical':
          comparison = a.title.localeCompare(b.title, 'fa');
          break;
        default:
          comparison = b.relevanceScore - a.relevanceScore;
      }
      
      return sortOrder === 'asc' ? -comparison : comparison;
    });
  }

  // Rebuild search index
  private rebuildIndex(): void {
    this.searchIndex.clear();
    
    // Index messages
    Object.entries(this.messages).forEach(([conversationId, messages]) => {
      messages.forEach(message => {
        const result = this.createMessageResult(message, '', false, 0);
        if (result) {
          this.searchIndex.set(result.id, result);
        }
      });
    });
    
    // Index conversations
    this.conversations.forEach(conversation => {
      const result = this.createConversationResult(conversation, '', false, 0);
      if (result) {
        this.searchIndex.set(result.id, result);
      }
    });
    
    // Index users
    Object.values(this.users).forEach(user => {
      const result = this.createUserResult(user, '', false, 0);
      if (result) {
        this.searchIndex.set(result.id, result);
      }
    });
  }
}

// Export singleton instance
export const searchService = SearchService.getInstance();
