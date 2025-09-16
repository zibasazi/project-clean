// Smart search system for demand market
export interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  location: string;
  relevanceScore: number;
  matchType: 'exact' | 'partial' | 'semantic' | 'fuzzy';
  matchedKeywords: string[];
  highlights: {
    title: string;
    description: string;
  };
}

export interface SearchSuggestion {
  text: string;
  type: 'popular' | 'recent' | 'category' | 'location' | 'related';
  count?: number;
  category?: string;
  location?: string;
}

export interface SearchFilters {
  category?: string;
  subcategory?: string;
  location?: string;
  priceRange?: [number, number];
  urgency?: string[];
  timeRange?: string;
  userRating?: number;
}

// Search keywords and synonyms
const searchKeywords = {
  // Real Estate
  'real-estate': {
    keywords: ['املاک', 'مسکن', 'خانه', 'آپارتمان', 'ویلا', 'زمین', 'مغازه', 'دفتر'],
    synonyms: {
      'خانه': ['مسکن', 'منزل', 'سکونت'],
      'آپارتمان': ['آپارتمان', 'واحد', 'ساختمان'],
      'ویلا': ['باغ', 'باغچه', 'خانه باغ'],
      'مغازه': ['فروشگاه', 'دکان', 'حجره'],
      'دفتر': ['اداره', 'شرکت', 'کارگاه']
    }
  },
  
  // Automotive
  'automotive': {
    keywords: ['خودرو', 'ماشین', 'اتومبیل', 'پژو', 'سمند', 'تیبا', 'دنا'],
    synonyms: {
      'ماشین': ['خودرو', 'اتومبیل', 'وسیله نقلیه'],
      'پژو': ['پژو', 'پژو 206', 'پژو 405'],
      'سمند': ['سمند', 'سمند EF7', 'سمند سورن']
    }
  },
  
  // Services
  'services': {
    keywords: ['خدمات', 'تعمیر', 'نظافت', 'حمل', 'آموزش', 'طراحی', 'مشاوره'],
    synonyms: {
      'تعمیر': ['سرویس', 'تعمیرات', 'رفع عیب'],
      'نظافت': ['شستشو', 'تمیزکاری', 'پاکسازی'],
      'حمل': ['انتقال', 'باربری', 'اتوبار']
    }
  },
  
  // Jobs
  'jobs': {
    keywords: ['شغل', 'کار', 'استخدام', 'فول‌تایم', 'پارت‌تایم', 'دورکاری'],
    synonyms: {
      'شغل': ['کار', 'اشتغال', 'استخدام'],
      'فول‌تایم': ['تمام وقت', 'تمام‌وقت'],
      'پارت‌تایم': ['نیمه وقت', 'پاره وقت']
    }
  },
  
  // Education
  'education': {
    keywords: ['آموزش', 'درس', 'کلاس', 'معلم', 'استاد', 'زبان', 'کامپیوتر'],
    synonyms: {
      'آموزش': ['تدریس', 'تعلیم', 'درس'],
      'زبان': ['زبان خارجی', 'انگلیسی', 'آلمانی'],
      'کامپیوتر': ['برنامه‌نویسی', 'کدنویسی', 'IT']
    }
  },
  
  // Mobile
  'mobile': {
    keywords: ['موبایل', 'گوشی', 'آیفون', 'سامسونگ', 'هواوی', 'شیائومی'],
    synonyms: {
      'موبایل': ['گوشی', 'تلفن همراه', 'موبایل'],
      'آیفون': ['iPhone', 'آی‌فون'],
      'سامسونگ': ['Samsung', 'گالکسی']
    }
  },
  
  // Sports
  'sports': {
    keywords: ['ورزش', 'باشگاه', 'فیتنس', 'بدنسازی', 'فوتبال', 'بسکتبال'],
    synonyms: {
      'ورزش': ['فیتنس', 'بدنسازی', 'تمرین'],
      'باشگاه': ['سالن ورزش', 'جیم', 'فیتنس']
    }
  },
  
  // Home Appliances
  'home-appliances': {
    keywords: ['لوازم خانگی', 'یخچال', 'ماشین لباسشویی', 'تلویزیون', 'مبلمان'],
    synonyms: {
      'یخچال': ['فریزر', 'ساید بای ساید'],
      'ماشین لباسشویی': ['لباسشویی', 'ماشین رختشویی'],
      'تلویزیون': ['تی‌وی', 'تلویزیون', 'ال‌سی‌دی']
    }
  }
};

// Location keywords
const locationKeywords = {
  'تهران': ['تهران', 'پایتخت', 'مرکز'],
  'اصفهان': ['اصفهان', 'نصف جهان'],
  'شیراز': ['شیراز', 'شهر راز'],
  'مشهد': ['مشهد', 'مشهد مقدس'],
  'تبریز': ['تبریز', 'شهر اولین‌ها']
};

