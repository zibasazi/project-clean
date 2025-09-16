'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  MessageSquare, 
  Phone, 
  Mail, 
  Star, 
  Heart, 
  Clock, 
  MapPin, 
  Tag, 
  Filter,
  Search,
  MoreVertical,
  TrendingUp,
  TrendingDown,
  Users,
  Activity,
  BarChart3,
  PieChart,
  Calendar,
  Bell,
  Settings,
  Download,
  Share2,
  Archive,
  Flag
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface UserStats {
  totalDemands: number;
  activeDemands: number;
  completedDemands: number;
  totalContacts: number;
  responseRate: number;
  averageResponseTime: string;
  rating: number;
  totalViews: number;
  monthlyViews: number;
  weeklyViews: number;
}

interface Demand {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  location: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'completed' | 'expired';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  budget?: number;
  urgency: 'low' | 'medium' | 'high';
  createdAt: number;
  updatedAt: number;
  views: number;
  contacts: number;
  responses: number;
  tags: string[];
}

interface Contact {
  id: string;
  demandId: string;
  demandTitle: string;
  supplierId: string;
  supplierName: string;
  supplierAvatar?: string;
  supplierRating: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  contactMethod: 'chat' | 'phone' | 'email';
  timestamp: number;
  responseTime?: number;
  lastMessage?: string;
  lastMessageTime?: number;
}

interface UserDashboardProps {
  userStats: UserStats;
  demands: Demand[];
  contacts: Contact[];
  onEditDemand: (demandId: string) => void;
  onDeleteDemand: (demandId: string) => void;
  onViewDemand: (demandId: string) => void;
  onContactSupplier: (contactId: string) => void;
  onUpdateDemandStatus: (demandId: string, status: Demand['status']) => void;
  onExportData: (type: 'demands' | 'contacts' | 'stats') => void;
  className?: string;
}

const statusColors = {
  'draft': 'bg-gray-100 text-gray-800',
  'pending': 'bg-yellow-100 text-yellow-800',
  'approved': 'bg-green-100 text-green-800',
  'rejected': 'bg-red-100 text-red-800',
  'completed': 'bg-blue-100 text-blue-800',
  'expired': 'bg-gray-100 text-gray-800'
};

const priorityColors = {
  'low': 'text-gray-500',
  'medium': 'text-blue-500',
  'high': 'text-orange-500',
  'urgent': 'text-red-500'
};

const urgencyColors = {
  'low': 'bg-green-100 text-green-800',
  'medium': 'bg-yellow-100 text-yellow-800',
  'high': 'bg-red-100 text-red-800'
};

