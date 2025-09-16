// Chat System Models
// This file contains all the data models and business logic for the chat system

import { DatabaseSchema } from '@/lib/database/schema';

// Base model class
export abstract class BaseModel {
  protected id: string;
  protected createdAt: number;
  protected updatedAt: number;

  constructor(id: string) {
    this.id = id;
    this.createdAt = Date.now();
    this.updatedAt = Date.now();
  }

  abstract toJSON(): any;
  abstract validate(): boolean;

  getId(): string {
    return this.id;
  }

  getCreatedAt(): number {
    return this.createdAt;
  }

  getUpdatedAt(): number {
    return this.updatedAt;
  }

  updateTimestamp(): void {
    this.updatedAt = Date.now();
  }
}

// User Model
export class UserModel extends BaseModel {
  private name: string;
  private username: string;
  private displayName: string;
  private email?: string;
  private phone?: string;
  private avatar?: string;
  private bio?: string;
  private isOnline: boolean;
  private lastSeen: number;
  private role: 'requester' | 'supplier' | 'admin' | 'moderator';
  private status: 'available' | 'busy' | 'away' | 'invisible';
  private isVerified: boolean;
  private followersCount: number;
  private followingCount: number;
  private postsCount: number;
  private joinedAt: number;
  private location?: string;
  private website?: string;
  private socialLinks: {
    telegram?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  private settings: {
    soundEnabled: boolean;
    notificationsEnabled: boolean;
    typingIndicatorEnabled: boolean;
    readReceiptsEnabled: boolean;
    messagePreviewEnabled: boolean;
    autoDownloadMedia: boolean;
    theme: 'light' | 'dark' | 'auto';
    fontSize: 'small' | 'medium' | 'large';
    language: string;
    timezone: string;
  };

  constructor(data: Partial<DatabaseSchema['users'][string]>) {
    super(data.id || '');
    this.name = data.name || '';
    this.username = data.username || '';
    this.displayName = data.displayName || '';
    this.email = data.email;
    this.phone = data.phone;
    this.avatar = data.avatar;
    this.bio = data.bio;
    this.isOnline = data.isOnline || false;
    this.lastSeen = data.lastSeen || Date.now();
    this.role = data.role || 'requester';
    this.status = data.status || 'available';
    this.isVerified = data.isVerified || false;
    this.followersCount = data.followersCount || 0;
    this.followingCount = data.followingCount || 0;
    this.postsCount = data.postsCount || 0;
    this.joinedAt = data.joinedAt || Date.now();
    this.location = data.location;
    this.website = data.website;
    this.socialLinks = data.socialLinks || {};
    this.settings = data.settings || {
      soundEnabled: true,
      notificationsEnabled: true,
      typingIndicatorEnabled: true,
      readReceiptsEnabled: true,
      messagePreviewEnabled: true,
      autoDownloadMedia: true,
      theme: 'auto',
      fontSize: 'medium',
      language: 'fa',
      timezone: 'Asia/Tehran',
    };
  }

  toJSON(): DatabaseSchema['users'][string] {
    return {
      id: this.id,
      name: this.name,
      username: this.username,
      displayName: this.displayName,
      email: this.email,
      phone: this.phone,
      avatar: this.avatar,
      bio: this.bio,
      isOnline: this.isOnline,
      lastSeen: this.lastSeen,
      role: this.role,
      status: this.status,
      isVerified: this.isVerified,
      followersCount: this.followersCount,
      followingCount: this.followingCount,
      postsCount: this.postsCount,
      joinedAt: this.joinedAt,
      location: this.location,
      website: this.website,
      socialLinks: this.socialLinks,
      settings: this.settings,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  validate(): boolean {
    return !!(this.id && this.name && this.username && this.displayName);
  }

  // Getters
  getName(): string { return this.name; }
  getUsername(): string { return this.username; }
  getDisplayName(): string { return this.displayName; }
  getEmail(): string | undefined { return this.email; }
  getPhone(): string | undefined { return this.phone; }
  getAvatar(): string | undefined { return this.avatar; }
  getBio(): string | undefined { return this.bio; }
  getIsOnline(): boolean { return this.isOnline; }
  getLastSeen(): number { return this.lastSeen; }
  getRole(): string { return this.role; }
  getStatus(): string { return this.status; }
  getIsVerified(): boolean { return this.isVerified; }
  getFollowersCount(): number { return this.followersCount; }
  getFollowingCount(): number { return this.followingCount; }
  getPostsCount(): number { return this.postsCount; }
  getJoinedAt(): number { return this.joinedAt; }
  getLocation(): string | undefined { return this.location; }
  getWebsite(): string | undefined { return this.website; }
  getSocialLinks(): any { return this.socialLinks; }
  getSettings(): any { return this.settings; }

  // Setters
  setName(name: string): void { this.name = name; this.updateTimestamp(); }
  setUsername(username: string): void { this.username = username; this.updateTimestamp(); }
  setDisplayName(displayName: string): void { this.displayName = displayName; this.updateTimestamp(); }
  setEmail(email: string): void { this.email = email; this.updateTimestamp(); }
  setPhone(phone: string): void { this.phone = phone; this.updateTimestamp(); }
  setAvatar(avatar: string): void { this.avatar = avatar; this.updateTimestamp(); }
  setBio(bio: string): void { this.bio = bio; this.updateTimestamp(); }
  setIsOnline(isOnline: boolean): void { this.isOnline = isOnline; this.updateTimestamp(); }
  setLastSeen(lastSeen: number): void { this.lastSeen = lastSeen; this.updateTimestamp(); }
  setRole(role: string): void { this.role = role as any; this.updateTimestamp(); }
  setStatus(status: string): void { this.status = status as any; this.updateTimestamp(); }
  setIsVerified(isVerified: boolean): void { this.isVerified = isVerified; this.updateTimestamp(); }
  setLocation(location: string): void { this.location = location; this.updateTimestamp(); }
  setWebsite(website: string): void { this.website = website; this.updateTimestamp(); }
  setSocialLinks(socialLinks: any): void { this.socialLinks = socialLinks; this.updateTimestamp(); }
  setSettings(settings: any): void { this.settings = settings; this.updateTimestamp(); }

  // Business logic methods
  updateOnlineStatus(isOnline: boolean): void {
    this.isOnline = isOnline;
    this.lastSeen = Date.now();
    this.updateTimestamp();
  }

  incrementFollowersCount(): void {
    this.followersCount++;
    this.updateTimestamp();
  }

  decrementFollowersCount(): void {
    this.followersCount = Math.max(0, this.followersCount - 1);
    this.updateTimestamp();
  }

  incrementFollowingCount(): void {
    this.followingCount++;
    this.updateTimestamp();
  }

  decrementFollowingCount(): void {
    this.followingCount = Math.max(0, this.followingCount - 1);
    this.updateTimestamp();
  }

  incrementPostsCount(): void {
    this.postsCount++;
    this.updateTimestamp();
  }

  decrementPostsCount(): void {
    this.postsCount = Math.max(0, this.postsCount - 1);
    this.updateTimestamp();
  }
}

// Conversation Model
export class ConversationModel extends BaseModel {
  private type: 'direct' | 'group' | 'request' | 'support';
  private participants: { [userId: string]: boolean };
  private lastMessage?: {
    id: string;
    content: string;
    senderId: string;
    timestamp: number;
    type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
  };
  private lastMessageAt?: number;
  private lastActivity: number;
  private isActive: boolean;
  private isArchived: boolean;
  private isMuted: { [userId: string]: boolean };
  private unreadCount: { [userId: string]: number };
  private requestId?: string;
  private requestTitle?: string;
  private requestCategory?: string;
  private requestLocation?: string;
  private name?: string;
  private description?: string;
  private avatar?: string;
  private admins?: string[];
  private createdBy?: string;
  private adContext?: {
    adId: string;
    title: string;
    price: number;
    currency: string;
    image: string;
    requesterName: string;
    requesterAvatar: string;
  };

  constructor(data: Partial<DatabaseSchema['conversations'][string]>) {
    super(data.id || '');
    this.type = data.type || 'direct';
    this.participants = data.participants || {};
    this.lastMessage = data.lastMessage;
    this.lastMessageAt = data.lastMessageAt;
    this.lastActivity = data.lastActivity || Date.now();
    this.isActive = data.isActive !== false;
    this.isArchived = data.isArchived || false;
    this.isMuted = data.isMuted || {};
    this.unreadCount = data.unreadCount || {};
    this.requestId = data.requestId;
    this.requestTitle = data.requestTitle;
    this.requestCategory = data.requestCategory;
    this.requestLocation = data.requestLocation;
    this.name = data.name;
    this.description = data.description;
    this.avatar = data.avatar;
    this.admins = data.admins;
    this.createdBy = data.createdBy;
    this.adContext = data.adContext;
  }

  toJSON(): DatabaseSchema['conversations'][string] {
    return {
      id: this.id,
      type: this.type,
      participants: this.participants,
      lastMessage: this.lastMessage,
      lastMessageAt: this.lastMessageAt,
      lastActivity: this.lastActivity,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      isActive: this.isActive,
      isArchived: this.isArchived,
      isMuted: this.isMuted,
      unreadCount: this.unreadCount,
      requestId: this.requestId,
      requestTitle: this.requestTitle,
      requestCategory: this.requestCategory,
      requestLocation: this.requestLocation,
      name: this.name,
      description: this.description,
      avatar: this.avatar,
      admins: this.admins,
      createdBy: this.createdBy,
      adContext: this.adContext,
    };
  }

  validate(): boolean {
    return !!(this.id && this.type && Object.keys(this.participants).length > 0);
  }

  // Getters
  getType(): string { return this.type; }
  getParticipants(): { [userId: string]: boolean } { return this.participants; }
  getLastMessage(): any { return this.lastMessage; }
  getLastMessageAt(): number | undefined { return this.lastMessageAt; }
  getLastActivity(): number { return this.lastActivity; }
  getIsActive(): boolean { return this.isActive; }
  getIsArchived(): boolean { return this.isArchived; }
  getIsMuted(): { [userId: string]: boolean } { return this.isMuted; }
  getUnreadCount(): { [userId: string]: number } { return this.unreadCount; }
  getRequestId(): string | undefined { return this.requestId; }
  getRequestTitle(): string | undefined { return this.requestTitle; }
  getRequestCategory(): string | undefined { return this.requestCategory; }
  getRequestLocation(): string | undefined { return this.requestLocation; }
  getName(): string | undefined { return this.name; }
  getDescription(): string | undefined { return this.description; }
  getAvatar(): string | undefined { return this.avatar; }
  getAdmins(): string[] | undefined { return this.admins; }
  getCreatedBy(): string | undefined { return this.createdBy; }
  getAdContext(): any { return this.adContext; }

  // Setters
  setType(type: string): void { this.type = type as any; this.updateTimestamp(); }
  setParticipants(participants: { [userId: string]: boolean }): void { this.participants = participants; this.updateTimestamp(); }
  setLastMessage(lastMessage: any): void { this.lastMessage = lastMessage; this.updateTimestamp(); }
  setLastMessageAt(lastMessageAt: number): void { this.lastMessageAt = lastMessageAt; this.updateTimestamp(); }
  setLastActivity(lastActivity: number): void { this.lastActivity = lastActivity; this.updateTimestamp(); }
  setIsActive(isActive: boolean): void { this.isActive = isActive; this.updateTimestamp(); }
  setIsArchived(isArchived: boolean): void { this.isArchived = isArchived; this.updateTimestamp(); }
  setIsMuted(isMuted: { [userId: string]: boolean }): void { this.isMuted = isMuted; this.updateTimestamp(); }
  setUnreadCount(unreadCount: { [userId: string]: number }): void { this.unreadCount = unreadCount; this.updateTimestamp(); }
  setRequestId(requestId: string): void { this.requestId = requestId; this.updateTimestamp(); }
  setRequestTitle(requestTitle: string): void { this.requestTitle = requestTitle; this.updateTimestamp(); }
  setRequestCategory(requestCategory: string): void { this.requestCategory = requestCategory; this.updateTimestamp(); }
  setRequestLocation(requestLocation: string): void { this.requestLocation = requestLocation; this.updateTimestamp(); }
  setName(name: string): void { this.name = name; this.updateTimestamp(); }
  setDescription(description: string): void { this.description = description; this.updateTimestamp(); }
  setAvatar(avatar: string): void { this.avatar = avatar; this.updateTimestamp(); }
  setAdmins(admins: string[]): void { this.admins = admins; this.updateTimestamp(); }
  setCreatedBy(createdBy: string): void { this.createdBy = createdBy; this.updateTimestamp(); }
  setAdContext(adContext: any): void { this.adContext = adContext; this.updateTimestamp(); }

  // Business logic methods
  addParticipant(userId: string): void {
    this.participants[userId] = true;
    this.unreadCount[userId] = 0;
    this.isMuted[userId] = false;
    this.updateTimestamp();
  }

  removeParticipant(userId: string): void {
    delete this.participants[userId];
    delete this.unreadCount[userId];
    delete this.isMuted[userId];
    this.updateTimestamp();
  }

  updateLastMessage(message: any): void {
    this.lastMessage = message;
    this.lastMessageAt = message.timestamp;
    this.lastActivity = Date.now();
    this.updateTimestamp();
  }

  incrementUnreadCount(userId: string): void {
    if (this.participants[userId]) {
      this.unreadCount[userId] = (this.unreadCount[userId] || 0) + 1;
      this.updateTimestamp();
    }
  }

  resetUnreadCount(userId: string): void {
    if (this.participants[userId]) {
      this.unreadCount[userId] = 0;
      this.updateTimestamp();
    }
  }

  muteForUser(userId: string): void {
    if (this.participants[userId]) {
      this.isMuted[userId] = true;
      this.updateTimestamp();
    }
  }

  unmuteForUser(userId: string): void {
    if (this.participants[userId]) {
      this.isMuted[userId] = false;
      this.updateTimestamp();
    }
  }

  archive(): void {
    this.isArchived = true;
    this.updateTimestamp();
  }

  unarchive(): void {
    this.isArchived = false;
    this.updateTimestamp();
  }

  deactivate(): void {
    this.isActive = false;
    this.updateTimestamp();
  }

  activate(): void {
    this.isActive = true;
    this.updateTimestamp();
  }
}

// Message Model
export class MessageModel extends BaseModel {
  private conversationId: string;
  private senderId: string;
  private content: string;
  private type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
  private timestamp: number;
  private status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  private replyTo?: string;
  private metadata?: any;
  private readBy: { [userId: string]: number };
  private editedAt?: number;
  private deletedAt?: number;
  private reactions?: { [emoji: string]: string[] };

  constructor(data: Partial<DatabaseSchema['messages'][string][string]>) {
    super(data.id || '');
    this.conversationId = data.conversationId || '';
    this.senderId = data.senderId || '';
    this.content = data.content || '';
    this.type = data.type || 'text';
    this.timestamp = data.timestamp || Date.now();
    this.status = data.status || 'sending';
    this.replyTo = data.replyTo;
    this.metadata = data.metadata;
    this.readBy = data.readBy || {};
    this.editedAt = data.editedAt;
    this.deletedAt = data.deletedAt;
    this.reactions = data.reactions;
  }

  toJSON(): DatabaseSchema['messages'][string][string] {
    return {
      id: this.id,
      conversationId: this.conversationId,
      senderId: this.senderId,
      content: this.content,
      type: this.type,
      timestamp: this.timestamp,
      status: this.status,
      replyTo: this.replyTo,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      readBy: this.readBy,
      editedAt: this.editedAt,
      deletedAt: this.deletedAt,
      reactions: this.reactions,
    };
  }

  validate(): boolean {
    return !!(this.id && this.conversationId && this.senderId && this.content);
  }

  // Getters
  getConversationId(): string { return this.conversationId; }
  getSenderId(): string { return this.senderId; }
  getContent(): string { return this.content; }
  getType(): string { return this.type; }
  getTimestamp(): number { return this.timestamp; }
  getStatus(): string { return this.status; }
  getReplyTo(): string | undefined { return this.replyTo; }
  getMetadata(): any { return this.metadata; }
  getReadBy(): { [userId: string]: number } { return this.readBy; }
  getEditedAt(): number | undefined { return this.editedAt; }
  getDeletedAt(): number | undefined { return this.deletedAt; }
  getReactions(): { [emoji: string]: string[] } | undefined { return this.reactions; }

  // Setters
  setConversationId(conversationId: string): void { this.conversationId = conversationId; this.updateTimestamp(); }
  setSenderId(senderId: string): void { this.senderId = senderId; this.updateTimestamp(); }
  setContent(content: string): void { this.content = content; this.updateTimestamp(); }
  setType(type: string): void { this.type = type as any; this.updateTimestamp(); }
  setTimestamp(timestamp: number): void { this.timestamp = timestamp; this.updateTimestamp(); }
  setStatus(status: string): void { this.status = status as any; this.updateTimestamp(); }
  setReplyTo(replyTo: string): void { this.replyTo = replyTo; this.updateTimestamp(); }
  setMetadata(metadata: any): void { this.metadata = metadata; this.updateTimestamp(); }
  setReadBy(readBy: { [userId: string]: number }): void { this.readBy = readBy; this.updateTimestamp(); }
  setEditedAt(editedAt: number): void { this.editedAt = editedAt; this.updateTimestamp(); }
  setDeletedAt(deletedAt: number): void { this.deletedAt = deletedAt; this.updateTimestamp(); }
  setReactions(reactions: { [emoji: string]: string[] }): void { this.reactions = reactions; this.updateTimestamp(); }

  // Business logic methods
  markAsRead(userId: string): void {
    this.readBy[userId] = Date.now();
    this.updateTimestamp();
  }

  markAsDelivered(): void {
    this.status = 'delivered';
    this.updateTimestamp();
  }

  markAsSent(): void {
    this.status = 'sent';
    this.updateTimestamp();
  }

  markAsFailed(): void {
    this.status = 'failed';
    this.updateTimestamp();
  }

  edit(newContent: string): void {
    this.content = newContent;
    this.editedAt = Date.now();
    this.updateTimestamp();
  }

  delete(): void {
    this.deletedAt = Date.now();
    this.updateTimestamp();
  }

  addReaction(emoji: string, userId: string): void {
    if (!this.reactions) {
      this.reactions = {};
    }
    if (!this.reactions[emoji]) {
      this.reactions[emoji] = [];
    }
    if (!this.reactions[emoji].includes(userId)) {
      this.reactions[emoji].push(userId);
    }
    this.updateTimestamp();
  }

  removeReaction(emoji: string, userId: string): void {
    if (this.reactions && this.reactions[emoji]) {
      this.reactions[emoji] = this.reactions[emoji].filter(id => id !== userId);
      if (this.reactions[emoji].length === 0) {
        delete this.reactions[emoji];
      }
    }
    this.updateTimestamp();
  }

  isReadBy(userId: string): boolean {
    return !!this.readBy[userId];
  }

  isDeleted(): boolean {
    return !!this.deletedAt;
  }

  isEdited(): boolean {
    return !!this.editedAt;
  }
}

// Factory functions
export class ModelFactory {
  static createUser(data: Partial<DatabaseSchema['users'][string]>): UserModel {
    return new UserModel(data);
  }

  static createConversation(data: Partial<DatabaseSchema['conversations'][string]>): ConversationModel {
    return new ConversationModel(data);
  }

  static createMessage(data: Partial<DatabaseSchema['messages'][string][string]>): MessageModel {
    return new MessageModel(data);
  }

  static createUserFromJSON(json: DatabaseSchema['users'][string]): UserModel {
    return new UserModel(json);
  }

  static createConversationFromJSON(json: DatabaseSchema['conversations'][string]): ConversationModel {
    return new ConversationModel(json);
  }

  static createMessageFromJSON(json: DatabaseSchema['messages'][string][string]): MessageModel {
    return new MessageModel(json);
  }
}
