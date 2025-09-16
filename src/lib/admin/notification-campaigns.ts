import { NotificationType, NotificationChannel, NotificationPriority } from './notifications';

export interface NotificationCampaign {
  id: string;
  name: string;
  description: string;
  type: NotificationType;
  priority: NotificationPriority;
  channels: NotificationChannel[];
  template: {
    subject: string;
    message: string;
    variables: string[];
  };
  recipients: {
    allUsers: boolean;
    userIds?: string[];
    userGroups?: string[];
    filters?: {
      location?: string;
      category?: string;
      lastActive?: Date;
      registrationDate?: {
        from: Date;
        to: Date;
      };
    };
  };
  schedule: {
    type: 'immediate' | 'scheduled' | 'recurring';
    scheduledAt?: Date;
    recurring?: {
      frequency: 'daily' | 'weekly' | 'monthly';
      daysOfWeek?: number[];
      dayOfMonth?: number;
      time: string;
    };
  };
  status: 'draft' | 'scheduled' | 'running' | 'paused' | 'completed' | 'cancelled';
  stats: {
    totalRecipients: number;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    unsubscribed: number;
    failed: number;
    deliveryRate: number;
    openRate: number;
    clickRate: number;
  };
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    lastRunAt?: Date;
    nextRunAt?: Date;
  };
}

export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  category: 'marketing' | 'system' | 'security' | 'maintenance' | 'welcome' | 'reminder';
  template: {
    subject: string;
    message: string;
    variables: string[];
  };
  defaultChannels: NotificationChannel[];
  defaultPriority: NotificationPriority;
  isActive: boolean;
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    usageCount: number;
  };
}

export interface CampaignStats {
  totalCampaigns: number;
  activeCampaigns: number;
  completedCampaigns: number;
  totalRecipients: number;
  totalSent: number;
  averageDeliveryRate: number;
  averageOpenRate: number;
  averageClickRate: number;
  topPerformingCampaigns: {
    campaignId: string;
    name: string;
    openRate: number;
    clickRate: number;
  }[];
  recentActivity: {
    campaignId: string;
    name: string;
    action: string;
    timestamp: Date;
  }[];
}

export class NotificationCampaignService {
  private static campaigns: NotificationCampaign[] = [];
  private static templates: CampaignTemplate[] = [];

