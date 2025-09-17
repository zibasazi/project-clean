import { NextRequest, NextResponse } from 'next/server';

// Mock data for locations
let provinces = [
  {
    id: '1',
    name: 'تهران',
    code: 'TEH',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'اصفهان',
    code: 'ISF',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'شیراز',
    code: 'SHZ',
    isActive: true,
    sortOrder: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
];

let cities = [
  {
    id: '1',
    name: 'تهران',
    provinceId: '1',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'کرج',
    provinceId: '1',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'ورامین',
    provinceId: '1',
    isActive: true,
    sortOrder: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'اصفهان',
    provinceId: '2',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    name: 'کاشان',
    provinceId: '2',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
];

let districts = [
  {
    id: '1',
    name: 'ونک',
    cityId: '1',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'تجریش',
    cityId: '1',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'مرکز',
    cityId: '1',
    isActive: true,
    sortOrder: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'مرکز',
    cityId: '2',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
];

// GET - دریافت لیست مکان‌ها
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // province, city, district
    const parentId = searchParams.get('parentId');
    const isActive = searchParams.get('isActive');

    let data = [];

    switch (type) {
      case 'province':
        data = provinces.filter(p => isActive === null || p.isActive === (isActive === 'true'));
        break;
      case 'city':
        data = cities.filter(c => 
          (parentId === null || c.provinceId === parentId) &&
          (isActive === null || c.isActive === (isActive === 'true'))
        );
        break;
      case 'district':
        data = districts.filter(d => 
          (parentId === null || d.cityId === parentId) &&
          (isActive === null || d.isActive === (isActive === 'true'))
        );
        break;
      default:
        // اگر type مشخص نشده، همه را برگردان
        data = {
          provinces: provinces.filter(p => isActive === null || p.isActive === (isActive === 'true')),
          cities: cities.filter(c => isActive === null || c.isActive === (isActive === 'true')),
          districts: districts.filter(d => isActive === null || d.isActive === (isActive === 'true'))
        };
    }

    return NextResponse.json({
      success: true,
      data
    });

  } catch (error) {
    console.error('Error fetching locations:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت مکان‌ها' },
      { status: 500 }
    );
  }
}

// POST - ایجاد مکان جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, ...locationData } = body;
    
    const newLocation = {
      id: Date.now().toString(),
      ...locationData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true
    };

    switch (type) {
      case 'province':
        provinces.push(newLocation);
        break;
      case 'city':
        cities.push(newLocation);
        break;
      case 'district':
        districts.push(newLocation);
        break;
      default:
        return NextResponse.json(
          { success: false, message: 'نوع مکان نامعتبر است' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: newLocation,
      message: 'مکان با موفقیت ایجاد شد'
    });

  } catch (error) {
    console.error('Error creating location:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در ایجاد مکان' },
      { status: 500 }
    );
  }
}

// PUT - به‌روزرسانی مکان
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, id, ...updateData } = body;

    let locationIndex = -1;
    let locations = [];

    switch (type) {
      case 'province':
        locations = provinces;
        locationIndex = provinces.findIndex(p => p.id === id);
        break;
      case 'city':
        locations = cities;
        locationIndex = cities.findIndex(c => c.id === id);
        break;
      case 'district':
        locations = districts;
        locationIndex = districts.findIndex(d => d.id === id);
        break;
      default:
        return NextResponse.json(
          { success: false, message: 'نوع مکان نامعتبر است' },
          { status: 400 }
        );
    }

    if (locationIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'مکان یافت نشد' },
        { status: 404 }
      );
    }

    locations[locationIndex] = {
      ...locations[locationIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: locations[locationIndex],
      message: 'مکان با موفقیت به‌روزرسانی شد'
    });

  } catch (error) {
    console.error('Error updating location:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی مکان' },
      { status: 500 }
    );
  }
}

// DELETE - حذف مکان
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const id = searchParams.get('id');

    if (!type || !id) {
      return NextResponse.json(
        { success: false, message: 'نوع و شناسه مکان الزامی است' },
        { status: 400 }
      );
    }

    let locationIndex = -1;
    let locations = [];

    switch (type) {
      case 'province':
        // بررسی وجود شهرها
        const hasCities = cities.some(c => c.provinceId === id);
        if (hasCities) {
          return NextResponse.json(
            { success: false, message: 'ابتدا شهرهای این استان را حذف کنید' },
            { status: 400 }
          );
        }
        locations = provinces;
        locationIndex = provinces.findIndex(p => p.id === id);
        break;
      case 'city':
        // بررسی وجود محله‌ها
        const hasDistricts = districts.some(d => d.cityId === id);
        if (hasDistricts) {
          return NextResponse.json(
            { success: false, message: 'ابتدا محله‌های این شهر را حذف کنید' },
            { status: 400 }
          );
        }
        locations = cities;
        locationIndex = cities.findIndex(c => c.id === id);
        break;
      case 'district':
        locations = districts;
        locationIndex = districts.findIndex(d => d.id === id);
        break;
      default:
        return NextResponse.json(
          { success: false, message: 'نوع مکان نامعتبر است' },
          { status: 400 }
        );
    }

    if (locationIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'مکان یافت نشد' },
        { status: 404 }
      );
    }

    locations.splice(locationIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'مکان با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting location:', error);
    return NextResponse.json(
      { success: false, message: 'خطا در حذف مکان' },
      { status: 500 }
    );
  }
}
