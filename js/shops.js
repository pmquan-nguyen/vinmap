// What each place sells, for the picture on its pin and in the list.

// The words a place uses in its own name say most about what it sells, then its cuisine, then its category.
const NAMES = [
  ['pizza', /pizza/], ['veggie', /chay|vegan/], ['hotpot', /lẩu|hot ?pot|haidilao|kichi|manwah/], ['bread', /bánh mì|bami/], ['dessert', /chè|bingsu|granola|sữa chua/], ['rice', /cơm/],
  ['grill', /nướng|bbq|yakiniku|gogi|gyros|xiên/], ['noodle', /phở|bún|ramen|cháo|miến/], ['chicken', /chicken|donchicken|popeyes|kfc|gà/], ['seafood', /hải sản|hải sư|ốc|cua|cá|lươn|làng chài/], ['sushi', /nhật|japan/], ['beer', /beer/],
];
const CUISINES = { hot_pot: 'hotpot', barbecue: 'grill', korean_barbecue: 'grill', seafood: 'seafood', pizza: 'pizza', chicken: 'chicken', vegetarian: 'veggie', japanese: 'sushi', ice_cream: 'icecream' };
const CATEGORIES = { cafe: 'coffee', bubble_tea: 'boba', bakery: 'cake', convenience: 'store', pharmacy: 'pharmacy', bar: 'cocktail', canteen: 'tray', fast_food: 'burger', restaurant: 'meal' };
// Whole words only: "ốc" must not match in "quốc". \b does not know Vietnamese letters.
const has = (name, re) => new RegExp(`(?<![\\p{L}])(?:${re.source})(?![\\p{L}])`, 'u').test(name);

export function shopKind(p) {
  const name = String(p.name || '').normalize('NFC').toLowerCase(), base = CATEGORIES[p.category];
  if (p.category === 'cafe') return /coff|caf|kaf|cà phê/.test(name) ? 'coffee' : has(name, /chè|bingsu/) ? 'dessert' : has(name, /trà|tea/) ? 'tea' : 'coffee';
  if (p.category === 'restaurant' || p.category === 'fast_food') return NAMES.find(([, re]) => has(name, re))?.[0] || CUISINES[p.cuisine] || base;
  return CUISINES[p.cuisine] || base || 'meal';
}
