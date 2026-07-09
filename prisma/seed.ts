// Sanitized-паттерн из аналитического дашборда, который я делал для сети франшизных студий.
// Здесь — mock-данные: 3 источника трафика, 5 городов, 120 дней истории.

import { PrismaClient } from '@prisma/client';
import { subDays } from 'date-fns';

const prisma = new PrismaClient();

const SOURCES = ['organic', 'ads_vk', 'ads_yandex', 'referral', 'direct'];
const CITIES = ['Tashkent', 'Almaty', 'Bishkek', 'Kazan', 'Ufa'];

// Простой сид: 800 заказов за 120 дней, суммы в диапазоне 500–15000.
function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function pick<T>(xs: T[]): T {
  return xs[Math.floor(Math.random() * xs.length)];
}

async function main() {
  await prisma.order.deleteMany();

  const orders = Array.from({ length: 800 }, (_, i) => {
    const daysAgo = Math.floor(rand(0, 120));
    return {
      createdAt: subDays(new Date(), daysAgo),
      amount: Math.round(rand(500, 15000)),
      source: pick(SOURCES),
      city: pick(CITIES),
      customerId: `cust_${Math.floor(rand(1, 300))}`,
    };
  });

  await prisma.order.createMany({ data: orders });
  console.log(`seeded ${orders.length} orders`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
