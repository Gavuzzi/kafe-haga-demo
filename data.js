// Simulated menu and data generator for the Kafé Haga demo dashboard.
// In a real deployment, this file is replaced by a small backend that
// reads actual POS export data instead of generating it randomly.

const MENU = [
  { name: "Cortado", price: 38, weight: 9 },
  { name: "Kanelbulle", price: 32, weight: 10 },
  { name: "Flat White", price: 45, weight: 8 },
  { name: "Avocado Toast", price: 95, weight: 5 },
  { name: "Cardamom Bun", price: 35, weight: 7 },
  { name: "Filter Coffee", price: 32, weight: 12 },
  { name: "Croissant", price: 38, weight: 6 },
  { name: "Matcha Latte", price: 48, weight: 4 },
  { name: "Soup of the Day", price: 105, weight: 3 },
  { name: "Iced Latte", price: 46, weight: 6 },
];

function weightedRandomItem() {
  const total = MENU.reduce((sum, m) => sum + m.weight, 0);
  let r = Math.random() * total;
  for (const item of MENU) {
    if (r < item.weight) return item;
    r -= item.weight;
  }
  return MENU[0];
}

// Café opens 07:00, closes 18:00 — generates a realistic order history
// for every hour up to "now" with a lunch-time peak.
function hourlyDemandCurve(hour) {
  const curve = { 7: 0.3, 8: 0.7, 9: 0.6, 10: 0.5, 11: 0.7, 12: 1.0, 13: 0.9, 14: 0.6, 15: 0.5, 16: 0.4, 17: 0.3 };
  return curve[hour] ?? 0.1;
}

function generateOrderHistory() {
  const now = new Date();
  const orders = [];
  const openHour = 7;
  const currentHour = Math.min(now.getHours(), 18);

  for (let h = openHour; h <= currentHour; h++) {
    const isCurrentHour = h === currentHour;
    const minuteCap = isCurrentHour ? now.getMinutes() : 60;
    const demand = hourlyDemandCurve(h);
    const ordersThisHour = Math.round(demand * (12 + Math.random() * 6));

    for (let i = 0; i < ordersThisHour; i++) {
      const minute = Math.floor(Math.random() * minuteCap);
      const item = weightedRandomItem();
      const time = new Date(now);
      time.setHours(h, minute, Math.floor(Math.random() * 60), 0);
      orders.push({ time, item: item.name, price: item.price });
    }
  }

  orders.sort((a, b) => a.time - b.time);
  return orders;
}

function generateLiveOrder() {
  const item = weightedRandomItem();
  return { time: new Date(), item: item.name, price: item.price };
}
