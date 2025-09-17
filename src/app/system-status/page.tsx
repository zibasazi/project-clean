import { SystemStatus } from '@/components/system-status';

export default function SystemStatusPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          وضعیت سیستم نیازفایندر
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          بررسی کامل عملکرد، دسترسی‌پذیری و ریسپانسیو بودن سیستم
        </p>
      </div>
      <SystemStatus />
    </div>
  );
}
