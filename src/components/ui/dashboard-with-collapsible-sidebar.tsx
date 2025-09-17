"use client"
import React, { useState, useEffect } from "react";
import {
  Home,
  DollarSign,
  Monitor,
  ShoppingCart,
  Tag,
  BarChart3,
  Users,
  ChevronDown,
  ChevronsRight,
  Moon,
  Sun,
  TrendingUp,
  Activity,
  Package,
  Bell,
  Settings,
  HelpCircle,
  User,
  FileText,
  MapPin,
  Folder,
  Building,
  Shield,
  CreditCard,
  LifeBuoy,
  MessageSquare,
  LogOut,
} from "lucide-react";

// Import management components
import { AdsManagement } from '@/components/admin/ads-management';
import { CategoriesManagement } from '@/components/admin/categories-management';
import { LocationsManagement } from '@/components/admin/locations-management';
import { UsersManagement } from '@/components/admin/users-management';
import { BusinessesManagement } from '@/components/admin/businesses-management';
import { SettingsManagement } from '@/components/admin/settings-management';

export const Example = () => {
  const [isDark, setIsDark] = useState(false);
  const [selectedSection, setSelectedSection] = useState("Dashboard");

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className={`flex min-h-screen w-full ${isDark ? 'dark' : ''}`}>
      <div className="flex w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <Sidebar selected={selectedSection} setSelected={setSelectedSection} />
        <ExampleContent isDark={isDark} setIsDark={setIsDark} selectedSection={selectedSection} />
      </div>
    </div>
  );
};

const Sidebar = ({ selected, setSelected }) => {
  const [open, setOpen] = useState(true);

  return (
    <nav
      className={`sticky top-0 h-screen shrink-0 border-r transition-all duration-300 ease-in-out ${
        open ? 'w-64' : 'w-16'
      } border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-sm`}
    >
      <TitleSection open={open} />

      <div className="space-y-1 mb-8">
        <Option
          Icon={Home}
          title="Dashboard"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={FileText}
          title="آگهی‌ها"
          selected={selected}
          setSelected={setSelected}
          open={open}
          notifs={3}
        />
        <Option
          Icon={Folder}
          title="دسته‌بندی‌ها"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={MapPin}
          title="مکان‌ها"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={Users}
          title="کاربران"
          selected={selected}
          setSelected={setSelected}
          open={open}
          notifs={12}
        />
        <Option
          Icon={Building}
          title="کسب‌وکارها"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={Package}
          title="محصولات/خدمات"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={CreditCard}
          title="تراکنش‌ها"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={BarChart3}
          title="گزارشات"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={Shield}
          title="نقش‌ها و دسترسی‌ها"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={DollarSign}
          title="درآمد"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={Bell}
          title="اعلان‌ها"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={MessageSquare}
          title="لاگ‌ها"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={LifeBuoy}
          title="پشتیبانی"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
        <Option
          Icon={Monitor}
          title="مشاهده سایت"
          selected={selected}
          setSelected={setSelected}
          open={open}
        />
      </div>

      {open && (
        <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-1">
          <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Account
          </div>
          <Option
            Icon={Settings}
            title="تنظیمات"
            selected={selected}
            setSelected={setSelected}
            open={open}
          />
          <Option
            Icon={HelpCircle}
            title="راهنما و پشتیبانی"
            selected={selected}
            setSelected={setSelected}
            open={open}
          />
          <Option
            Icon={LogOut}
            title="خروج"
            selected={selected}
            setSelected={setSelected}
            open={open}
          />
        </div>
      )}

      <ToggleClose open={open} setOpen={setOpen} />
    </nav>
  );
};

