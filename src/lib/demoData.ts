import type { AppState, ChecklistItem, Order } from "@/types";
import { uid } from "@/lib/utils";

function daysFromNow(days: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function checklist(items: Array<[string, boolean]>): ChecklistItem[] {
  return items.map(([text, done]) => ({ id: uid(), text, done }));
}

export interface DemoSeed {
  orders: Order[];
  settingsPatch: Partial<AppState["settings"]>;
}

export function buildDemoData(state: AppState): DemoSeed {
  const tagId = (name: string) =>
    state.tags.find((t) => t.name.toLowerCase() === name.toLowerCase())?.id ?? "";
  const typeId = (label: string) =>
    state.orderTypes.find((t) => t.label.toLowerCase().includes(label.toLowerCase()))?.id ?? "";

  const T = {
    wp: tagId("wordpress"),
    react: tagId("react"),
    vue: tagId("vue"),
    laravel: tagId("laravel"),
    modx: tagId("modx"),
    opencart: tagId("opencart"),
    layout: tagId("верстка"),
    audit: tagId("аудит"),
  };
  const Y = {
    site: typeId("Создание"),
    revision: typeId("Доработки"),
    audit: typeId("Консультация"),
    setup: typeId("Настройки"),
  };

  const now = new Date().toISOString();

  const make = (o: Partial<Order>): Order => {
    const actualSeconds = o.actualSeconds ?? 0;
    return {
      id: uid(),
      title: "",
      client: "",
      description: "",
      checklist: [],
      pricingMode: "hourly",
      priority: "normal",
      typeId: Y.revision,
      tagIds: [],
      status: "planned",
      actualSeconds,
      timerMode: "focus",
      pomodorosCompleted: Math.floor(actualSeconds / (25 * 60)),
      createdAt: now,
      updatedAt: now,
      ...o,
    };
  };

  const orders: Order[] = [
    // PAID — оплачено в этом месяце (засчитывается в цель)
    make({
      title: "Корпоративный сайт под ключ",
      client: "Студия Альфа",
      description: "Главная, о компании, услуги, кейсы, контакты. CMS WordPress + ACF.",
      checklist: checklist([
        ["Утверждение прототипа", true],
        ["Дизайн", true],
        ["Вёрстка", true],
        ["Подключение CMS", true],
        ["Заливка контента", true],
        ["Запуск на prod", true],
      ]),
      pricingMode: "fixed",
      fixedPrice: 120000,
      priority: "high",
      typeId: Y.site,
      tagIds: [T.wp, T.layout],
      status: "paid",
      deadline: daysFromNow(-9),
      completedAt: daysFromNow(-10),
      paidAt: daysFromNow(-7),
      actualSeconds: 38 * 3600,
    }),
    make({
      title: "Доработки CRM: импорт клиентов и отчёты",
      client: "ООО Стройбаза",
      description: "CSV-импорт, кастомные виджеты дашборда, ежедневный отчёт по сделкам.",
      checklist: checklist([
        ["Импорт клиентов", true],
        ["Виджет звонков", true],
        ["Отчёт по сделкам", true],
      ]),
      pricingMode: "hourly",
      hours: 12,
      rate: 2500,
      priority: "high",
      typeId: Y.revision,
      tagIds: [T.laravel],
      status: "paid",
      deadline: daysFromNow(-5),
      completedAt: daysFromNow(-5),
      paidAt: daysFromNow(-3),
      actualSeconds: 12 * 3600,
    }),
    make({
      title: "Аудит конверсии лендинга",
      client: "Стартап Beta",
      description: "Анализ Яндекс.Метрики и hotjar, 12 гипотез на улучшение.",
      checklist: checklist([
        ["Сбор данных", true],
        ["Отчёт PDF", true],
        ["Презентация для команды", true],
      ]),
      pricingMode: "fixed",
      fixedPrice: 15000,
      priority: "normal",
      typeId: Y.audit,
      tagIds: [T.audit],
      status: "paid",
      deadline: daysFromNow(-3),
      completedAt: daysFromNow(-2),
      paidAt: daysFromNow(-1),
      actualSeconds: 6 * 3600,
    }),
    // PAID — прошлый месяц (не засчитывается в текущую цель, но даёт историю)
    make({
      title: "Интеграция с 1С",
      client: "ИП Иванов",
      description: "Обмен товарами и остатками по расписанию.",
      checklist: [],
      pricingMode: "hourly",
      hours: 8,
      rate: 3000,
      priority: "normal",
      typeId: Y.revision,
      tagIds: [T.opencart],
      status: "paid",
      deadline: daysFromNow(-25),
      completedAt: daysFromNow(-22),
      paidAt: daysFromNow(-20),
      actualSeconds: 9 * 3600,
    }),

    // DONE — сдано, ждём оплату
    make({
      title: "Редизайн админки",
      client: "Школа онлайн",
      description: "Перевод админки на новый дизайн-систему, dark mode.",
      checklist: checklist([
        ["Подготовить макеты", true],
        ["Имплементация компонентов", true],
        ["Тесты", true],
        ["Деплой", true],
      ]),
      pricingMode: "fixed",
      fixedPrice: 80000,
      priority: "high",
      typeId: Y.revision,
      tagIds: [T.react],
      status: "done",
      deadline: daysFromNow(-2),
      completedAt: daysFromNow(-2),
      actualSeconds: 32 * 3600,
    }),
    make({
      title: "Миграция WP → Headless (Next.js)",
      client: "Издательство Книги+",
      description: "Сохранение SEO, редиректы, ленивая загрузка изображений.",
      checklist: checklist([
        ["Аудит существующих URL", true],
        ["GraphQL слой", true],
        ["Next.js фронт", true],
        ["Редиректы", true],
        ["Прод", true],
      ]),
      pricingMode: "hourly",
      hours: 30,
      rate: 2500,
      priority: "normal",
      typeId: Y.site,
      tagIds: [T.wp, T.react],
      status: "done",
      deadline: daysFromNow(-4),
      completedAt: daysFromNow(-4),
      actualSeconds: 31 * 3600,
    }),
    make({
      title: "Подключение Юкассы",
      client: "Магазин кофе «Гуща»",
      description: "Оплата картой и SBP, чек по 54-ФЗ.",
      checklist: checklist([
        ["Аккаунт Юкассы", true],
        ["Интеграция в чекаут", true],
        ["Тесты", true],
      ]),
      pricingMode: "fixed",
      fixedPrice: 18000,
      priority: "normal",
      typeId: Y.setup,
      tagIds: [T.opencart],
      status: "done",
      deadline: daysFromNow(-1),
      completedAt: daysFromNow(-1),
      actualSeconds: 7 * 3600,
    }),

    // IN PROGRESS
    make({
      title: "SaaS для барбершопов: онлайн-запись",
      client: "Salon+",
      description: "Календарь мастеров, SMS-напоминания, статистика владельцу.",
      checklist: checklist([
        ["Архитектура", true],
        ["Календарь", true],
        ["SMS-провайдер", false],
        ["Биллинг тарифов", false],
        ["Админка", false],
      ]),
      pricingMode: "hourly",
      hours: 60,
      rate: 2500,
      priority: "high",
      typeId: Y.site,
      tagIds: [T.vue, T.laravel],
      status: "in_progress",
      deadline: daysFromNow(13),
      actualSeconds: 22 * 3600,
    }),
    make({
      title: "Лендинг для йога-студии",
      client: "Намасте",
      description: "Расписание классов, преподаватели, отзывы, форма записи.",
      checklist: checklist([
        ["Прототип", true],
        ["Дизайн", true],
        ["Вёрстка", false],
      ]),
      pricingMode: "fixed",
      fixedPrice: 45000,
      priority: "urgent",
      typeId: Y.site,
      tagIds: [T.layout, T.wp],
      status: "in_progress",
      deadline: daysFromNow(5),
      actualSeconds: 9 * 3600,
    }),
    make({
      title: "Каталог запчастей с фильтрами",
      client: "АвтоТех",
      description: "Фасетные фильтры, привязка к 1С, импорт прайсов.",
      checklist: checklist([
        ["ER-модель каталога", true],
        ["Фасетный поиск", false],
        ["Интеграция 1С", false],
      ]),
      pricingMode: "fixed",
      fixedPrice: 110000,
      priority: "high",
      typeId: Y.site,
      tagIds: [T.modx],
      status: "in_progress",
      deadline: daysFromNow(21),
      actualSeconds: 14 * 3600,
    }),
    make({
      title: "Telegram-бот для интернет-магазина",
      client: "Магазин кофе «Гуща»",
      description: "Уведомления о заказах, FAQ, промокоды.",
      checklist: checklist([
        ["Бот в @BotFather", true],
        ["Подписка на заказы", true],
        ["Промокоды", false],
      ]),
      pricingMode: "hourly",
      hours: 18,
      rate: 3000,
      priority: "normal",
      typeId: Y.revision,
      tagIds: [T.react],
      status: "in_progress",
      deadline: daysFromNow(7),
      actualSeconds: 6 * 3600,
    }),

    // PLANNED
    make({
      title: "Сайт ресторана с онлайн-меню",
      client: "Бистро 7-1",
      description: "Главная, меню по разделам, бронь столика, доставка.",
      checklist: [],
      pricingMode: "fixed",
      fixedPrice: 90000,
      priority: "normal",
      typeId: Y.site,
      tagIds: [T.wp, T.layout],
      status: "planned",
      deadline: daysFromNow(26),
    }),
    make({
      title: "Аудит производительности",
      client: "Финтех Ltd",
      description: "Lighthouse-аудит, рекомендации по Core Web Vitals.",
      checklist: [],
      pricingMode: "hourly",
      hours: 8,
      rate: 4000,
      priority: "low",
      typeId: Y.audit,
      tagIds: [T.audit],
      status: "planned",
      deadline: daysFromNow(17),
    }),
    make({
      title: "Личный кабинет клиента (SaaS)",
      client: "SaaS платформа",
      description: "Авторизация, биллинг, история сессий, экспорт данных.",
      checklist: [],
      pricingMode: "fixed",
      fixedPrice: 180000,
      priority: "high",
      typeId: Y.site,
      tagIds: [T.react, T.laravel],
      status: "planned",
      deadline: daysFromNow(60),
    }),

    // CANCELLED
    make({
      title: "Замена темы WordPress",
      client: "Цветочный магазин",
      description: "Заказ отменён клиентом — выбрали готовое SaaS-решение.",
      checklist: [],
      pricingMode: "fixed",
      fixedPrice: 15000,
      priority: "low",
      typeId: Y.revision,
      tagIds: [T.wp],
      status: "cancelled",
      deadline: daysFromNow(-15),
    }),
  ];

  return {
    orders,
    settingsPatch: {
      goalAmount: 250000,
      goalPeriod: "month",
    },
  };
}
