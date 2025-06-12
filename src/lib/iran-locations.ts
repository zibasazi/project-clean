
export interface City {
  name: string;
  // value could be added if needed for API or specific IDs
}

export interface Province {
  name: string;
  cities: City[];
}

// IMPORTANT: This is a VERY SMALL SAMPLE data set.
// You MUST replace this with the complete list of Iranian provinces and cities.
export const IRAN_PROVINCES_CITIES: Province[] = [
  {
    name: 'تهران',
    cities: [
      { name: 'تهران' },
      { name: 'شهریار' },
      { name: 'اسلامشهر' },
      { name: 'قدس' },
      { name: 'ملارد' },
      { name: 'ورامین' },
      { name: 'پاکدشت' },
      { name: 'ری' },
      { name: 'دماوند' },
      { name: 'فیروزکوه' },
    ],
  },
  {
    name: 'خراسان رضوی',
    cities: [
      { name: 'مشهد' },
      { name: 'نیشابور' },
      { name: 'سبزوار' },
      { name: 'تربت حیدریه' },
      { name: 'قوچان' },
      { name: 'تربت جام' },
      { name: 'کاشمر' },
      { name: 'تایباد' },
      { name: 'گناباد' },
      { name: 'چناران' },
    ],
  },
  {
    name: 'اصفهان',
    cities: [
      { name: 'اصفهان' },
      { name: 'کاشان' },
      { name: 'خمینی شهر' },
      { name: 'نجف آباد' },
      { name: 'شاهین شهر' },
      { name: 'شهرضا' },
      { name: 'فولادشهر' },
      { name: 'مبارکه' },
      { name: 'آران و بیدگل' },
      { name: 'گلپایگان' },
    ],
  },
  {
    name: 'فارس',
    cities: [
      { name: 'شیراز' },
      { name: 'کازرون' },
      { name: 'جهرم' },
      { name: 'مرودشت' },
      { name: 'فسا' },
      { name: 'داراب' },
      { name: 'لارستان' },
      { name: 'آباده' },
      { name: 'نورآباد ممسنی' },
      { name: 'اقلید' },
    ],
  },
  {
    name: 'آذربایجان شرقی',
    cities: [
      { name: 'تبریز' },
      { name: 'مراغه' },
      { name: 'مرند' },
      { name: 'میانه' },
      { name: 'اهر' },
      { name: 'بناب' },
      { name: 'سراب' },
      { name: 'آذرشهر' },
      { name: 'هادیشهر' },
      { name: 'عجب شیر' },
    ],
  },
];
