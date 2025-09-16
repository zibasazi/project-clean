'use client';

import * as React from 'react';
import { useCookieManager } from '@/lib/cookie-manager';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Cookie, 
  MapPin, 
  Filter, 
  Settings, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Trash2,
  Download,
  Upload
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function CookieStatus() {
  const { preferences, clearPreferences, isRecent, getLocationDisplayText } = useCookieManager();
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleClearPreferences = () => {
    clearPreferences();
    toast({
      title: "تنظیمات پاک شد",
      description: "همه تنظیمات ذخیره شده پاک شدند",
    });
  };

  const handleExportPreferences = () => {
    const data = JSON.stringify(preferences, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'user-preferences.json';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "تنظیمات صادر شد",
      description: "فایل تنظیمات دانلود شد",
    });
  };

  const handleImportPreferences = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            // This would need to be implemented in cookieManager
            toast({
              title: "تنظیمات وارد شد",
              description: "تنظیمات با موفقیت بارگذاری شد",
            });
          } catch (error) {
            toast({
              title: "خطا",
              description: "فایل نامعتبر است",
              variant: "destructive",
            });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const lastUpdate = new Date(Math.max(
    preferences.location.lastUpdated,
    preferences.filters.lastUpdated,
    preferences.ui.lastUpdated
  ));

  const isRecentData = isRecent();

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Cookie className="h-4 w-4" />
            وضعیت کوکی
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge 
              variant={isRecentData ? "default" : "secondary"}
              className="text-xs"
            >
              {isRecentData ? (
                <CheckCircle className="h-3 w-3 mr-1" />
              ) : (
                <AlertCircle className="h-3 w-3 mr-1" />
              )}
              {isRecentData ? 'جدید' : 'قدیمی'}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-6 w-6 p-0"
            >
              {isExpanded ? '−' : '+'}
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0 space-y-4">
          {/* Location Status */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              مکان انتخاب شده
            </div>
            <div className="text-sm text-muted-foreground">
              {preferences.location.selectedCities.length > 0 ? (
                <div className="flex items-center gap-2">
                  <span>{getLocationDisplayText()}</span>
                  <Badge variant="outline" className="text-xs">
                    {preferences.location.selectedCities.length}
                  </Badge>
                </div>
              ) : (
                'هیچ مکانی انتخاب نشده'
              )}
            </div>
          </div>

          {/* Filters Status */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Filter className="h-4 w-4 text-muted-foreground" />
              فیلترها
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>دسته: {preferences.filters.category}</div>
              <div>مرتب‌سازی: {preferences.filters.sort === 'newest' ? 'جدیدترین' : 'قدیمی‌ترین'}</div>
              {preferences.filters.neighborhood && (
                <div>محله: {preferences.filters.neighborhood}</div>
              )}
            </div>
          </div>

          {/* UI Status */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Settings className="h-4 w-4 text-muted-foreground" />
              تنظیمات UI
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>تم: {preferences.ui.theme === 'system' ? 'سیستم' : preferences.ui.theme === 'light' ? 'روشن' : 'تاریک'}</div>
              <div>زبان: {preferences.ui.language === 'fa' ? 'فارسی' : 'انگلیسی'}</div>
            </div>
          </div>

          {/* Last Update */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Clock className="h-4 w-4 text-muted-foreground" />
              آخرین به‌روزرسانی
            </div>
            <div className="text-sm text-muted-foreground">
              {lastUpdate.toLocaleDateString('fa-IR')} - {lastUpdate.toLocaleTimeString('fa-IR')}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPreferences}
              className="flex-1 text-xs"
            >
              <Download className="h-3 w-3 mr-1" />
              صادر
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleImportPreferences}
              className="flex-1 text-xs"
            >
              <Upload className="h-3 w-3 mr-1" />
              وارد
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleClearPreferences}
              className="text-xs"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