  // Campaign Management
  static async createCampaign(campaign: Omit<NotificationCampaign, 'id' | 'stats' | 'metadata'>): Promise<{ success: boolean; campaignId?: string; error?: string }> {
    try {
      const newCampaign: NotificationCampaign = {
        ...campaign,
        id: `campaign_${Date.now()}`,
        stats: {
          totalRecipients: campaign.recipients.allUsers ? 1000 : (campaign.recipients.userIds?.length || 0),
          sent: 0,
          delivered: 0,
          opened: 0,
          clicked: 0,
          unsubscribed: 0,
          failed: 0,
          deliveryRate: 0,
          openRate: 0,
          clickRate: 0
        },
        metadata: {
          createdAt: new Date(),
          updatedAt: new Date(),
          createdBy: 'admin'
        }
      };

      this.campaigns.push(newCampaign);
      return { success: true, campaignId: newCampaign.id };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async getCampaigns(filters?: {
    status?: string;
    type?: string;
    search?: string;
  }): Promise<{ campaigns: NotificationCampaign[]; total: number }> {
    try {
      let filteredCampaigns = [...this.campaigns];

      if (filters?.status) {
        filteredCampaigns = filteredCampaigns.filter(c => c.status === filters.status);
      }

      if (filters?.type) {
        filteredCampaigns = filteredCampaigns.filter(c => c.type === filters.type);
      }

      if (filters?.search) {
        const searchLower = filters.search.toLowerCase();
        filteredCampaigns = filteredCampaigns.filter(c => 
          c.name.toLowerCase().includes(searchLower) ||
          c.description.toLowerCase().includes(searchLower)
        );
      }

      return {
        campaigns: filteredCampaigns.sort((a, b) => 
          new Date(b.metadata.createdAt).getTime() - new Date(a.metadata.createdAt).getTime()
        ),
        total: filteredCampaigns.length
      };
    } catch (error) {
      console.error('Error getting campaigns:', error);
      return { campaigns: [], total: 0 };
    }
  }

  static async getCampaign(campaignId: string): Promise<NotificationCampaign | null> {
    try {
      return this.campaigns.find(c => c.id === campaignId) || null;
    } catch (error) {
      console.error('Error getting campaign:', error);
      return null;
    }
  }

  static async updateCampaign(campaignId: string, updates: Partial<NotificationCampaign>): Promise<{ success: boolean; error?: string }> {
    try {
      const index = this.campaigns.findIndex(c => c.id === campaignId);
      if (index === -1) {
        return { success: false, error: 'Campaign not found' };
      }

      this.campaigns[index] = {
        ...this.campaigns[index],
        ...updates,
        metadata: {
          ...this.campaigns[index].metadata,
          updatedAt: new Date()
        }
      };

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async deleteCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const index = this.campaigns.findIndex(c => c.id === campaignId);
      if (index === -1) {
        return { success: false, error: 'Campaign not found' };
      }

      this.campaigns.splice(index, 1);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Campaign Execution
  static async startCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const campaign = this.campaigns.find(c => c.id === campaignId);
      if (!campaign) {
        return { success: false, error: 'Campaign not found' };
      }

      if (campaign.status !== 'draft' && campaign.status !== 'scheduled') {
        return { success: false, error: 'Campaign cannot be started' };
      }

      // Update campaign status
      await this.updateCampaign(campaignId, {
        status: 'running',
        metadata: {
          ...campaign.metadata,
          lastRunAt: new Date()
        }
      });

      // Simulate campaign execution
      setTimeout(() => {
        this.simulateCampaignProgress(campaignId);
      }, 1000);

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async pauseCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const campaign = this.campaigns.find(c => c.id === campaignId);
      if (!campaign) {
        return { success: false, error: 'Campaign not found' };
      }

      if (campaign.status !== 'running') {
        return { success: false, error: 'Campaign is not running' };
      }

      await this.updateCampaign(campaignId, { status: 'paused' });
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async resumeCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const campaign = this.campaigns.find(c => c.id === campaignId);
      if (!campaign) {
        return { success: false, error: 'Campaign not found' };
      }

      if (campaign.status !== 'paused') {
        return { success: false, error: 'Campaign is not paused' };
      }

      await this.updateCampaign(campaignId, { status: 'running' });
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async cancelCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const campaign = this.campaigns.find(c => c.id === campaignId);
      if (!campaign) {
        return { success: false, error: 'Campaign not found' };
      }

      if (campaign.status === 'completed' || campaign.status === 'cancelled') {
        return { success: false, error: 'Campaign cannot be cancelled' };
      }

      await this.updateCampaign(campaignId, { status: 'cancelled' });
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Template Management
  static async createTemplate(template: Omit<CampaignTemplate, 'id' | 'metadata'>): Promise<{ success: boolean; templateId?: string; error?: string }> {
    try {
      const newTemplate: CampaignTemplate = {
        ...template,
        id: `template_${Date.now()}`,
        metadata: {
          createdAt: new Date(),
          updatedAt: new Date(),
          createdBy: 'admin',
          usageCount: 0
        }
      };

      this.templates.push(newTemplate);
      return { success: true, templateId: newTemplate.id };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async getTemplates(): Promise<CampaignTemplate[]> {
    try {
      return this.templates.sort((a, b) => 
        new Date(b.metadata.createdAt).getTime() - new Date(a.metadata.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error getting templates:', error);
      return [];
    }
  }

  static async getTemplate(templateId: string): Promise<CampaignTemplate | null> {
    try {
      return this.templates.find(t => t.id === templateId) || null;
    } catch (error) {
      console.error('Error getting template:', error);
      return null;
    }
  }

  static async updateTemplate(templateId: string, updates: Partial<CampaignTemplate>): Promise<{ success: boolean; error?: string }> {
    try {
      const index = this.templates.findIndex(t => t.id === templateId);
      if (index === -1) {
        return { success: false, error: 'Template not found' };
      }

      this.templates[index] = {
        ...this.templates[index],
        ...updates,
        metadata: {
          ...this.templates[index].metadata,
          updatedAt: new Date()
        }
      };

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async deleteTemplate(templateId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const index = this.templates.findIndex(t => t.id === templateId);
      if (index === -1) {
        return { success: false, error: 'Template not found' };
      }

      this.templates.splice(index, 1);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Analytics and Stats
  static async getCampaignStats(): Promise<CampaignStats> {
    try {
      const campaigns = this.campaigns;
      const totalCampaigns = campaigns.length;
      const activeCampaigns = campaigns.filter(c => c.status === 'running' || c.status === 'scheduled').length;
      const completedCampaigns = campaigns.filter(c => c.status === 'completed').length;
      
      const totalRecipients = campaigns.reduce((sum, c) => sum + c.stats.totalRecipients, 0);
      const totalSent = campaigns.reduce((sum, c) => sum + c.stats.sent, 0);
      
      const averageDeliveryRate = campaigns.length > 0 
        ? campaigns.reduce((sum, c) => sum + c.stats.deliveryRate, 0) / campaigns.length 
        : 0;
      
      const averageOpenRate = campaigns.length > 0 
        ? campaigns.reduce((sum, c) => sum + c.stats.openRate, 0) / campaigns.length 
        : 0;
      
      const averageClickRate = campaigns.length > 0 
        ? campaigns.reduce((sum, c) => sum + c.stats.clickRate, 0) / campaigns.length 
        : 0;

      const topPerformingCampaigns = campaigns
        .filter(c => c.stats.sent > 0)
        .sort((a, b) => b.stats.openRate - a.stats.openRate)
        .slice(0, 5)
        .map(c => ({
          campaignId: c.id,
          name: c.name,
          openRate: c.stats.openRate,
          clickRate: c.stats.clickRate
        }));

      const recentActivity = campaigns
        .filter(c => c.metadata.lastRunAt)
        .sort((a, b) => new Date(b.metadata.lastRunAt!).getTime() - new Date(a.metadata.lastRunAt!).getTime())
        .slice(0, 10)
        .map(c => ({
          campaignId: c.id,
          name: c.name,
          action: c.status === 'running' ? 'شروع شد' : 
                  c.status === 'completed' ? 'تکمیل شد' : 
                  c.status === 'paused' ? 'متوقف شد' : 'به‌روزرسانی شد',
          timestamp: c.metadata.lastRunAt || c.metadata.updatedAt
        }));

      return {
        totalCampaigns,
        activeCampaigns,
        completedCampaigns,
        totalRecipients,
        totalSent,
        averageDeliveryRate,
        averageOpenRate,
        averageClickRate,
        topPerformingCampaigns,
        recentActivity
      };
    } catch (error) {
      console.error('Error getting campaign stats:', error);
      return {
        totalCampaigns: 0,
        activeCampaigns: 0,
        completedCampaigns: 0,
        totalRecipients: 0,
        totalSent: 0,
        averageDeliveryRate: 0,
        averageOpenRate: 0,
        averageClickRate: 0,
        topPerformingCampaigns: [],
        recentActivity: []
      };
    }
  }

  // Helper Methods
  private static async simulateCampaignProgress(campaignId: string): Promise<void> {
    const campaign = this.campaigns.find(c => c.id === campaignId);
    if (!campaign) return;

    const totalRecipients = campaign.stats.totalRecipients;
    const batchSize = Math.ceil(totalRecipients / 10);
    let sent = 0;

    const interval = setInterval(() => {
      sent += batchSize;
      if (sent > totalRecipients) sent = totalRecipients;

      const delivered = Math.floor(sent * 0.95);
      const opened = Math.floor(delivered * 0.3);
      const clicked = Math.floor(opened * 0.1);
      const failed = sent - delivered;

      const stats = {
        sent,
        delivered,
        opened,
        clicked,
        failed,
        deliveryRate: totalRecipients > 0 ? (delivered / sent) * 100 : 0,
        openRate: delivered > 0 ? (opened / delivered) * 100 : 0,
        clickRate: opened > 0 ? (clicked / opened) * 100 : 0
      };

      this.updateCampaign(campaignId, { stats });

      if (sent >= totalRecipients) {
        clearInterval(interval);
        this.updateCampaign(campaignId, { 
          status: 'completed',
          metadata: {
            ...campaign.metadata,
            lastRunAt: new Date()
          }
        });
      }
    }, 2000);
  }

  static async duplicateCampaign(campaignId: string): Promise<{ success: boolean; newCampaignId?: string; error?: string }> {
    try {
      const campaign = this.campaigns.find(c => c.id === campaignId);
      if (!campaign) {
        return { success: false, error: 'Campaign not found' };
      }

      const duplicatedCampaign: Omit<NotificationCampaign, 'id' | 'stats' | 'metadata'> = {
        ...campaign,
        name: `${campaign.name} (کپی)`,
        status: 'draft'
      };

      return await this.createCampaign(duplicatedCampaign);
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  static async getCampaignAnalytics(campaignId: string, dateRange?: { from: Date; to: Date }): Promise<{
    campaign: NotificationCampaign | null;
    analytics: {
      timeline: { date: string; sent: number; delivered: number; opened: number; clicked: number }[];
      channelPerformance: { channel: NotificationChannel; sent: number; delivered: number; openRate: number }[];
      hourlyStats: { hour: number; sent: number; opened: number }[];
      deviceStats: { device: string; count: number; percentage: number }[];
    };
  }> {
    try {
      const campaign = this.campaigns.find(c => c.id === campaignId);
      if (!campaign) {
        return { campaign: null, analytics: {} as any };
      }

      // Generate mock analytics data
      const analytics = {
        timeline: Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          return {
            date: date.toISOString().split('T')[0],
            sent: Math.floor(Math.random() * 100) + 50,
            delivered: Math.floor(Math.random() * 90) + 45,
            opened: Math.floor(Math.random() * 30) + 15,
            clicked: Math.floor(Math.random() * 10) + 5
          };
        }),
        channelPerformance: campaign.channels.map(channel => ({
          channel,
          sent: Math.floor(Math.random() * 200) + 100,
          delivered: Math.floor(Math.random() * 180) + 90,
          openRate: Math.floor(Math.random() * 40) + 20
        })),
        hourlyStats: Array.from({ length: 24 }, (_, hour) => ({
          hour,
          sent: Math.floor(Math.random() * 20) + 5,
          opened: Math.floor(Math.random() * 10) + 2
        })),
        deviceStats: [
          { device: 'موبایل', count: 450, percentage: 65 },
          { device: 'دسکتاپ', count: 200, percentage: 29 },
          { device: 'تبلت', count: 40, percentage: 6 }
        ]
      };

      return { campaign, analytics };
    } catch (error) {
      console.error('Error getting campaign analytics:', error);
      return { campaign: null, analytics: {} as any };
    }
  }
}
