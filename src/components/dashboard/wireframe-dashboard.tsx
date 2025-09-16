/**
 * Wireframe Dashboard Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive dashboard system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  User, 
  MessageCircle, 
  Bell, 
  Settings, 
  Search, 
  Filter, 
  MoreVertical, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Download, 
  Share2, 
  Star, 
  Heart, 
  Bookmark, 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  BarChart3, 
  PieChart, 
  LineChart, 
  Activity, 
  Target, 
  Award, 
  Zap, 
  Shield, 
  Lock, 
  Unlock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Info, 
  RefreshCw, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Maximize, 
  Minimize, 
  RotateCw, 
  Download as DownloadIcon, 
  Upload, 
  Copy, 
  ExternalLink
} from 'lucide-react';

// Dashboard Variants
type DashboardVariant = 'default' | 'compact' | 'extended' | 'minimal';
type WidgetSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type WidgetType = 'stat' | 'chart' | 'table' | 'list' | 'calendar' | 'map' | 'image' | 'text' | 'custom';

// Widget Interface
interface Widget {
  id: string;
  type: WidgetType;
  title: string;
  size: WidgetSize;
  position: { x: number; y: number };
  data: any;
  config?: any;
  isDraggable?: boolean;
  isResizable?: boolean;
  isCollapsible?: boolean;
  isCollapsed?: boolean;
  className?: string;
}

// Dashboard Layout
interface DashboardLayout {
  id: string;
  name: string;
  widgets: Widget[];
  columns: number;
  gap: keyof typeof SPACING_SCALE;
}

// Wireframe Dashboard Props
interface WireframeDashboardProps extends WireframeProps {
  widgets: Widget[];
  layout?: DashboardLayout;
  onWidgetUpdate?: (widget: Widget) => void;
  onWidgetDelete?: (widgetId: string) => void;
  onWidgetAdd?: (widget: Widget) => void;
  onLayoutChange?: (layout: DashboardLayout) => void;
  className?: string;
}

// Wireframe Dashboard Component
export const WireframeDashboard: React.FC<WireframeDashboardProps> = ({
  widgets,
  layout,
  onWidgetUpdate,
  onWidgetDelete,
  onWidgetAdd,
  onLayoutChange,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState<Widget | null>(null);

  const dashboardClasses = cn(
    'w-full min-h-screen bg-gray-50 dark:bg-gray-900',
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const gridClasses = cn(
    'grid gap-4',
    {
      'grid-cols-1': layout?.columns === 1,
      'grid-cols-2': layout?.columns === 2,
      'grid-cols-3': layout?.columns === 3,
      'grid-cols-4': layout?.columns === 4,
      'grid-cols-6': layout?.columns === 6,
      'grid-cols-12': layout?.columns === 12,
    },
    `gap-${layout?.gap || 'md'}`
  );

  const handleWidgetClick = (widget: Widget) => {
    setSelectedWidget(widget);
  };

  const handleWidgetEdit = (widget: Widget) => {
    onWidgetUpdate?.(widget);
  };

  const handleWidgetDelete = (widgetId: string) => {
    onWidgetDelete?.(widgetId);
  };

  const handleWidgetCollapse = (widget: Widget) => {
    const updatedWidget = { ...widget, isCollapsed: !widget.isCollapsed };
    onWidgetUpdate?.(updatedWidget);
  };

  const handleWidgetResize = (widget: Widget, newSize: WidgetSize) => {
    const updatedWidget = { ...widget, size: newSize };
    onWidgetUpdate?.(updatedWidget);
  };

  const handleWidgetDrag = (widget: Widget) => {
    setDraggedWidget(widget);
  };

  const handleWidgetDrop = (targetWidget: Widget) => {
    if (draggedWidget && draggedWidget.id !== targetWidget.id) {
      // Swap positions
      const updatedWidgets = widgets.map(w => {
        if (w.id === draggedWidget.id) {
          return { ...w, position: targetWidget.position };
        }
        if (w.id === targetWidget.id) {
          return { ...w, position: draggedWidget.position };
        }
        return w;
      });
      
      onLayoutChange?.({
        ...layout!,
        widgets: updatedWidgets
      });
    }
    setDraggedWidget(null);
  };

  return (
    <div className={dashboardClasses} {...props}>
      {/* Dashboard Header */}
      <WireframeDashboardHeader
        title="داشبورد"
        subtitle="نمای کلی سیستم"
        onEditMode={() => setIsEditMode(!isEditMode)}
        onAddWidget={() => {}}
        onSettings={() => {}}
        isEditMode={isEditMode}
      />

      {/* Dashboard Grid */}
      <div className={gridClasses}>
        {widgets.map((widget) => (
          <WireframeWidget
            key={widget.id}
            widget={widget}
            isEditMode={isEditMode}
            isSelected={selectedWidget?.id === widget.id}
            onClick={() => handleWidgetClick(widget)}
            onEdit={() => handleWidgetEdit(widget)}
            onDelete={() => handleWidgetDelete(widget.id)}
            onCollapse={() => handleWidgetCollapse(widget)}
            onResize={(newSize) => handleWidgetResize(widget, newSize)}
            onDrag={() => handleWidgetDrag(widget)}
            onDrop={() => handleWidgetDrop(widget)}
          />
        ))}
      </div>

      {/* Widget Editor */}
      {selectedWidget && isEditMode && (
        <WireframeWidgetEditor
          widget={selectedWidget}
          onUpdate={onWidgetUpdate}
          onClose={() => setSelectedWidget(null)}
        />
      )}
    </div>
  );
};