const Option = ({ Icon, title, selected, setSelected, open, notifs }) => {
  const isSelected = selected === title;
  
  return (
    <button
      onClick={() => setSelected(title)}
      className={`relative flex h-11 w-full items-center rounded-md transition-all duration-200 ${
        isSelected 
          ? "bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 shadow-sm border-l-2 border-blue-500" 
          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200"
      }`}
    >
      <div className="grid h-full w-12 place-content-center">
        <Icon className="h-4 w-4" />
      </div>
      
      {open && (
        <span
          className={`text-sm font-medium transition-opacity duration-200 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {title}
        </span>
      )}

      {notifs && open && (
        <span className="absolute right-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 dark:bg-blue-600 text-xs text-white font-medium">
          {notifs}
        </span>
      )}
    </button>
  );
};

const TitleSection = ({ open }) => {
  return (
    <div className="mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
      <div className="flex cursor-pointer items-center justify-between rounded-md p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
        <div className="flex items-center gap-3">
          <Logo />
          {open && (
            <div className={`transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`}>
              <div className="flex items-center gap-2">
                <div>
                  <span className="block text-sm font-semibold text-gray-900 dark:text-gray-100">
                    نیازفایندر
                  </span>
                  <span className="block text-xs text-gray-500 dark:text-gray-400">
                    پنل مدیریت
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        {open && (
          <ChevronDown className="h-4 w-4 text-gray-400 dark:text-gray-500" />
        )}
      </div>
    </div>
  );
};

const Logo = () => {
  return (
    <div className="grid size-10 shrink-0 place-content-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm">
      <svg
        width="20"
        height="auto"
        viewBox="0 0 50 39"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="fill-white"
      >
        <path
          d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z"
        />
        <path
          d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z"
        />
      </svg>
    </div>
  );
};

const ToggleClose = ({ open, setOpen }) => {
  return (
    <button
      onClick={() => setOpen(!open)}
      className="absolute bottom-0 left-0 right-0 border-t border-gray-200 dark:border-gray-800 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
    >
      <div className="flex items-center p-3">
        <div className="grid size-10 place-content-center">
          <ChevronsRight
            className={`h-4 w-4 transition-transform duration-300 text-gray-500 dark:text-gray-400 ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
        {open && (
          <span
            className={`text-sm font-medium text-gray-600 dark:text-gray-300 transition-opacity duration-200 ${
              open ? 'opacity-100' : 'opacity-0'
            }`}
          >
            مخفی کردن
          </span>
        )}
      </div>
    </button>
  );
};

const ExampleContent = ({ isDark, setIsDark, selectedSection }) => {
  const renderContent = () => {
    switch (selectedSection) {
      case "Dashboard":
        return <DashboardContent isDark={isDark} setIsDark={setIsDark} />;
      case "آگهی‌ها":
        return <AdsManagement />;
      case "دسته‌بندی‌ها":
        return <CategoriesManagement />;
      case "مکان‌ها":
        return <LocationsManagement />;
      case "کاربران":
        return <UsersManagement />;
      case "کسب‌وکارها":
        return <BusinessesManagement />;
      case "محصولات/خدمات":
        return <ProductsManagementContent />;
      case "تراکنش‌ها":
        return <TransactionsManagementContent />;
      case "گزارشات":
        return <ReportsManagementContent />;
      case "نقش‌ها و دسترسی‌ها":
        return <RolesManagementContent />;
      case "درآمد":
        return <RevenueManagementContent />;
      case "اعلان‌ها":
        return <NotificationsManagementContent />;
      case "لاگ‌ها":
        return <LogsManagementContent />;
      case "پشتیبانی":
        return <SupportManagementContent />;
      case "مشاهده سایت":
        return <ViewSiteContent />;
      case "تنظیمات":
        return <SettingsManagement />;
      case "راهنما و پشتیبانی":
        return <HelpManagementContent />;
      case "خروج":
        return <LogoutContent />;
      default:
        return <DashboardContent isDark={isDark} setIsDark={setIsDark} />;
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-6 overflow-auto">
      {renderContent()}
    </div>
  );
};

const DashboardContent = ({ isDark, setIsDark }) => {
  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">داشبورد مدیریت</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">خوش آمدید به پنل مدیریت نیازفایندر</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
          </button>
          <button
            onClick={() => setIsDark(!isDark)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            <User className="h-5 w-5" />
          </button>
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <h3 className="font-medium text-slate-600 dark:text-slate-400 mb-1">کل فروش</h3>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">۲۴,۵۶۷,۰۰۰ تومان</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">+12% از ماه گذشته</p>
        </div>
        
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <h3 className="font-medium text-slate-600 dark:text-slate-400 mb-1">کاربران فعال</h3>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">۱,۲۳۴</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">+5% از هفته گذشته</p>
        </div>
        
        <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <ShoppingCart className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <h3 className="font-medium text-gray-600 dark:text-gray-400 mb-1">سفارشات</h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">۴۵۶</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">+8% از دیروز</p>
        </div>

        <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <Package className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <h3 className="font-medium text-gray-600 dark:text-gray-400 mb-1">محصولات</h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">۸۹</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">+3 مورد جدید این هفته</p>
        </div>
      </div>
      
      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">فعالیت‌های اخیر</h3>
              <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                مشاهده همه
              </button>
            </div>
            <div className="space-y-4">
              {[
                { icon: DollarSign, title: "فروش جدید ثبت شد", desc: "سفارش #1234 تکمیل شد", time: "2 دقیقه پیش", color: "green" },
                { icon: Users, title: "کاربر جدید ثبت نام کرد", desc: "john.doe@example.com عضو شد", time: "5 دقیقه پیش", color: "blue" },
                { icon: Package, title: "محصول به‌روزرسانی شد", desc: "موجودی آیفون 15 پرو به‌روزرسانی شد", time: "10 دقیقه پیش", color: "purple" },
                { icon: Activity, title: "نگهداری سیستم", desc: "پشتیبان‌گیری برنامه‌ریزی شده تکمیل شد", time: "1 ساعت پیش", color: "orange" },
                { icon: Bell, title: "اعلان جدید", desc: "نتایج کمپین بازاریابی", time: "2 ساعت پیش", color: "red" },
              ].map((activity, i) => (
                <div key={i} className="flex items-center space-x-4 space-x-reverse p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className={`p-2 rounded-lg ${
                    activity.color === 'green' ? 'bg-green-50 dark:bg-green-900/20' :
                    activity.color === 'blue' ? 'bg-blue-50 dark:bg-blue-900/20' :
                    activity.color === 'purple' ? 'bg-purple-50 dark:bg-purple-900/20' :
                    activity.color === 'orange' ? 'bg-orange-50 dark:bg-orange-900/20' :
                    'bg-red-50 dark:bg-red-900/20'
                  }`}>
                    <activity.icon className={`h-4 w-4 ${
                      activity.color === 'green' ? 'text-green-600 dark:text-green-400' :
                      activity.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                      activity.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                      activity.color === 'orange' ? 'text-orange-600 dark:text-orange-400' :
                      'text-red-600 dark:text-red-400'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {activity.desc}
                    </p>
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">
                    {activity.time}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">آمار سریع</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">نرخ تبدیل</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">3.2%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '32%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">نرخ پرش</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">45%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">بازدید صفحه</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">8.7k</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '87%' }}></div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">محصولات برتر</h3>
            <div className="space-y-3">
              {['آیفون 15 پرو', 'مک‌بوک ایر M2', 'ایرپادز پرو', 'آیپد ایر'].map((product, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{product}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {Math.floor(Math.random() * 1000 + 500).toLocaleString('fa-IR')} تومان
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Management Components

const ProductsManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">مدیریت محصولات/خدمات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مدیریت محصولات و خدمات ارائه شده</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت مدیریت محصولات در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const TransactionsManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">مدیریت تراکنش‌ها</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مدیریت تراکنش‌های مالی</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت مدیریت تراکنش‌ها در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const ReportsManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">گزارشات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">گزارشات و آمار سیستم</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت گزارشات در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const RolesManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">نقش‌ها و دسترسی‌ها</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مدیریت نقش‌ها و دسترسی‌های کاربران</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت مدیریت نقش‌ها در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const RevenueManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">مدیریت درآمد</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مدیریت درآمد و مالیات</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت مدیریت درآمد در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const NotificationsManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">مدیریت اعلان‌ها</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مدیریت اعلان‌ها و پیام‌ها</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت مدیریت اعلان‌ها در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const LogsManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">مدیریت لاگ‌ها</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مشاهده و مدیریت لاگ‌های سیستم</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت مدیریت لاگ‌ها در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const SupportManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">پشتیبانی</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مدیریت درخواست‌های پشتیبانی</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت پشتیبانی در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const ViewSiteContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">مشاهده سایت</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">مشاهده سایت از دید کاربر</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">در حال بارگذاری سایت...</p>
      </div>
    </div>
  );
};

const SettingsManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">تنظیمات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">تنظیمات کلی سیستم</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">کامپوننت تنظیمات در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const HelpManagementContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">راهنما و پشتیبانی</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">راهنمای استفاده و پشتیبانی</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">راهنما و پشتیبانی در حال بارگذاری است...</p>
      </div>
    </div>
  );
};

const LogoutContent = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">خروج از سیستم</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">آیا مطمئن هستید که می‌خواهید خارج شوید؟</p>
        </div>
      </div>
      <div className="text-center py-8">
        <p className="text-gray-600">در حال خروج از سیستم...</p>
      </div>
    </div>
  );
};

export default Example;
