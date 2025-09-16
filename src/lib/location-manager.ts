import { Country, Province, City } from './location-system';

// Location management interface
export interface LocationManager {
  // Country management
  addCountry: (country: Omit<Country, 'id'>) => string;
  updateCountry: (id: string, updates: Partial<Omit<Country, 'id'>>) => boolean;
  removeCountry: (id: string) => boolean;
  getCountry: (id: string) => Country | undefined;
  
  // Province management
  addProvince: (countryId: string, province: Omit<Province, 'id'>) => string;
  updateProvince: (countryId: string, provinceId: string, updates: Partial<Omit<Province, 'id'>>) => boolean;
  removeProvince: (countryId: string, provinceId: string) => boolean;
  getProvince: (countryId: string, provinceId: string) => Province | undefined;
  
  // City management
  addCity: (countryId: string, provinceId: string, city: Omit<City, 'id'>) => string;
  updateCity: (countryId: string, provinceId: string, cityId: string, updates: Partial<Omit<City, 'id'>>) => boolean;
  removeCity: (countryId: string, provinceId: string, cityId: string) => boolean;
  getCity: (countryId: string, provinceId: string, cityId: string) => City | undefined;
  
  // Search and filter
  searchLocations: (query: string) => { countries: Country[], provinces: Province[], cities: City[] };
  getLocationsByType: (type: 'country' | 'province' | 'city') => any[];
  
  // Import/Export
  exportLocations: () => string;
  importLocations: (jsonData: string) => boolean;
  
  // Validation
  validateLocation: (location: any) => { isValid: boolean, errors: string[] };
}