// Wireframe Dashboard Header Component
export const WireframeDashboardHeader: React.FC<{
  title: string;
  subtitle?: string;
  onEditMode: () => void;
  onAddWidget: () => void;
  onSettings: () => void;
  isEditMode: boolean;
  className?: string;
}> = ({ title, subtitle, onEditMode, onAddWidget, onSettings, isEditMode, className }) => {
  const headerClasses = cn(
    'flex items-center justify-between p-6 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700',
    className
  );

  return (
    <div className={headerClasses}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
        {subtitle && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
        )}
      </div>
      
      <div className="flex items-center space-x-2 rtl:space-x-reverse">
        <button
          onClick={onEditMode}
          className={cn(
            'px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200',
            isEditMode
              ? 'bg-primary text-primary-foreground'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          )}
        >
          {isEditMode ? 'خروج از ویرایش' : 'ویرایش'}
        </button>
        
        <button
          onClick={onAddWidget}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
        >
          <Plus className="w-5 h-5" />
        </button>
        
        <button
          onClick={onSettings}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors duration-200"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// Wireframe Widget Component
export const WireframeWidget: React.FC<{
  widget: Widget;
  isEditMode: boolean;
  isSelected: boolean;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCollapse: () => void;
  onResize: (size: WidgetSize) => void;
  onDrag: () => void;
  onDrop: () => void;
  className?: string;
}> = ({
  widget,
  isEditMode,
  isSelected,
  onClick,
  onEdit,
  onDelete,
  onCollapse,
  onResize,
  onDrag,
  onDrop,
  className
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const widgetClasses = cn(
    'bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-all duration-200',
    {
      'cursor-pointer hover:shadow-md': !isEditMode,
      'cursor-move': isEditMode,
      'ring-2 ring-primary': isSelected,
      'hover:shadow-lg': isHovered,
    },
    className
  );

  const getSizeClasses = () => {
    switch (widget.size) {
      case 'sm':
        return 'col-span-1 row-span-1';
      case 'md':
        return 'col-span-2 row-span-1';
      case 'lg':
        return 'col-span-3 row-span-2';
      case 'xl':
        return 'col-span-4 row-span-2';
      case '2xl':
        return 'col-span-6 row-span-3';
      default:
        return 'col-span-2 row-span-1';
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleDragStart = (e: React.DragEvent) => {
    if (isEditMode) {
      e.dataTransfer.setData('text/plain', widget.id);
      onDrag();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (isEditMode) {
      onDrop();
    }
  };

  return (
    <div
      className={cn(widgetClasses, getSizeClasses())}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      draggable={isEditMode}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {widget.title}
          </h3>
          {widget.isCollapsible && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCollapse();
              }}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
            >
              {widget.isCollapsed ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
        
        {(isEditMode || isHovered) && (
          <div className="flex items-center space-x-1 rtl:space-x-reverse">
            {isEditMode && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                >
                  <Edit className="w-4 h-4" />
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="p-1 text-gray-400 hover:text-red-600 transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  // Show resize menu
                }}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Widget Content */}
      {!widget.isCollapsed && (
        <div className="p-4">
          <WireframeWidgetContent widget={widget} />
        </div>
      )}
    </div>
  );
};

// Wireframe Widget Content Component
export const WireframeWidgetContent: React.FC<{
  widget: Widget;
  className?: string;
}> = ({ widget, className }) => {
  const contentClasses = cn('w-full', className);

  switch (widget.type) {
    case 'stat':
      return <WireframeStatWidget data={widget.data} className={contentClasses} />;
    case 'chart':
      return <WireframeChartWidget data={widget.data} className={contentClasses} />;
    case 'table':
      return <WireframeTableWidget data={widget.data} className={contentClasses} />;
    case 'list':
      return <WireframeListWidget data={widget.data} className={contentClasses} />;
    case 'calendar':
      return <WireframeCalendarWidget data={widget.data} className={contentClasses} />;
    case 'map':
      return <WireframeMapWidget data={widget.data} className={contentClasses} />;
    case 'image':
      return <WireframeImageWidget data={widget.data} className={contentClasses} />;
    case 'text':
      return <WireframeTextWidget data={widget.data} className={contentClasses} />;
    default:
      return <div className={contentClasses}>محتوای ویجت</div>;
  }
};

// Wireframe Stat Widget Component
export const WireframeStatWidget: React.FC<{
  data: {
    value: string | number;
    label: string;
    change?: number;
    trend?: 'up' | 'down' | 'neutral';
    icon?: React.ReactNode;
    color?: string;
  };
  className?: string;
}> = ({ data, className }) => {
  const statClasses = cn('text-center', className);

  return (
    <div className={statClasses}>
      <div className="flex items-center justify-center mb-2">
        {data.icon && (
          <div className="mr-2 rtl:ml-2">
            {data.icon}
          </div>
        )}
        <div className="text-3xl font-bold text-gray-900 dark:text-white">
          {data.value}
        </div>
      </div>
      
      <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
        {data.label}
      </div>
      
      {data.change !== undefined && (
        <div className={cn(
          'flex items-center justify-center text-xs',
          {
            'text-green-600': data.trend === 'up',
            'text-red-600': data.trend === 'down',
            'text-gray-500': data.trend === 'neutral',
          }
        )}>
          {data.trend === 'up' && <TrendingUp className="w-3 h-3 mr-1" />}
          {data.trend === 'down' && <TrendingDown className="w-3 h-3 mr-1" />}
          {data.change > 0 ? '+' : ''}{data.change}%
        </div>
      )}
    </div>
  );
};

// Wireframe Chart Widget Component
export const WireframeChartWidget: React.FC<{
  data: {
    type: 'line' | 'bar' | 'pie' | 'area';
    title: string;
    data: any[];
  };
  className?: string;
}> = ({ data, className }) => {
  const chartClasses = cn('w-full h-64', className);

  return (
    <div className={chartClasses}>
      <div className="flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-2 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
            {data.type === 'line' && <LineChart className="w-8 h-8 text-gray-500" />}
            {data.type === 'bar' && <BarChart3 className="w-8 h-8 text-gray-500" />}
            {data.type === 'pie' && <PieChart className="w-8 h-8 text-gray-500" />}
            {data.type === 'area' && <Activity className="w-8 h-8 text-gray-500" />}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{data.title}</p>
        </div>
      </div>
    </div>
  );
};

// Wireframe Table Widget Component
export const WireframeTableWidget: React.FC<{
  data: {
    columns: string[];
    rows: any[][];
  };
  className?: string;
}> = ({ data, className }) => {
  const tableClasses = cn('w-full', className);

  return (
    <div className={tableClasses}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              {data.columns.map((column, index) => (
                <th key={index} className="text-left py-2 px-3 font-medium text-gray-500 dark:text-gray-400">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-gray-100 dark:border-gray-800">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="py-2 px-3 text-gray-900 dark:text-white">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Wireframe List Widget Component
export const WireframeListWidget: React.FC<{
  data: {
    items: Array<{
      title: string;
      subtitle?: string;
      icon?: React.ReactNode;
      value?: string;
    }>;
  };
  className?: string;
}> = ({ data, className }) => {
  const listClasses = cn('space-y-2', className);

  return (
    <div className={listClasses}>
      {data.items.map((item, index) => (
        <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {item.icon && (
              <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                {item.icon}
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{item.title}</p>
              {item.subtitle && (
                <p className="text-xs text-gray-500 dark:text-gray-400">{item.subtitle}</p>
              )}
            </div>
          </div>
          {item.value && (
            <span className="text-sm text-gray-500 dark:text-gray-400">{item.value}</span>
          )}
        </div>
      ))}
    </div>
  );
};

// Wireframe Calendar Widget Component
export const WireframeCalendarWidget: React.FC<{
  data: {
    events: Array<{
      title: string;
      date: string;
      time?: string;
      color?: string;
    }>;
  };
  className?: string;
}> = ({ data, className }) => {
  const calendarClasses = cn('w-full', className);

  return (
    <div className={calendarClasses}>
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">تقویم</h3>
      </div>
      
      <div className="space-y-2">
        {data.events.map((event, index) => (
          <div key={index} className="flex items-center space-x-3 rtl:space-x-reverse p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="w-3 h-3 bg-primary rounded-full" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white">{event.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{event.date}</p>
            </div>
            {event.time && (
              <span className="text-xs text-gray-500 dark:text-gray-400">{event.time}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Wireframe Map Widget Component
export const WireframeMapWidget: React.FC<{
  data: {
    title: string;
    locations: Array<{
      name: string;
      lat: number;
      lng: number;
    }>;
  };
  className?: string;
}> = ({ data, className }) => {
  const mapClasses = cn('w-full h-48 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center', className);

  return (
    <div className={mapClasses}>
      <div className="text-center">
        <MapPin className="w-8 h-8 text-gray-500 mx-auto mb-2" />
        <p className="text-sm text-gray-500 dark:text-gray-400">{data.title}</p>
      </div>
    </div>
  );
};

// Wireframe Image Widget Component
export const WireframeImageWidget: React.FC<{
  data: {
    src: string;
    alt: string;
    title?: string;
  };
  className?: string;
}> = ({ data, className }) => {
  const imageClasses = cn('w-full h-48 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden', className);

  return (
    <div className={imageClasses}>
      <img
        src={data.src}
        alt={data.alt}
        className="w-full h-full object-cover"
      />
      {data.title && (
        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2">
          <p className="text-sm font-medium">{data.title}</p>
        </div>
      )}
    </div>
  );
};

// Wireframe Text Widget Component
export const WireframeTextWidget: React.FC<{
  data: {
    title: string;
    content: string;
  };
  className?: string;
}> = ({ data, className }) => {
  const textClasses = cn('w-full', className);

  return (
    <div className={textClasses}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{data.title}</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400">{data.content}</p>
    </div>
  );
};

// Wireframe Widget Editor Component
export const WireframeWidgetEditor: React.FC<{
  widget: Widget;
  onUpdate: (widget: Widget) => void;
  onClose: () => void;
  className?: string;
}> = ({ widget, onUpdate, onClose, className }) => {
  const editorClasses = cn(
    'fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center',
    className
  );

  return (
    <div className={editorClasses} onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          ویرایش ویجت
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              عنوان
            </label>
            <input
              type="text"
              value={widget.title}
              onChange={(e) => onUpdate({ ...widget, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              اندازه
            </label>
            <select
              value={widget.size}
              onChange={(e) => onUpdate({ ...widget, size: e.target.value as WidgetSize })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              <option value="sm">کوچک</option>
              <option value="md">متوسط</option>
              <option value="lg">بزرگ</option>
              <option value="xl">خیلی بزرگ</option>
              <option value="2xl">بسیار بزرگ</option>
            </select>
          </div>
        </div>
        
        <div className="flex justify-end space-x-2 rtl:space-x-reverse mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 dark:bg-gray-800 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            لغو
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary/90 transition-colors duration-200"
          >
            ذخیره
          </button>
        </div>
      </div>
    </div>
  );
};

export default WireframeDashboard;
