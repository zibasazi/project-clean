'use client';

import React from 'react';
import { GridContainer, GridRow, GridCol, Section } from '@/components/layout/grid-system';
import { DesignSystemButton } from '@/components/ui/design-system-button';
import { DesignSystemCard, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/design-system-card';
import { DesignSystemInput, DesignSystemTextarea, FormGroup, FormRow } from '@/components/ui/design-system-form';
import { List, ListItem, ListItemContent, ListItemTitle, ListItemSubtitle } from '@/components/ui/design-system-list';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/design-system-table';
import { Image, ImageGallery } from '@/components/ui/design-system-image';
import { LoadingSpinner, LoadingCard, LoadingTable } from '@/components/ui/design-system-loading';
import { ErrorCard, ErrorToast } from '@/components/ui/design-system-error';
import { Modal, ModalHeader, ModalContent, ModalFooter, ConfirmModal } from '@/components/ui/design-system-modal';
import { Header, HeaderBrand, HeaderSearch, HeaderActions } from '@/components/layout/design-system-header';
import { Footer, DefaultFooter } from '@/components/layout/design-system-footer';
import { DashboardLayout, DashboardCard } from '@/components/layout/design-system-dashboard';
import { DESIGN_TOKENS } from '@/lib/design-tokens';
import { typography } from '@/lib/typography-system';
import { 
  Home, 
  User, 
  Settings, 
  Bell, 
  Search, 
  Plus, 
  Edit, 
  Trash, 
  Heart, 
  Star,
  ChevronRight,
  BarChart3,
  Users,
  Package,
  FileText
} from 'lucide-react';

export default function DesignSystemDemo() {
  const [showModal, setShowModal] = React.useState(false);
  const [showConfirmModal, setShowConfirmModal] = React.useState(false);
  const [showErrorToast, setShowErrorToast] = React.useState(false);

  const mockData = {
    users: [
      { id: 1, name: 'علی احمدی', email: 'ali@example.com', role: 'مدیر', status: 'فعال' },
      { id: 2, name: 'فاطمه محمدی', email: 'fateme@example.com', role: 'کاربر', status: 'فعال' },
      { id: 3, name: 'حسن رضایی', email: 'hasan@example.com', role: 'کاربر', status: 'غیرفعال' },
    ],
    products: [
      { id: 1, name: 'لپ‌تاپ اپل', price: '۱۵,۰۰۰,۰۰۰', category: 'الکترونیک' },
      { id: 2, name: 'گوشی سامسونگ', price: '۸,۰۰۰,۰۰۰', category: 'الکترونیک' },
      { id: 3, name: 'کتاب برنامه‌نویسی', price: '۱۵۰,۰۰۰', category: 'کتاب' },
    ],
    images: [
      { src: 'https://picsum.photos/400/300?random=1', alt: 'تصویر ۱', caption: 'تصویر نمونه ۱' },
      { src: 'https://picsum.photos/400/300?random=2', alt: 'تصویر ۲', caption: 'تصویر نمونه ۲' },
      { src: 'https://picsum.photos/400/300?random=3', alt: 'تصویر ۳', caption: 'تصویر نمونه ۳' },
      { src: 'https://picsum.photos/400/300?random=4', alt: 'تصویر ۴', caption: 'تصویر نمونه ۴' },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header variant="elevated" height="lg">
        <HeaderBrand
          title="سیستم طراحی"
          subtitle="نمایش کامپوننت‌های طراحی"
          logo={<div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>}
        />
        
        <HeaderSearch
          placeholder="جستجو در کامپوننت‌ها..."
          onSearch={(query) => console.log('Search:', query)}
        />
        
        <HeaderActions
          items={[
            { icon: <Bell className="w-5 h-5" />, label: 'اعلان‌ها', badge: '3' },
            { icon: <Settings className="w-5 h-5" />, label: 'تنظیمات' },
            { icon: <User className="w-5 h-5" />, label: 'پروفایل' },
          ]}
        />
      </Header>

      {/* Main Content */}
      <main className="py-8">
        <GridContainer>
          {/* Hero Section */}
          <Section padding="3xl" background="white">
            <GridRow>
              <GridCol span={12}>
                <div className="text-center">
                  <h1
                    className="text-4xl font-bold text-gray-900 mb-4"
                    style={typography.TYPOGRAPHY_SCALE['display-lg']}
                  >
                    سیستم طراحی بر اساس نسبت طلایی
                  </h1>
                  <p
                    className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
                    style={typography.TYPOGRAPHY_SCALE['body-xl']}
                  >
                    مجموعه کاملی از کامپوننت‌ها، توکن‌های طراحی و ابزارهای توسعه که بر اساس نسبت طلایی (φ = 1.618) ساخته شده‌اند
                  </p>
                  <div className="flex flex-wrap gap-4 justify-center">
                    <DesignSystemButton variant="primary" size="lg">
                      شروع کنید
                    </DesignSystemButton>
                    <DesignSystemButton variant="outline" size="lg">
                      مستندات
                    </DesignSystemButton>
                  </div>
                </div>
              </GridCol>
            </GridRow>
          </Section>

          {/* Design Tokens Section */}
          <Section padding="xl" background="gray">
            <GridRow>
              <GridCol span={12}>
                <h2
                  className="text-2xl font-bold text-gray-900 mb-6"
                  style={typography.TYPOGRAPHY_SCALE['heading-xl']}
                >
                  توکن‌های طراحی
                </h2>
              </GridCol>
            </GridRow>
            
            <GridRow>
              <GridCol span={6} md={4}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>فاصله‌گذاری</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(DESIGN_TOKENS.SPACING).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{key}</span>
                          <div
                            className="bg-blue-100 rounded"
                            style={{ width: `${value}px`, height: '8px' }}
                          />
                          <span className="text-sm text-gray-500">{value}px</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
              
              <GridCol span={6} md={4}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>تایپوگرافی</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(DESIGN_TOKENS.TYPOGRAPHY).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-sm text-gray-600">{key}</span>
                          <p
                            className="text-gray-900"
                            style={{ fontSize: value }}
                          >
                            نمونه متن
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
              
              <GridCol span={12} md={4}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>رنگ‌ها</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(DESIGN_TOKENS.COLORS.primary).map(([key, value]) => (
                        <div key={key} className="text-center">
                          <div
                            className="w-full h-8 rounded mb-1"
                            style={{ backgroundColor: value }}
                          />
                          <span className="text-xs text-gray-600">{key}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>
          </Section>

          {/* Components Section */}
          <Section padding="xl" background="white">
            <GridRow>
              <GridCol span={12}>
                <h2
                  className="text-2xl font-bold text-gray-900 mb-6"
                  style={typography.TYPOGRAPHY_SCALE['heading-xl']}
                >
                  کامپوننت‌ها
                </h2>
              </GridCol>
            </GridRow>
            
            {/* Buttons */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>دکمه‌ها</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-3">
                        <DesignSystemButton variant="primary">اصلی</DesignSystemButton>
                        <DesignSystemButton variant="secondary">ثانویه</DesignSystemButton>
                        <DesignSystemButton variant="outline">حاشیه‌دار</DesignSystemButton>
                        <DesignSystemButton variant="ghost">شبح</DesignSystemButton>
                        <DesignSystemButton variant="destructive">مخرب</DesignSystemButton>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <DesignSystemButton size="sm">کوچک</DesignSystemButton>
                        <DesignSystemButton size="md">متوسط</DesignSystemButton>
                        <DesignSystemButton size="lg">بزرگ</DesignSystemButton>
                        <DesignSystemButton size="xl">خیلی بزرگ</DesignSystemButton>
                      </div>
                    </div>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Forms */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>فرم‌ها</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormGroup>
                      <FormRow columns={2}>
                        <DesignSystemInput
                          label="نام"
                          placeholder="نام خود را وارد کنید"
                          required
                        />
                        <DesignSystemInput
                          label="ایمیل"
                          type="email"
                          placeholder="ایمیل خود را وارد کنید"
                          required
                        />
                      </FormRow>
                      <DesignSystemTextarea
                        label="پیام"
                        placeholder="پیام خود را بنویسید"
                        rows={4}
                      />
                    </FormGroup>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Cards */}
            <GridRow>
              <GridCol span={6} md={4}>
                <DesignSystemCard interactive>
                  <CardHeader>
                    <CardTitle>کارت تعاملی</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      این یک کارت تعاملی است که با hover کردن تغییر می‌کند.
                    </p>
                  </CardContent>
                  <CardFooter>
                    <DesignSystemButton size="sm">مشاهده</DesignSystemButton>
                  </CardFooter>
                </DesignSystemCard>
              </GridCol>
              
              <GridCol span={6} md={4}>
                <DesignSystemCard variant="elevated">
                  <CardHeader>
                    <CardTitle>کارت برجسته</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      این کارت با سایه بیشتر برجسته شده است.
                    </p>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
              
              <GridCol span={12} md={4}>
                <DesignSystemCard variant="outlined">
                  <CardHeader>
                    <CardTitle>کارت حاشیه‌دار</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      این کارت با حاشیه مشخص شده است.
                    </p>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Lists */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>لیست‌ها</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <List>
                      {mockData.users.map((user) => (
                        <ListItem key={user.id} interactive>
                          <ListItemContent>
                            <ListItemTitle>{user.name}</ListItemTitle>
                            <ListItemSubtitle>{user.email}</ListItemSubtitle>
                          </ListItemContent>
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Tables */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>جداول</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>نام</TableHead>
                          <TableHead>ایمیل</TableHead>
                          <TableHead>نقش</TableHead>
                          <TableHead>وضعیت</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockData.users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.role}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                user.status === 'فعال' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {user.status}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Images */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>تصاویر</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ImageGallery
                      images={mockData.images}
                      columns={4}
                    />
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Loading States */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>حالت‌های بارگذاری</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <LoadingSpinner size="sm" />
                        <LoadingSpinner size="md" />
                        <LoadingSpinner size="lg" />
                        <LoadingSpinner size="xl" />
                      </div>
                      <LoadingCard />
                      <LoadingTable rows={3} columns={4} />
                    </div>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Error States */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>حالت‌های خطا</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <ErrorCard
                        title="خطا در بارگذاری"
                        message="متأسفانه خطایی در بارگذاری داده‌ها رخ داده است."
                        actions={[
                          { label: 'تلاش مجدد', onClick: () => console.log('Retry') },
                          { label: 'بازگشت', onClick: () => console.log('Back') },
                        ]}
                      />
                      {showErrorToast && (
                        <ErrorToast
                          title="خطا"
                          message="این یک پیام خطا است"
                          onClose={() => setShowErrorToast(false)}
                        />
                      )}
                      <DesignSystemButton
                        variant="destructive"
                        onClick={() => setShowErrorToast(true)}
                      >
                        نمایش پیام خطا
                      </DesignSystemButton>
                    </div>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>

            {/* Modals */}
            <GridRow>
              <GridCol span={12}>
                <DesignSystemCard>
                  <CardHeader>
                    <CardTitle>پنجره‌های گفتگو</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-3">
                      <DesignSystemButton
                        onClick={() => setShowModal(true)}
                      >
                        باز کردن مودال
                      </DesignSystemButton>
                      <DesignSystemButton
                        variant="outline"
                        onClick={() => setShowConfirmModal(true)}
                      >
                        باز کردن مودال تأیید
                      </DesignSystemButton>
                    </div>
                  </CardContent>
                </DesignSystemCard>
              </GridCol>
            </GridRow>
          </Section>
        </GridContainer>
      </main>

      {/* Footer */}
      <DefaultFooter />

      {/* Modals */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        size="md"
      >
        <ModalHeader onClose={() => setShowModal(false)}>
          نمونه مودال
        </ModalHeader>
        <ModalContent>
          <p className="text-gray-600">
            این یک نمونه مودال است که با سیستم طراحی ساخته شده است.
          </p>
        </ModalContent>
        <ModalFooter>
          <DesignSystemButton
            variant="outline"
            onClick={() => setShowModal(false)}
          >
            بستن
          </DesignSystemButton>
          <DesignSystemButton onClick={() => setShowModal(false)}>
            تأیید
          </DesignSystemButton>
        </ModalFooter>
      </Modal>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={() => setShowConfirmModal(false)}
        title="تأیید عملیات"
        message="آیا مطمئن هستید که می‌خواهید این عملیات را انجام دهید؟"
        confirmText="بله، انجام بده"
        cancelText="لغو"
        variant="warning"
      />
    </div>
  );
}