// ID generator
const generateId = (prefix: string, name: string): string => {
  const cleanName = name
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${prefix}-${cleanName}`;
};

// Location manager implementation
export class LocationManagerImpl implements LocationManager {
  private countries: Country[] = [];

  constructor(initialCountries: Country[] = []) {
    this.countries = [...initialCountries];
  }

  // Country management
  addCountry(country: Omit<Country, 'id'>): string {
    const id = generateId('country', country.name);
    const newCountry: Country = {
      id,
      ...country,
    };
    this.countries.push(newCountry);
    return id;
  }

  updateCountry(id: string, updates: Partial<Omit<Country, 'id'>>): boolean {
    const index = this.countries.findIndex(c => c.id === id);
    if (index === -1) return false;
    
    this.countries[index] = {
      ...this.countries[index],
      ...updates,
    };
    return true;
  }

  removeCountry(id: string): boolean {
    const index = this.countries.findIndex(c => c.id === id);
    if (index === -1) return false;
    
    this.countries.splice(index, 1);
    return true;
  }

  getCountry(id: string): Country | undefined {
    return this.countries.find(c => c.id === id);
  }

  // Province management
  addProvince(countryId: string, province: Omit<Province, 'id'>): string {
    const country = this.getCountry(countryId);
    if (!country) throw new Error(`Country with id ${countryId} not found`);
    
    const id = generateId('province', province.name);
    const newProvince: Province = {
      id,
      ...province,
    };
    
    country.provinces.push(newProvince);
    return id;
  }

  updateProvince(countryId: string, provinceId: string, updates: Partial<Omit<Province, 'id'>>): boolean {
    const country = this.getCountry(countryId);
    if (!country) return false;
    
    const provinceIndex = country.provinces.findIndex(p => p.id === provinceId);
    if (provinceIndex === -1) return false;
    
    country.provinces[provinceIndex] = {
      ...country.provinces[provinceIndex],
      ...updates,
    };
    return true;
  }

  removeProvince(countryId: string, provinceId: string): boolean {
    const country = this.getCountry(countryId);
    if (!country) return false;
    
    const provinceIndex = country.provinces.findIndex(p => p.id === provinceId);
    if (provinceIndex === -1) return false;
    
    country.provinces.splice(provinceIndex, 1);
    return true;
  }

  getProvince(countryId: string, provinceId: string): Province | undefined {
    const country = this.getCountry(countryId);
    if (!country) return undefined;
    
    return country.provinces.find(p => p.id === provinceId);
  }

  // City management
  addCity(countryId: string, provinceId: string, city: Omit<City, 'id'>): string {
    const province = this.getProvince(countryId, provinceId);
    if (!province) throw new Error(`Province with id ${provinceId} not found in country ${countryId}`);
    
    const id = generateId('city', city.name);
    const newCity: City = {
      id,
      ...city,
    };
    
    province.cities.push(newCity);
    return id;
  }

  updateCity(countryId: string, provinceId: string, cityId: string, updates: Partial<Omit<City, 'id'>>): boolean {
    const province = this.getProvince(countryId, provinceId);
    if (!province) return false;
    
    const cityIndex = province.cities.findIndex(c => c.id === cityId);
    if (cityIndex === -1) return false;
    
    province.cities[cityIndex] = {
      ...province.cities[cityIndex],
      ...updates,
    };
    return true;
  }

  removeCity(countryId: string, provinceId: string, cityId: string): boolean {
    const province = this.getProvince(countryId, provinceId);
    if (!province) return false;
    
    const cityIndex = province.cities.findIndex(c => c.id === cityId);
    if (cityIndex === -1) return false;
    
    province.cities.splice(cityIndex, 1);
    return true;
  }

  getCity(countryId: string, provinceId: string, cityId: string): City | undefined {
    const province = this.getProvince(countryId, provinceId);
    if (!province) return undefined;
    
    return province.cities.find(c => c.id === cityId);
  }

  // Search and filter
  searchLocations(query: string): { countries: Country[], provinces: Province[], cities: City[] } {
    const lowercaseQuery = query.toLowerCase();
    
    const matchingCountries = this.countries.filter(country =>
      country.name.toLowerCase().includes(lowercaseQuery) ||
      country.nameEn.toLowerCase().includes(lowercaseQuery)
    );
    
    const matchingProvinces: Province[] = [];
    const matchingCities: City[] = [];
    
    this.countries.forEach(country => {
      country.provinces.forEach(province => {
        if (province.name.toLowerCase().includes(lowercaseQuery) ||
            province.nameEn.toLowerCase().includes(lowercaseQuery)) {
          matchingProvinces.push(province);
        }
        
        province.cities.forEach(city => {
          if (city.name.toLowerCase().includes(lowercaseQuery) ||
              city.nameEn.toLowerCase().includes(lowercaseQuery)) {
            matchingCities.push(city);
          }
        });
      });
    });
    
    return {
      countries: matchingCountries,
      provinces: matchingProvinces,
      cities: matchingCities,
    };
  }

  getLocationsByType(type: 'country' | 'province' | 'city'): any[] {
    switch (type) {
      case 'country':
        return this.countries;
      case 'province':
        return this.countries.flatMap(country => country.provinces);
      case 'city':
        return this.countries.flatMap(country => 
          country.provinces.flatMap(province => province.cities)
        );
      default:
        return [];
    }
  }

  // Import/Export
  exportLocations(): string {
    return JSON.stringify(this.countries, null, 2);
  }

  importLocations(jsonData: string): boolean {
    try {
      const importedCountries = JSON.parse(jsonData);
      if (!Array.isArray(importedCountries)) return false;
      
      // Validate the structure
      const validation = this.validateLocation(importedCountries);
      if (!validation.isValid) return false;
      
      this.countries = importedCountries;
      return true;
    } catch (error) {
      console.error('Failed to import locations:', error);
      return false;
    }
  }

  // Validation
  validateLocation(location: any): { isValid: boolean, errors: string[] } {
    const errors: string[] = [];
    
    if (!Array.isArray(location)) {
      errors.push('Data must be an array of countries');
      return { isValid: false, errors };
    }
    
    location.forEach((country, countryIndex) => {
      if (!country.id || !country.name || !country.nameEn) {
        errors.push(`Country ${countryIndex}: missing required fields (id, name, nameEn)`);
      }
      
      if (!Array.isArray(country.provinces)) {
        errors.push(`Country ${countryIndex}: provinces must be an array`);
        return;
      }
      
      country.provinces.forEach((province: any, provinceIndex: number) => {
        if (!province.id || !province.name || !province.nameEn) {
          errors.push(`Country ${countryIndex}, Province ${provinceIndex}: missing required fields (id, name, nameEn)`);
        }
        
        if (!Array.isArray(province.cities)) {
          errors.push(`Country ${countryIndex}, Province ${provinceIndex}: cities must be an array`);
          return;
        }
        
        province.cities.forEach((city: any, cityIndex: number) => {
          if (!city.id || !city.name || !city.nameEn) {
            errors.push(`Country ${countryIndex}, Province ${provinceIndex}, City ${cityIndex}: missing required fields (id, name, nameEn)`);
          }
        });
      });
    });
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Get all countries
  getAllCountries(): Country[] {
    return [...this.countries];
  }

  // Get countries count
  getCountriesCount(): number {
    return this.countries.length;
  }

  // Get total provinces count
  getProvincesCount(): number {
    return this.countries.reduce((total, country) => total + country.provinces.length, 0);
  }

  // Get total cities count
  getCitiesCount(): number {
    return this.countries.reduce((total, country) => 
      total + country.provinces.reduce((provinceTotal, province) => 
        provinceTotal + province.cities.length, 0), 0);
  }
}

// Create singleton instance
let locationManagerInstance: LocationManagerImpl | null = null;

export const getLocationManager = (): LocationManagerImpl => {
  if (!locationManagerInstance) {
    // Import the initial countries data
    import('./location-system').then(({ countries }) => {
      locationManagerInstance = new LocationManagerImpl(countries);
    });
    // Fallback to empty instance
    locationManagerInstance = new LocationManagerImpl();
  }
  return locationManagerInstance;
};

// Utility functions for easy access
export const addCountry = (country: Omit<Country, 'id'>) => getLocationManager().addCountry(country);
export const addProvince = (countryId: string, province: Omit<Province, 'id'>) => getLocationManager().addProvince(countryId, province);
export const addCity = (countryId: string, provinceId: string, city: Omit<City, 'id'>) => getLocationManager().addCity(countryId, provinceId, city);
export const searchLocations = (query: string) => getLocationManager().searchLocations(query);
export const exportLocations = () => getLocationManager().exportLocations();
export const importLocations = (jsonData: string) => getLocationManager().importLocations(jsonData);
