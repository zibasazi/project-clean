import { City, Country, Province } from './location-system';

// URL parameter types similar to Divar
export interface LocationParams {
  country?: string;           // e.g., 'iran', 'turkey'
  province?: string;          // e.g., 'tehran', 'istanbul'
  cities?: string;            // comma-separated city IDs
  map_interaction?: string;   // e.g., 'search_this_area_disabled'
}

export interface SearchParams {
  q?: string;                 // search query
  category?: string;          // category slug
  price_min?: string;         // minimum price
  price_max?: string;         // maximum price
  sort?: string;              // sort order
  page?: string;              // page number
}

// Generate URL paths like Divar
export const generateLocationPath = (params: LocationParams): string => {
  const { country, province, cities, map_interaction } = params;
  
  // Base path
  let path = '/s';
  
  // Add country or province
  if (province) {
    path += `/${province}`;
  } else if (country) {
    path += `/${country}`;
  } else {
    path += '/iran'; // Default to Iran
  }
  
  // Add query parameters
  const queryParams = new URLSearchParams();
  
  if (cities) {
    queryParams.set('cities', cities);
  }
  
  if (map_interaction) {
    queryParams.set('map_interaction', map_interaction);
  }
  
  const queryString = queryParams.toString();
  return queryString ? `${path}?${queryString}` : path;
};

// Parse URL parameters
export const parseLocationParams = (searchParams: URLSearchParams): LocationParams => {
  return {
    country: searchParams.get('country') || undefined,
    province: searchParams.get('province') || undefined,
    cities: searchParams.get('cities') || undefined,
    map_interaction: searchParams.get('map_interaction') || undefined,
  };
};

// Convert cities to URL parameter format
export const citiesToUrlParam = (cities: City[]): string => {
  if (cities.length === 0) return '';
  return cities.map(city => city.id).join(',');
};

// Convert URL parameter to cities
export const urlParamToCities = (citiesParam: string, countries: Country[]): City[] => {
  if (!citiesParam) return [];
  
  const cityIds = citiesParam.split(',');
  const cities: City[] = [];
  
  for (const country of countries) {
    for (const province of country.provinces) {
      for (const city of province.cities) {
        if (cityIds.includes(city.id)) {
          cities.push(city);
        }
      }
    }
  }
  
  return cities;
};

// Generate category URL
export const generateCategoryPath = (categorySlug: string, locationParams?: LocationParams): string => {
  let path = `/category/${categorySlug}`;
  
  if (locationParams) {
    const locationPath = generateLocationPath(locationParams);
    const locationQuery = locationPath.includes('?') ? locationPath.split('?')[1] : '';
    
    if (locationQuery) {
      path += `?${locationQuery}`;
    }
  }
  
  return path;
};

// Generate search URL
export const generateSearchPath = (searchParams: SearchParams & LocationParams): string => {
  let path = '/search';
  
  const queryParams = new URLSearchParams();
  
  if (searchParams.q) queryParams.set('q', searchParams.q);
  if (searchParams.category) queryParams.set('category', searchParams.category);
  if (searchParams.price_min) queryParams.set('price_min', searchParams.price_min);
  if (searchParams.price_max) queryParams.set('price_max', searchParams.price_max);
  if (searchParams.sort) queryParams.set('sort', searchParams.sort);
  if (searchParams.page) queryParams.set('page', searchParams.page);
  if (searchParams.cities) queryParams.set('cities', searchParams.cities);
  if (searchParams.province) queryParams.set('province', searchParams.province);
  if (searchParams.country) queryParams.set('country', searchParams.country);
  if (searchParams.map_interaction) queryParams.set('map_interaction', searchParams.map_interaction);
  
  const queryString = queryParams.toString();
  return queryString ? `${path}?${queryString}` : path;
};

// Generate breadcrumb data
export const generateBreadcrumbData = (locationParams: LocationParams, countries: Country[]) => {
  const breadcrumbs = [
    { label: 'خانه', href: '/' },
    { label: 'نیازمندی‌ها', href: '/s/iran' }
  ];
  
  if (locationParams.country) {
    const country = countries.find(c => c.id === locationParams.country);
    if (country) {
      breadcrumbs.push({
        label: country.name,
        href: `/s/${locationParams.country}`
      });
    }
  }
  
  if (locationParams.province) {
    const country = countries.find(c => c.id === locationParams.country);
    const province = country?.provinces.find(p => p.id === locationParams.province);
    if (province) {
      breadcrumbs.push({
        label: province.name,
        href: `/s/${locationParams.province}`
      });
    }
  }
  
  return breadcrumbs;
};

// Check if location is "کل ایران" (All Iran)
export const isAllIran = (locationParams: LocationParams): boolean => {
  return !locationParams.country && !locationParams.province && !locationParams.cities;
};

// Check if location is specific province
export const isSpecificProvince = (locationParams: LocationParams): boolean => {
  return !!locationParams.province && !locationParams.cities;
};

// Check if location has specific cities
export const hasSpecificCities = (locationParams: LocationParams): boolean => {
  return !!locationParams.cities && locationParams.cities.length > 0;
};
