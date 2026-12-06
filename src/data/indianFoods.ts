import type { Food, FoodCategory } from '@/lib/types';

/**
 * Macros are per listed serving (home-style portions), based on IFCT 2017 / USDA
 * reference values. One "katori" is a ~150 g serving bowl.
 */
export const INDIAN_FOODS: Food[] = [
  // ── Staples ────────────────────────────────────────────────────────────────
  { id: 'roti', name: 'Roti / Chapati', aliases: ['chapati', 'chapatti', 'fulka'], category: 'staples', serving: '1 medium (40 g)', servingGrams: 40, calories: 112, protein: 3.5, carbs: 18.5, fat: 2.8, diet: 'veg' },
  { id: 'phulka', name: 'Phulka (no oil)', aliases: ['fulka', 'roti'], category: 'staples', serving: '1 small (30 g)', servingGrams: 30, calories: 85, protein: 2.9, carbs: 17, fat: 0.5, diet: 'veg' },
  { id: 'ghee-roti', name: 'Ghee Roti', aliases: ['chapati with ghee'], category: 'staples', serving: '1 medium + 1 tsp ghee', servingGrams: 45, calories: 157, protein: 3.5, carbs: 18.5, fat: 7.8, diet: 'veg' },
  { id: 'white-rice', name: 'White Rice (cooked)', aliases: ['chawal', 'steamed rice', 'basmati'], category: 'staples', serving: '1 katori (150 g)', servingGrams: 150, calories: 195, protein: 4, carbs: 42, fat: 0.4, diet: 'veg' },
  { id: 'brown-rice', name: 'Brown Rice (cooked)', aliases: ['chawal'], category: 'staples', serving: '1 katori (150 g)', servingGrams: 150, calories: 168, protein: 3.9, carbs: 35, fat: 1.3, diet: 'veg' },
  { id: 'jeera-rice', name: 'Jeera Rice', aliases: ['cumin rice'], category: 'staples', serving: '1 katori (150 g)', servingGrams: 150, calories: 212, protein: 4, carbs: 40, fat: 4, diet: 'veg' },
  { id: 'veg-pulao', name: 'Veg Pulao', aliases: ['pulav', 'pilaf'], category: 'staples', serving: '1 plate (200 g)', servingGrams: 200, calories: 280, protein: 6, carbs: 46, fat: 8, diet: 'veg' },
  { id: 'khichdi', name: 'Moong Dal Khichdi', aliases: ['khichri'], category: 'staples', serving: '1 plate (200 g)', servingGrams: 200, calories: 242, protein: 9, carbs: 38, fat: 6, diet: 'veg' },
  { id: 'plain-paratha', name: 'Plain Paratha', aliases: ['parantha'], category: 'staples', serving: '1 medium (60 g)', servingGrams: 60, calories: 180, protein: 4, carbs: 24, fat: 7.5, diet: 'veg' },
  { id: 'aloo-paratha', name: 'Aloo Paratha', aliases: ['potato paratha', 'parantha'], category: 'staples', serving: '1 medium (110 g)', servingGrams: 110, calories: 258, protein: 6, carbs: 36, fat: 10, diet: 'veg' },
  { id: 'paneer-paratha', name: 'Paneer Paratha', aliases: ['parantha'], category: 'staples', serving: '1 medium (110 g)', servingGrams: 110, calories: 289, protein: 11, carbs: 32, fat: 13, diet: 'veg' },
  { id: 'thepla', name: 'Methi Thepla', aliases: ['thepla'], category: 'staples', serving: '1 piece (40 g)', servingGrams: 40, calories: 120, protein: 3.3, carbs: 15, fat: 5.3, diet: 'veg' },
  { id: 'poha', name: 'Poha', aliases: ['kanda poha', 'aval', 'flattened rice'], category: 'staples', serving: '1 plate (180 g)', servingGrams: 180, calories: 270, protein: 5.5, carbs: 45, fat: 7.5, diet: 'veg' },
  { id: 'upma', name: 'Upma', aliases: ['rava upma', 'sooji'], category: 'staples', serving: '1 plate (200 g)', servingGrams: 200, calories: 248, protein: 6, carbs: 38, fat: 8, diet: 'veg' },
  { id: 'idli', name: 'Idli', aliases: ['idly'], category: 'staples', serving: '1 piece (40 g)', servingGrams: 40, calories: 58, protein: 2, carbs: 12, fat: 0.2, diet: 'veg' },
  { id: 'plain-dosa', name: 'Plain Dosa', aliases: ['dosai', 'sada dosa'], category: 'staples', serving: '1 medium (80 g)', servingGrams: 80, calories: 120, protein: 3, carbs: 20, fat: 3, diet: 'veg' },
  { id: 'masala-dosa', name: 'Masala Dosa', aliases: ['dosai'], category: 'staples', serving: '1 dosa (200 g)', servingGrams: 200, calories: 350, protein: 7, carbs: 50, fat: 13.5, diet: 'veg' },
  { id: 'uttapam', name: 'Onion Uttapam', aliases: ['uthappam'], category: 'staples', serving: '1 piece (150 g)', servingGrams: 150, calories: 230, protein: 6, carbs: 38, fat: 6, diet: 'veg' },
  { id: 'appam', name: 'Appam', aliases: ['hoppers'], category: 'staples', serving: '1 piece (60 g)', servingGrams: 60, calories: 120, protein: 2, carbs: 24, fat: 1.8, diet: 'veg' },
  { id: 'besan-chilla', name: 'Besan Chilla', aliases: ['cheela', 'pudla'], category: 'staples', serving: '1 medium (80 g)', servingGrams: 80, calories: 150, protein: 7, carbs: 17, fat: 6, diet: 'veg' },
  { id: 'oats', name: 'Masala Oats', aliases: ['oatmeal', 'porridge'], category: 'staples', serving: '40 g dry, cooked', servingGrams: 40, calories: 152, protein: 5.3, carbs: 27, fat: 2.6, diet: 'veg' },
  { id: 'brown-bread', name: 'Brown Bread', aliases: ['toast', 'whole wheat bread'], category: 'staples', serving: '1 slice (28 g)', servingGrams: 28, calories: 73, protein: 3, carbs: 13, fat: 1, diet: 'veg' },

  // ── Protein ────────────────────────────────────────────────────────────────
  { id: 'paneer', name: 'Paneer (fresh)', aliases: ['cottage cheese'], category: 'protein', serving: '100 g', servingGrams: 100, calories: 265, protein: 18, carbs: 3.6, fat: 20, diet: 'veg' },
  { id: 'low-fat-paneer', name: 'Low-fat Paneer', aliases: ['cottage cheese', 'lite paneer'], category: 'protein', serving: '100 g', servingGrams: 100, calories: 190, protein: 22, carbs: 5, fat: 9, diet: 'veg' },
  { id: 'paneer-bhurji', name: 'Paneer Bhurji', aliases: ['scrambled paneer'], category: 'protein', serving: '1 katori (150 g)', servingGrams: 150, calories: 328, protein: 19, carbs: 8, fat: 24.5, diet: 'veg' },
  { id: 'paneer-tikka', name: 'Paneer Tikka', aliases: ['tandoori paneer'], category: 'protein', serving: '6 pieces (150 g)', servingGrams: 150, calories: 300, protein: 20, carbs: 8, fat: 21, diet: 'veg' },
  { id: 'tofu', name: 'Tofu (firm)', aliases: ['soy paneer'], category: 'protein', serving: '100 g', servingGrams: 100, calories: 146, protein: 15.8, carbs: 2.8, fat: 8, diet: 'veg' },
  { id: 'soya-chunks', name: 'Soya Chunks (dry)', aliases: ['nutrela', 'meal maker', 'soy chunks'], category: 'protein', serving: '30 g dry', servingGrams: 30, calories: 104, protein: 15.6, carbs: 10, fat: 0.2, diet: 'veg' },
  { id: 'soya-curry', name: 'Soya Chunks Curry', aliases: ['nutrela', 'meal maker'], category: 'protein', serving: '1 katori (150 g)', servingGrams: 150, calories: 187, protein: 17, carbs: 14, fat: 7, diet: 'veg' },
  { id: 'moong-chilla', name: 'Moong Dal Chilla', aliases: ['cheela', 'pesarattu'], category: 'protein', serving: '1 medium (90 g)', servingGrams: 90, calories: 140, protein: 8.5, carbs: 18, fat: 3.8, diet: 'veg' },
  { id: 'greek-yogurt', name: 'Greek Yogurt (plain)', aliases: ['hung curd', 'yoghurt'], category: 'protein', serving: '100 g', servingGrams: 100, calories: 73, protein: 9.9, carbs: 3.9, fat: 1.9, diet: 'veg' },
  { id: 'dahi', name: 'Dahi / Curd', aliases: ['curd', 'yogurt', 'thayir'], category: 'protein', serving: '1 katori (150 g)', servingGrams: 150, calories: 90, protein: 4.7, carbs: 4.5, fat: 6, diet: 'veg' },
  { id: 'hung-curd', name: 'Hung Curd', aliases: ['chakka', 'greek yogurt'], category: 'protein', serving: '100 g', servingGrams: 100, calories: 110, protein: 8, carbs: 5, fat: 6.5, diet: 'veg' },
  { id: 'whey', name: 'Whey Protein', aliases: ['protein powder', 'shake'], category: 'protein', serving: '1 scoop (30 g)', servingGrams: 30, calories: 120, protein: 24, carbs: 3, fat: 1.5, diet: 'veg' },
  { id: 'whey-milk', name: 'Whey Shake with Milk', aliases: ['protein shake'], category: 'protein', serving: '1 scoop + 250 ml toned milk', servingGrams: 280, calories: 265, protein: 32, carbs: 15, fat: 9, diet: 'veg' },
  { id: 'boiled-egg', name: 'Boiled Egg', aliases: ['anda', 'egg'], category: 'protein', serving: '1 large (50 g)', servingGrams: 50, calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8, diet: 'egg' },
  { id: 'egg-whites', name: 'Egg Whites', aliases: ['anda', 'egg white'], category: 'protein', serving: '3 whites (100 g)', servingGrams: 100, calories: 52, protein: 10.8, carbs: 0.7, fat: 0.2, diet: 'egg' },
  { id: 'egg-bhurji', name: 'Egg Bhurji', aliases: ['anda bhurji', 'scrambled eggs'], category: 'protein', serving: '2 eggs (120 g)', servingGrams: 120, calories: 212, protein: 13, carbs: 4, fat: 16, diet: 'egg' },
  { id: 'masala-omelette', name: 'Masala Omelette', aliases: ['omelet', 'anda'], category: 'protein', serving: '2 eggs', servingGrams: 120, calories: 199, protein: 13, carbs: 3, fat: 15, diet: 'egg' },
  { id: 'tandoori-chicken', name: 'Tandoori Chicken', aliases: ['murgh'], category: 'protein', serving: '1 leg quarter (150 g)', servingGrams: 150, calories: 259, protein: 36, carbs: 4, fat: 11, diet: 'nonveg' },
  { id: 'chicken-curry', name: 'Chicken Curry (home-style)', aliases: ['murgh curry', 'chicken gravy'], category: 'protein', serving: '1 katori (200 g)', servingGrams: 200, calories: 298, protein: 26, carbs: 8, fat: 18, diet: 'nonveg' },
  { id: 'chicken-tikka', name: 'Chicken Tikka', aliases: ['murgh tikka'], category: 'protein', serving: '6 pieces (150 g)', servingGrams: 150, calories: 220, protein: 32, carbs: 4, fat: 8.5, diet: 'nonveg' },
  { id: 'chicken-breast', name: 'Grilled Chicken Breast', aliases: ['chicken'], category: 'protein', serving: '100 g cooked', servingGrams: 100, calories: 165, protein: 31, carbs: 0, fat: 3.6, diet: 'nonveg' },
  { id: 'chicken-keema', name: 'Chicken Keema', aliases: ['mince'], category: 'protein', serving: '1 katori (150 g)', servingGrams: 150, calories: 260, protein: 24, carbs: 5, fat: 16, diet: 'nonveg' },
  { id: 'fish-curry', name: 'Fish Curry', aliases: ['machli', 'meen curry'], category: 'protein', serving: '1 katori (200 g)', servingGrams: 200, calories: 238, protein: 22, carbs: 6, fat: 14, diet: 'nonveg' },
  { id: 'fish-tikka', name: 'Grilled Fish / Fish Tikka', aliases: ['machli'], category: 'protein', serving: '150 g', servingGrams: 150, calories: 200, protein: 30, carbs: 3, fat: 7.5, diet: 'nonveg' },

  // ── Dal & Curries ──────────────────────────────────────────────────────────
  { id: 'dal-tadka', name: 'Dal Tadka', aliases: ['dal fry', 'toor dal', 'arhar'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 170, protein: 8.5, carbs: 20, fat: 6.3, diet: 'veg' },
  { id: 'moong-dal', name: 'Yellow Moong Dal', aliases: ['dal', 'pesarapappu'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 131, protein: 8, carbs: 18, fat: 3, diet: 'veg' },
  { id: 'dal-makhani', name: 'Dal Makhani', aliases: ['maa ki dal', 'kali dal'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 259, protein: 9, carbs: 22, fat: 15, diet: 'veg' },
  { id: 'rajma', name: 'Rajma', aliases: ['kidney beans', 'rajma masala'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 190, protein: 9, carbs: 26, fat: 5.5, diet: 'veg' },
  { id: 'chole', name: 'Chole', aliases: ['chana masala', 'chickpeas', 'chhole'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 220, protein: 9, carbs: 28, fat: 8, diet: 'veg' },
  { id: 'sambar', name: 'Sambar', aliases: ['sambhar'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 111, protein: 5, carbs: 15, fat: 3.5, diet: 'veg' },
  { id: 'kadhi', name: 'Kadhi', aliases: ['kadi', 'pakora kadhi'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 149, protein: 5, carbs: 12, fat: 9, diet: 'veg' },
  { id: 'palak-paneer', name: 'Palak Paneer', aliases: ['saag paneer', 'spinach paneer'], category: 'dal_curry', serving: '1 katori (150 g)', servingGrams: 150, calories: 251, protein: 11, carbs: 8, fat: 19.5, diet: 'veg' },

  // ── Sabzi ──────────────────────────────────────────────────────────────────
  { id: 'aloo-gobi', name: 'Aloo Gobi', aliases: ['sabzi', 'cauliflower potato'], category: 'sabzi', serving: '1 katori (150 g)', servingGrams: 150, calories: 150, protein: 3.5, carbs: 16, fat: 8, diet: 'veg' },
  { id: 'bhindi', name: 'Bhindi Masala', aliases: ['okra', 'ladyfinger', 'sabzi'], category: 'sabzi', serving: '1 katori (150 g)', servingGrams: 150, calories: 141, protein: 3, carbs: 12, fat: 9, diet: 'veg' },
  { id: 'mixed-veg', name: 'Mixed Veg Sabzi', aliases: ['sabji', 'veg curry'], category: 'sabzi', serving: '1 katori (150 g)', servingGrams: 150, calories: 133, protein: 3.5, carbs: 14, fat: 7, diet: 'veg' },
  { id: 'baingan-bharta', name: 'Baingan Bharta', aliases: ['brinjal', 'eggplant', 'sabzi'], category: 'sabzi', serving: '1 katori (150 g)', servingGrams: 150, calories: 132, protein: 3, carbs: 12, fat: 8, diet: 'veg' },
  { id: 'kachumber', name: 'Kachumber Salad', aliases: ['salad', 'cucumber'], category: 'sabzi', serving: '1 bowl (100 g)', servingGrams: 100, calories: 30, protein: 1, carbs: 6, fat: 0.2, diet: 'veg' },
  { id: 'raita', name: 'Raita', aliases: ['boondi raita', 'cucumber raita'], category: 'sabzi', serving: '1 katori (150 g)', servingGrams: 150, calories: 100, protein: 4.5, carbs: 7, fat: 6, diet: 'veg' },

  // ── Snacks ─────────────────────────────────────────────────────────────────
  { id: 'makhana', name: 'Roasted Makhana', aliases: ['fox nuts', 'lotus seeds', 'phool makhana'], category: 'snacks', serving: '1 cup (25 g)', servingGrams: 25, calories: 109, protein: 2.4, carbs: 19, fat: 2.6, diet: 'veg' },
  { id: 'sprouts-chaat', name: 'Sprouts Chaat', aliases: ['moong sprouts', 'ankurit'], category: 'snacks', serving: '1 bowl (150 g)', servingGrams: 150, calories: 150, protein: 10, carbs: 22, fat: 2.5, diet: 'veg' },
  { id: 'roasted-chana', name: 'Roasted Chana', aliases: ['bhuna chana', 'chickpeas'], category: 'snacks', serving: '30 g', servingGrams: 30, calories: 111, protein: 6.8, carbs: 17.4, fat: 1.6, diet: 'veg' },
  { id: 'dhokla', name: 'Khaman Dhokla', aliases: ['dhokla'], category: 'snacks', serving: '4 pieces (120 g)', servingGrams: 120, calories: 190, protein: 7, carbs: 28, fat: 5.5, diet: 'veg' },
  { id: 'bhel-puri', name: 'Bhel Puri', aliases: ['bhel', 'chaat'], category: 'snacks', serving: '1 plate (100 g)', servingGrams: 100, calories: 202, protein: 5, carbs: 32, fat: 6, diet: 'veg' },
  { id: 'pani-puri', name: 'Pani Puri', aliases: ['golgappa', 'puchka'], category: 'snacks', serving: '6 pieces', servingGrams: 120, calories: 224, protein: 4, carbs: 34, fat: 8, diet: 'veg' },
  { id: 'samosa', name: 'Samosa', aliases: ['singara'], category: 'snacks', serving: '1 piece (100 g)', servingGrams: 100, calories: 264, protein: 4.5, carbs: 30, fat: 14, diet: 'veg' },
  { id: 'vada-pav', name: 'Vada Pav', aliases: ['wada pav'], category: 'snacks', serving: '1 piece', servingGrams: 140, calories: 291, protein: 7, carbs: 40, fat: 11.5, diet: 'veg' },
  { id: 'marie-biscuit', name: 'Marie Biscuits', aliases: ['biscuit', 'cookie'], category: 'snacks', serving: '2 biscuits (14 g)', servingGrams: 14, calories: 60, protein: 1, carbs: 10.5, fat: 1.5, diet: 'veg' },
  { id: 'peanut-chikki', name: 'Peanut Chikki', aliases: ['gajak', 'brittle'], category: 'snacks', serving: '1 piece (25 g)', servingGrams: 25, calories: 124, protein: 3.5, carbs: 14, fat: 6, diet: 'veg' },

  // ── Drinks ─────────────────────────────────────────────────────────────────
  { id: 'chai-sugar', name: 'Masala Chai (with sugar)', aliases: ['tea', 'cutting chai'], category: 'drinks', serving: '1 cup (150 ml)', servingGrams: 150, calories: 89, protein: 2.5, carbs: 13, fat: 3, diet: 'veg' },
  { id: 'chai-no-sugar', name: 'Masala Chai (no sugar)', aliases: ['tea', 'sugar free chai'], category: 'drinks', serving: '1 cup (150 ml)', servingGrams: 150, calories: 55, protein: 2.5, carbs: 4.5, fat: 3, diet: 'veg' },
  { id: 'filter-coffee', name: 'Filter Coffee', aliases: ['kaapi', 'south indian coffee'], category: 'drinks', serving: '1 tumbler (150 ml)', servingGrams: 150, calories: 95, protein: 3, carbs: 13, fat: 3.5, diet: 'veg' },
  { id: 'filter-coffee-no-sugar', name: 'Filter Coffee (no sugar)', aliases: ['kaapi'], category: 'drinks', serving: '1 tumbler (150 ml)', servingGrams: 150, calories: 61, protein: 3, carbs: 5, fat: 3.2, diet: 'veg' },
  { id: 'black-coffee', name: 'Black Coffee', aliases: ['americano'], category: 'drinks', serving: '1 cup (240 ml)', servingGrams: 240, calories: 2, protein: 0.3, carbs: 0, fat: 0, diet: 'veg' },
  { id: 'toned-milk', name: 'Toned Milk', aliases: ['doodh', 'milk'], category: 'drinks', serving: '1 glass (250 ml)', servingGrams: 250, calories: 146, protein: 7.8, carbs: 11.8, fat: 7.5, diet: 'veg' },
  { id: 'skim-milk', name: 'Skimmed Milk', aliases: ['doodh', 'milk'], category: 'drinks', serving: '1 glass (250 ml)', servingGrams: 250, calories: 88, protein: 8.5, carbs: 12.5, fat: 0.4, diet: 'veg' },
  { id: 'chaas', name: 'Chaas / Buttermilk', aliases: ['mattha', 'majjige', 'buttermilk'], category: 'drinks', serving: '1 glass (250 ml)', servingGrams: 250, calories: 40, protein: 2.5, carbs: 4.5, fat: 1.3, diet: 'veg' },
  { id: 'sweet-lassi', name: 'Sweet Lassi', aliases: ['lassi'], category: 'drinks', serving: '1 glass (250 ml)', servingGrams: 250, calories: 239, protein: 8, carbs: 36, fat: 7, diet: 'veg' },
  { id: 'nimbu-pani', name: 'Nimbu Pani', aliases: ['lemonade', 'shikanji'], category: 'drinks', serving: '1 glass (250 ml)', servingGrams: 250, calories: 60, protein: 0, carbs: 15, fat: 0, diet: 'veg' },
  { id: 'coconut-water', name: 'Coconut Water', aliases: ['nariyal pani', 'tender coconut'], category: 'drinks', serving: '1 glass (250 ml)', servingGrams: 250, calories: 47, protein: 1.7, carbs: 9, fat: 0.5, diet: 'veg' },

  // ── Fruits & Nuts ──────────────────────────────────────────────────────────
  { id: 'banana', name: 'Banana', aliases: ['kela'], category: 'fruits_nuts', serving: '1 medium (118 g)', servingGrams: 118, calories: 105, protein: 1.3, carbs: 27, fat: 0.4, diet: 'veg' },
  { id: 'apple', name: 'Apple', aliases: ['seb'], category: 'fruits_nuts', serving: '1 medium (180 g)', servingGrams: 180, calories: 95, protein: 0.5, carbs: 25, fat: 0.3, diet: 'veg' },
  { id: 'mango', name: 'Mango', aliases: ['aam'], category: 'fruits_nuts', serving: '1 cup sliced (165 g)', servingGrams: 165, calories: 99, protein: 1.4, carbs: 25, fat: 0.6, diet: 'veg' },
  { id: 'papaya', name: 'Papaya', aliases: ['papita'], category: 'fruits_nuts', serving: '1 cup (145 g)', servingGrams: 145, calories: 62, protein: 0.7, carbs: 16, fat: 0.4, diet: 'veg' },
  { id: 'almonds', name: 'Almonds', aliases: ['badam'], category: 'fruits_nuts', serving: '10 almonds (14 g)', servingGrams: 14, calories: 82, protein: 3, carbs: 2.8, fat: 7, diet: 'veg' },
  { id: 'peanuts', name: 'Roasted Peanuts', aliases: ['moongphali', 'groundnuts'], category: 'fruits_nuts', serving: '30 g', servingGrams: 30, calories: 172, protein: 7.5, carbs: 5, fat: 14, diet: 'veg' },
  { id: 'peanut-butter', name: 'Peanut Butter', aliases: ['pb'], category: 'fruits_nuts', serving: '1 tbsp (16 g)', servingGrams: 16, calories: 98, protein: 3.8, carbs: 3.2, fat: 8, diet: 'veg' },

  // ── Sweets ─────────────────────────────────────────────────────────────────
  { id: 'gulab-jamun', name: 'Gulab Jamun', aliases: ['mithai'], category: 'sweets', serving: '1 piece (40 g)', servingGrams: 40, calories: 150, protein: 2, carbs: 22, fat: 6, diet: 'veg' },
  { id: 'kheer', name: 'Rice Kheer', aliases: ['payasam', 'payesh'], category: 'sweets', serving: '1 katori (150 g)', servingGrams: 150, calories: 220, protein: 6, carbs: 32, fat: 7.5, diet: 'veg' },
  { id: 'jalebi', name: 'Jalebi', aliases: ['mithai'], category: 'sweets', serving: '2 pieces (50 g)', servingGrams: 50, calories: 193, protein: 1.5, carbs: 30, fat: 7.5, diet: 'veg' },
  { id: 'besan-ladoo', name: 'Besan Ladoo', aliases: ['laddu', 'mithai'], category: 'sweets', serving: '1 piece (40 g)', servingGrams: 40, calories: 190, protein: 4, carbs: 20, fat: 10.5, diet: 'veg' },
  { id: 'dark-chocolate', name: 'Dark Chocolate (70%)', aliases: ['chocolate'], category: 'sweets', serving: '2 squares (20 g)', servingGrams: 20, calories: 119, protein: 1.6, carbs: 9, fat: 8.5, diet: 'veg' },

  // ── Extras ─────────────────────────────────────────────────────────────────
  { id: 'ghee', name: 'Ghee', aliases: ['clarified butter'], category: 'extras', serving: '1 tsp (5 g)', servingGrams: 5, calories: 45, protein: 0, carbs: 0, fat: 5, diet: 'veg' },
  { id: 'oil', name: 'Cooking Oil', aliases: ['tel', 'mustard oil'], category: 'extras', serving: '1 tsp (5 ml)', servingGrams: 5, calories: 40, protein: 0, carbs: 0, fat: 4.5, diet: 'veg' },
  { id: 'sugar', name: 'Sugar', aliases: ['cheeni', 'shakkar'], category: 'extras', serving: '1 tsp (4 g)', servingGrams: 4, calories: 16, protein: 0, carbs: 4, fat: 0, diet: 'veg' },
  { id: 'honey', name: 'Honey', aliases: ['shahad'], category: 'extras', serving: '1 tsp (7 g)', servingGrams: 7, calories: 21, protein: 0, carbs: 5.7, fat: 0, diet: 'veg' },
  { id: 'coconut-chutney', name: 'Coconut Chutney', aliases: ['chutney'], category: 'extras', serving: '2 tbsp (30 g)', servingGrams: 30, calories: 71, protein: 0.8, carbs: 2.5, fat: 6.4, diet: 'veg' },
  { id: 'green-chutney', name: 'Green Chutney', aliases: ['pudina chutney', 'mint chutney'], category: 'extras', serving: '1 tbsp (15 g)', servingGrams: 15, calories: 10, protein: 0.4, carbs: 1.5, fat: 0.2, diet: 'veg' },
];

export const FOOD_CATEGORIES: { id: FoodCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'custom', label: 'My Foods' },
  { id: 'staples', label: 'Staples' },
  { id: 'protein', label: 'Protein' },
  { id: 'dal_curry', label: 'Dal & Curry' },
  { id: 'sabzi', label: 'Sabzi' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'drinks', label: 'Chai & Drinks' },
  { id: 'fruits_nuts', label: 'Fruits & Nuts' },
  { id: 'sweets', label: 'Mithai' },
  { id: 'extras', label: 'Extras' },
];

/** High-protein foods the coach can suggest, in preference order. */
export const PROTEIN_BOOSTERS: { foodId: string; servings: number; label: string }[] = [
  { foodId: 'paneer', servings: 1, label: '100 g paneer' },
  { foodId: 'whey', servings: 1, label: 'a scoop of whey' },
  { foodId: 'greek-yogurt', servings: 2, label: '200 g Greek yogurt' },
  { foodId: 'soya-chunks', servings: 1, label: '30 g soya chunks' },
  { foodId: 'egg-whites', servings: 1, label: '3 egg whites' },
  { foodId: 'boiled-egg', servings: 2, label: '2 boiled eggs' },
  { foodId: 'chicken-breast', servings: 1, label: '100 g grilled chicken' },
  { foodId: 'tofu', servings: 1, label: '100 g tofu' },
  { foodId: 'sprouts-chaat', servings: 1, label: 'a bowl of sprouts chaat' },
];

const FOOD_INDEX = new Map(INDIAN_FOODS.map((f) => [f.id, f]));

export function getBuiltInFood(id: string): Food | undefined {
  return FOOD_INDEX.get(id);
}