// Common search patterns
const searchPatterns = [
  // Price patterns
  { pattern: /(\d+)\s*میلیون/, type: 'price', multiplier: 1000000 },
  { pattern: /(\d+)\s*هزار/, type: 'price', multiplier: 1000 },
  { pattern: /(\d+)\s*تومان/, type: 'price', multiplier: 1 },
  
  // Size patterns
  { pattern: /(\d+)\s*متر/, type: 'size', unit: 'meter' },
  { pattern: /(\d+)\s*متر مربع/, type: 'area', unit: 'square_meter' },
  
  // Time patterns
  { pattern: /امروز/, type: 'time', value: 'today' },
  { pattern: /این هفته/, type: 'time', value: 'week' },
  { pattern: /این ماه/, type: 'time', value: 'month' },
  
  // Urgency patterns
  { pattern: /فوری/, type: 'urgency', value: 'high' },
  { pattern: /عاجل/, type: 'urgency', value: 'high' },
  { pattern: /سریع/, type: 'urgency', value: 'high' }
];

// Function to extract keywords from text
export function extractKeywords(text: string): string[] {
  const words = text.toLowerCase()
    .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);
  
  return [...new Set(words)];
}

// Function to find synonyms
export function findSynonyms(word: string, category?: string): string[] {
  const synonyms: string[] = [];
  
  if (category && searchKeywords[category as keyof typeof searchKeywords]) {
    const categoryData = searchKeywords[category as keyof typeof searchKeywords];
    if (categoryData.synonyms[word]) {
      synonyms.push(...categoryData.synonyms[word]);
    }
  }
  
  // Search in all categories
  for (const categoryData of Object.values(searchKeywords)) {
    if (categoryData.synonyms[word]) {
      synonyms.push(...categoryData.synonyms[word]);
    }
  }
  
  return [...new Set(synonyms)];
}

// Function to calculate text similarity
export function calculateSimilarity(text1: string, text2: string): number {
  const words1 = extractKeywords(text1);
  const words2 = extractKeywords(text2);
  
  const intersection = words1.filter(word => words2.includes(word));
  const union = [...new Set([...words1, ...words2])];
  
  return intersection.length / union.length;
}

