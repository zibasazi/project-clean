
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminSettingsPage() {
  return (
    <div dir="rtl">
      <h1 className="text-3xl font-bold tracking-tight mb-6">تنظیمات</h1>
      <Card>
        <CardHeader>
          <CardTitle>تنظیمات سامانه</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">این بخش در حال توسعه است و به زودی در دسترس خواهد بود.</p>
        </CardContent>
      </Card>
    </div>
  );
}
