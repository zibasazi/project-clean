'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Save, 
  RotateCcw, 
  Download, 
  Upload, 
  Eye, 
  EyeOff, 
  ChevronDown, 
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Info,
  Lock,
  Unlock,
  RefreshCw,
  History,
  Copy,
  Trash2
} from 'lucide-react';
import { SettingsService, SystemSettings, SettingsGroup } from '@/lib/admin/settings';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function SettingsDashboard() {
  const [settingsGroups, setSettingsGroups] = useState<SettingsGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['general']));
  const [changedSettings, setChangedSettings] = useState<Map<string, any>>(new Map());
  const [validationErrors, setValidationErrors] = useState<Map<string, string[]>>(new Map());
  const { hasPermission } = useAdminAuth();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const groups = await SettingsService.getSettingsGroups();
      setSettingsGroups(groups);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };

  const handleSettingChange = async (settingId: string, value: any) => {
    // Validate setting
    const validation = await SettingsService.validateSetting(settingId, value);
    
    if (validation.isValid) {
      setChangedSettings(prev => new Map(prev.set(settingId, value)));
      setValidationErrors(prev => {
        const newErrors = new Map(prev);
        newErrors.delete(settingId);
        return newErrors;
      });
    } else {
      setValidationErrors(prev => new Map(prev.set(settingId, validation.errors)));
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const settingsToUpdate = Array.from(changedSettings.entries()).map(([id, value]) => ({
        id,
        value
      }));

      const result = await SettingsService.updateSettings(
        settingsToUpdate,
        'current-admin-id'
      );

      if (result.success) {
        setChangedSettings(new Map());
        await loadSettings();
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const resetGroup = async (groupId: string) => {
    if (!confirm('آیا از بازگردانی تنظیمات این دسته به حالت پیش‌فرض اطمینان دارید؟')) return;

    try {
      const result = await SettingsService.resetSettings(groupId, 'current-admin-id');
      if (result.success) {
        await loadSettings();
      }
    } catch (error) {
      console.error('Error resetting settings:', error);
    }
  };

  const exportSettings = async (format: 'json' | 'yaml' | 'env') => {
    try {
      const result = await SettingsService.exportSettings(format);
      if (result.success && result.data) {
        const blob = new Blob([result.data], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `settings.${format}`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting settings:', error);
    }
  };

  const renderSettingInput = (setting: SystemSettings) => {
    const hasError = validationErrors.has(setting.id);
    const errors = validationErrors.get(setting.id) || [];
    const currentValue = changedSettings.get(setting.id) ?? setting.value;

    const inputProps = {
      id: setting.id,
      value: currentValue,
      onChange: (e: any) => handleSettingChange(setting.id, e.target.value),
      className: hasError ? 'border-red-500' : '',
      disabled: !hasPermission('manage_settings')
    };

    switch (setting.type) {
      case 'boolean':
        return (
          <div className="flex items-center space-x-2 space-x-reverse">
            <Switch
              checked={currentValue}
              onCheckedChange={(checked) => handleSettingChange(setting.id, checked)}
              disabled={!hasPermission('manage_settings')}
            />
            <Label htmlFor={setting.id}>
              {currentValue ? 'فعال' : 'غیرفعال'}
            </Label>
          </div>
        );

      case 'number':
        return (
          <Input
            {...inputProps}
            type="number"
            min={setting.validation?.min}
            max={setting.validation?.max}
          />
        );

      case 'string':
        if (setting.isSensitive) {
          return (
            <div className="relative">
              <Input
                {...inputProps}
                type="password"
                placeholder="••••••••"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute left-2 top-1/2 transform -translate-y-1/2"
                onClick={() => {
                  const input = document.getElementById(setting.id) as HTMLInputElement;
                  if (input) {
                    input.type = input.type === 'password' ? 'text' : 'password';
                  }
                }}
              >
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          );
        }
        return <Input {...inputProps} />;

      case 'json':
      case 'array':
      case 'object':
        return (
          <Textarea
            {...inputProps}
            rows={4}
            value={typeof currentValue === 'string' ? currentValue : JSON.stringify(currentValue, null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                handleSettingChange(setting.id, parsed);
              } catch {
                handleSettingChange(setting.id, e.target.value);
              }
            }}
          />
        );

      default:
        return <Input {...inputProps} />;
    }
  };

  const getGroupIcon = (groupId: string) => {
    const icons = {
      general: '⚙️',
      security: '🔒',
      email: '📧',
      payment: '💳',
      storage: '💾',
      api: '🔌',
      notifications: '🔔',
      maintenance: '🔧'
    };
    return icons[groupId as keyof typeof icons] || '⚙️';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">تنظیمات سیستم</h1>
          <RefreshCw className="w-5 h-5 animate-spin" />
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">تنظیمات سیستم</h1>
          <p className="text-gray-600">مدیریت و پیکربندی تنظیمات سیستم</p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          {changedSettings.size > 0 && (
            <Button onClick={saveSettings} disabled={saving}>
              {saving ? (
                <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 ml-2" />
              )}
              ذخیره تغییرات ({changedSettings.size})
            </Button>
          )}
          <Button variant="outline" onClick={() => exportSettings('json')}>
            <Download className="w-4 h-4 ml-2" />
            خروجی
          </Button>
        </div>
      </div>

      {/* Settings Groups */}
      <div className="space-y-4">
        {settingsGroups.map((group) => (
          <Card key={group.id} className="overflow-hidden">
            <CardHeader 
              className="cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => toggleGroup(group.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 space-x-reverse">
                  <span className="text-2xl">{getGroupIcon(group.id)}</span>
                  <div>
                    <CardTitle className="text-lg">{group.name}</CardTitle>
                    <p className="text-sm text-gray-600">{group.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Badge variant="outline">
                    {group.settings.length} تنظیمات
                  </Badge>
                  {expandedGroups.has(group.id) ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
            </CardHeader>
            
            {expandedGroups.has(group.id) && (
              <CardContent className="pt-0">
                <div className="space-y-6">
                  {group.settings.map((setting) => {
                    const hasError = validationErrors.has(setting.id);
                    const errors = validationErrors.get(setting.id) || [];
                    const hasChanged = changedSettings.has(setting.id);

                    return (
                      <div key={setting.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <Label htmlFor={setting.id} className="text-sm font-medium">
                              {setting.description}
                              {setting.isRequired && (
                                <span className="text-red-500 mr-1">*</span>
                              )}
                            </Label>
                            {setting.isSensitive && (
                              <Badge variant="outline" className="mr-2">
                                <Lock className="w-3 h-3 ml-1" />
                                حساس
                              </Badge>
                            )}
                          </div>
                          {hasChanged && (
                            <Badge variant="outline" className="text-blue-600">
                              تغییر یافته
                            </Badge>
                          )}
                        </div>
                        
                        <div className="max-w-md">
                          {renderSettingInput(setting)}
                        </div>
                        
                        {hasError && (
                          <div className="text-sm text-red-600 space-y-1">
                            {errors.map((error, index) => (
                              <div key={index} className="flex items-center">
                                <AlertTriangle className="w-4 h-4 ml-1" />
                                {error}
                              </div>
                            ))}
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2 space-x-reverse text-xs text-gray-500">
                          <span>نوع: {setting.type}</span>
                          <span>•</span>
                          <span>پیش‌فرض: {String(setting.defaultValue)}</span>
                          {setting.validation && (
                            <>
                              <span>•</span>
                              <span>اعتبارسنجی: فعال</span>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      {group.settings.length} تنظیمات در این دسته
                    </div>
                    <div className="flex space-x-2 space-x-reverse">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => resetGroup(group.id)}
                        disabled={!hasPermission('manage_settings')}
                      >
                        <RotateCcw className="w-4 h-4 ml-2" />
                        بازگردانی
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => exportSettings('json')}
                      >
                        <Download className="w-4 h-4 ml-2" />
                        خروجی
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Summary */}
      {changedSettings.size > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Info className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">
                  {changedSettings.size} تنظیمات تغییر یافته است
                </span>
              </div>
              <div className="flex space-x-2 space-x-reverse">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setChangedSettings(new Map())}
                >
                  لغو تغییرات
                </Button>
                <Button
                  size="sm"
                  onClick={saveSettings}
                  disabled={saving}
                >
                  {saving ? (
                    <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 ml-2" />
                  )}
                  ذخیره همه
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