// Function to perform semantic search
export function performSemanticSearch(
  query: string, 
  data: any[], 
  filters?: SearchFilters
): SearchResult[] {
  const queryKeywords = extractKeywords(query);
  const results: SearchResult[] = [];
  
  for (const item of data) {
    const titleKeywords = extractKeywords(item.title);
    const descriptionKeywords = extractKeywords(item.description);
    const allItemKeywords = [...titleKeywords, ...descriptionKeywords];
    
    // Calculate relevance score
    let relevanceScore = 0;
    let matchedKeywords: string[] = [];
    let matchType: 'exact' | 'partial' | 'semantic' | 'fuzzy' = 'fuzzy';
    
    // Exact matches
    for (const keyword of queryKeywords) {
      if (titleKeywords.includes(keyword)) {
        relevanceScore += 2;
        matchedKeywords.push(keyword);
        matchType = 'exact';
      } else if (descriptionKeywords.includes(keyword)) {
        relevanceScore += 1;
        matchedKeywords.push(keyword);
        matchType = 'exact';
      }
    }
    
    // Partial matches
    for (const keyword of queryKeywords) {
      for (const itemKeyword of allItemKeywords) {
        if (itemKeyword.includes(keyword) || keyword.includes(itemKeyword)) {
          relevanceScore += 0.5;
          if (!matchedKeywords.includes(keyword)) {
            matchedKeywords.push(keyword);
          }
          if (matchType === 'fuzzy') matchType = 'partial';
        }
      }
    }
    
    // Semantic matches (synonyms)
    for (const keyword of queryKeywords) {
      const synonyms = findSynonyms(keyword);
      for (const synonym of synonyms) {
        if (allItemKeywords.includes(synonym)) {
          relevanceScore += 0.3;
          if (!matchedKeywords.includes(keyword)) {
            matchedKeywords.push(keyword);
          }
          if (matchType === 'fuzzy') matchType = 'semantic';
        }
      }
    }
    
    // Apply filters
    if (filters) {
      if (filters.category && item.category !== filters.category) continue;
      if (filters.subcategory && item.subcategory !== filters.subcategory) continue;
      if (filters.location && !item.location.includes(filters.location)) continue;
      if (filters.priceRange && item.price) {
        if (item.price < filters.priceRange[0] || item.price > filters.priceRange[1]) continue;
      }
    }
    
    // Only include results with some relevance
    if (relevanceScore > 0) {
      results.push({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        subcategory: item.subcategory,
        location: item.location,
        relevanceScore,
        matchType,
        matchedKeywords,
        highlights: {
          title: highlightText(item.title, queryKeywords),
          description: highlightText(item.description, queryKeywords)
        }
      });
    }
  }
  
  // Sort by relevance score
  return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

// Function to highlight matching text
function highlightText(text: string, keywords: string[]): string {
  let highlightedText = text;
  
  for (const keyword of keywords) {
    const regex = new RegExp(`(${keyword})`, 'gi');
    highlightedText = highlightedText.replace(regex, '<mark>$1</mark>');
  }
  
  return highlightedText;
}

// Function to generate search suggestions
export function generateSearchSuggestions(
  query: string, 
  recentSearches: string[] = [], 
  popularSearches: string[] = []
): SearchSuggestion[] {
  const suggestions: SearchSuggestion[] = [];
  const queryLower = query.toLowerCase();
  
  // Recent searches
  const recentMatches = recentSearches
    .filter(search => search.toLowerCase().includes(queryLower))
    .slice(0, 3)
    .map(search => ({
      text: search,
      type: 'recent' as const
    }));
  
  suggestions.push(...recentMatches);
  
  // Popular searches
  const popularMatches = popularSearches
    .filter(search => search.toLowerCase().includes(queryLower))
    .slice(0, 3)
    .map(search => ({
      text: search,
      type: 'popular' as const
    }));
  
  suggestions.push(...popularMatches);
  
  // Category suggestions
  for (const [category, data] of Object.entries(searchKeywords)) {
    for (const keyword of data.keywords) {
      if (keyword.includes(queryLower)) {
        suggestions.push({
          text: keyword,
          type: 'category',
          category
        });
        break;
      }
    }
  }
  
  // Location suggestions
  for (const [location, keywords] of Object.entries(locationKeywords)) {
    for (const keyword of keywords) {
      if (keyword.includes(queryLower)) {
        suggestions.push({
          text: keyword,
          type: 'location',
          location
        });
        break;
      }
    }
  }
  
  // Related suggestions based on patterns
  for (const pattern of searchPatterns) {
    if (pattern.pattern.test(query)) {
      const match = query.match(pattern.pattern);
      if (match) {
        if (pattern.type === 'price') {
          suggestions.push({
            text: `${match[1]} میلیون تومان`,
            type: 'related'
          });
        } else if (pattern.type === 'size') {
          suggestions.push({
            text: `${match[1]} متر مربع`,
            type: 'related'
          });
        }
      }
    }
  }
  
  // Remove duplicates and limit results
  const uniqueSuggestions = suggestions.filter((suggestion, index, self) => 
    index === self.findIndex(s => s.text === suggestion.text)
  );
  
  return uniqueSuggestions.slice(0, 10);
}

// Function to parse search query for filters
export function parseSearchQuery(query: string): {
  searchText: string;
  filters: SearchFilters;
} {
  const filters: SearchFilters = {};
  let searchText = query;
  
  // Extract price range
  const priceMatches = query.match(/(\d+)\s*تا\s*(\d+)\s*میلیون/);
  if (priceMatches) {
    filters.priceRange = [
      parseInt(priceMatches[1]) * 1000000,
      parseInt(priceMatches[2]) * 1000000
    ];
    searchText = searchText.replace(priceMatches[0], '').trim();
  }
  
  // Extract urgency
  if (query.includes('فوری') || query.includes('عاجل')) {
    filters.urgency = ['high'];
    searchText = searchText.replace(/فوری|عاجل/g, '').trim();
  }
  
  // Extract time range
  if (query.includes('امروز')) {
    filters.timeRange = 'today';
    searchText = searchText.replace(/امروز/g, '').trim();
  } else if (query.includes('این هفته')) {
    filters.timeRange = 'week';
    searchText = searchText.replace(/این هفته/g, '').trim();
  } else if (query.includes('این ماه')) {
    filters.timeRange = 'month';
    searchText = searchText.replace(/این ماه/g, '').trim();
  }
  
  // Extract location
  for (const [location, keywords] of Object.entries(locationKeywords)) {
    for (const keyword of keywords) {
      if (query.includes(keyword)) {
        filters.location = location;
        searchText = searchText.replace(new RegExp(keyword, 'g'), '').trim();
        break;
      }
    }
  }
  
  // Extract category
  for (const [category, data] of Object.entries(searchKeywords)) {
    for (const keyword of data.keywords) {
      if (query.includes(keyword)) {
        filters.category = category;
        break;
      }
    }
  }
  
  return {
    searchText: searchText.trim(),
    filters
  };
}