export function UserDashboard({
  userStats,
  demands,
  contacts,
  onEditDemand,
  onDeleteDemand,
  onViewDemand,
  onContactSupplier,
  onUpdateDemandStatus,
  onExportData,
  className
}: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [demandFilter, setDemandFilter] = useState<string>('all');
  const [contactFilter, setContactFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Filter demands
  const filteredDemands = demands.filter(demand => {
    if (demandFilter === 'all') return true;
    return demand.status === demandFilter;
  });

  // Filter contacts
  const filteredContacts = contacts.filter(contact => {
    if (contactFilter === 'all') return true;
    return contact.status === contactFilter;
  });

  // Sort demands
  const sortedDemands = [...filteredDemands].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return b.createdAt - a.createdAt;
      case 'oldest':
        return a.createdAt - b.createdAt;
      case 'most_views':
        return b.views - a.views;
      case 'most_contacts':
        return b.contacts - a.contacts;
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });

  // Sort contacts
  const sortedContacts = [...filteredContacts].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return b.timestamp - a.timestamp;
      case 'oldest':
        return a.timestamp - b.timestamp;
      case 'rating':
        return b.supplierRating - a.supplierRating;
      default:
        return 0;
    }
  });

  // Format date
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format relative time
  const formatRelativeTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes} دقیقه پیش`;
    if (hours < 24) return `${hours} ساعت پیش`;
    return `${days} روز پیش`;
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">داشبورد کاربری</h1>
          <p className="text-muted-foreground">
            مدیریت نیازمندی‌ها و تماس‌های شما
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 me-2" />
            خروجی
          </Button>
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4 me-2" />
            اشتراک
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 me-2" />
            نیازمندی جدید
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">کل نیازمندی‌ها</p>
                <p className="text-2xl font-bold">{userStats.totalDemands}</p>
              </div>
              <div className="p-2 rounded-full bg-blue-100">
                <Activity className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-600">+12% از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">تماس‌ها</p>
                <p className="text-2xl font-bold">{userStats.totalContacts}</p>
              </div>
              <div className="p-2 rounded-full bg-green-100">
                <MessageSquare className="h-4 w-4 text-green-600" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-600">+8% از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">نرخ پاسخ</p>
                <p className="text-2xl font-bold">{userStats.responseRate}%</p>
              </div>
              <div className="p-2 rounded-full bg-yellow-100">
                <BarChart3 className="h-4 w-4 text-yellow-600" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-600">+5% از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">امتیاز</p>
                <p className="text-2xl font-bold">{userStats.rating.toFixed(1)}</p>
              </div>
              <div className="p-2 rounded-full bg-purple-100">
                <Star className="h-4 w-4 text-purple-600" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-600">+0.2 از ماه گذشته</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="demands">نیازمندی‌ها</TabsTrigger>
          <TabsTrigger value="contacts">تماس‌ها</TabsTrigger>
          <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Demands */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  نیازمندی‌های اخیر
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {demands.slice(0, 5).map((demand) => (
                  <div key={demand.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{demand.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {demand.category}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", statusColors[demand.status])}
                        >
                          {demand.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <div>{formatRelativeTime(demand.createdAt)}</div>
                      <div>{demand.views} بازدید</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Contacts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  تماس‌های اخیر
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {contacts.slice(0, 5).map((contact) => (
                  <div key={contact.id} className="flex items-center gap-3 p-3 rounded-lg border">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={contact.supplierAvatar} />
                      <AvatarFallback>
                        {contact.supplierName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{contact.supplierName}</h4>
                      <p className="text-xs text-muted-foreground truncate">
                        {contact.demandTitle}
                      </p>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <div>{formatRelativeTime(contact.timestamp)}</div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        {contact.supplierRating.toFixed(1)}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Demands Tab */}
        <TabsContent value="demands" className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <Select value={demandFilter} onValueChange={setDemandFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="وضعیت" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="draft">پیش‌نویس</SelectItem>
                <SelectItem value="pending">در انتظار</SelectItem>
                <SelectItem value="approved">تایید شده</SelectItem>
                <SelectItem value="rejected">رد شده</SelectItem>
                <SelectItem value="completed">تکمیل شده</SelectItem>
                <SelectItem value="expired">منقضی شده</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="مرتب‌سازی" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">جدیدترین</SelectItem>
                <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
                <SelectItem value="most_views">بیشترین بازدید</SelectItem>
                <SelectItem value="most_contacts">بیشترین تماس</SelectItem>
                <SelectItem value="title">عنوان</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Demands List */}
          <div className="space-y-4">
            {sortedDemands.map((demand) => (
              <Card key={demand.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{demand.title}</h3>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", statusColors[demand.status])}
                        >
                          {demand.status}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", urgencyColors[demand.urgency])}
                        >
                          {demand.urgency}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {demand.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Tag className="h-3 w-3" />
                          {demand.category} / {demand.subcategory}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {demand.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(demand.createdAt)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {demand.views} بازدید
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {demand.contacts} تماس
                        </div>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onViewDemand(demand.id)}>
                          <Eye className="h-4 w-4 me-2" />
                          مشاهده
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEditDemand(demand.id)}>
                          <Edit className="h-4 w-4 me-2" />
                          ویرایش
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => onDeleteDemand(demand.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 me-2" />
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Contacts Tab */}
        <TabsContent value="contacts" className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <Select value={contactFilter} onValueChange={setContactFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="وضعیت" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="pending">در انتظار</SelectItem>
                <SelectItem value="accepted">پذیرفته شده</SelectItem>
                <SelectItem value="rejected">رد شده</SelectItem>
                <SelectItem value="completed">تکمیل شده</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Contacts List */}
          <div className="space-y-4">
            {sortedContacts.map((contact) => (
              <Card key={contact.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={contact.supplierAvatar} />
                      <AvatarFallback>
                        {contact.supplierName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{contact.supplierName}</h3>
                        <Badge variant="outline" className="text-xs">
                          {contact.status}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span className="text-xs">{contact.supplierRating.toFixed(1)}</span>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-2">
                        {contact.demandTitle}
                      </p>
                      
                      <p className="text-sm mb-3 line-clamp-2">
                        {contact.message}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(contact.timestamp)}
                        </div>
                        <div className="flex items-center gap-1">
                          {contact.contactMethod === 'chat' && <MessageSquare className="h-3 w-3" />}
                          {contact.contactMethod === 'phone' && <Phone className="h-3 w-3" />}
                          {contact.contactMethod === 'email' && <Mail className="h-3 w-3" />}
                          {contact.contactMethod}
                        </div>
                        {contact.responseTime && (
                          <div className="flex items-center gap-1">
                            <span>زمان پاسخ: {contact.responseTime} دقیقه</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <Button
                      size="sm"
                      onClick={() => onContactSupplier(contact.id)}
                    >
                      <MessageSquare className="h-4 w-4 me-2" />
                      پاسخ
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  آمار بازدید
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">کل بازدیدها</span>
                    <span className="font-semibold">{userStats.totalViews}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">این ماه</span>
                    <span className="font-semibold">{userStats.monthlyViews}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">این هفته</span>
                    <span className="font-semibold">{userStats.weeklyViews}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  وضعیت نیازمندی‌ها
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">فعال</span>
                    <span className="font-semibold">{userStats.activeDemands}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">تکمیل شده</span>
                    <span className="font-semibold">{userStats.completedDemands}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">در انتظار</span>
                    <span className="font-semibold">
                      {demands.filter(d => d.status === 'pending').length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
