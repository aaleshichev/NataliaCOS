# PROJECT-MAP — справочник проекта Natalya Milner

**Назначение:** единая карта проекта для агентов (Codex, Claude) и
владельца. Читается ПЕРЕД началом любой работы. Если что-то уже описано
здесь или в документе, на который эта карта ссылается — делай по
документации, не изобретай и не ищи заново. Если чего-то нет ни в одном
документе — отметь пробел в отчёте задачи, предложи решение, но не
выдумывай молча.

Обновляется: при каждом изменении структуры/стека — в том же коммите,
самим Codex (он видит актуальный репозиторий; ревьюер часто работает с
задержкой из-за ограничений доступа — не полагаться на то, что ревьюер
синхронизирует карту вместо тебя).

## 1. Что это за проект

Сайт + интернет-магазин личного бренда Натальи Мильнер,
пара-медицинского косметолога (Хайфа, Израиль). Два языка: иврит (RTL,
основной) и русский. Владелец репозитория и всех решений о деньгах,
аккаунтах и юридике — принципал (брат Натальи). Разработку ведёт Codex,
ревью и координацию — Claude.

- **Репозиторий (единственный)**: `aaleshichev/NataliaCOS`
  (`https://github.com/aaleshichev/NataliaCOS.git`; migration from the blocked
  historical `topbnia-prog/Natalya-Milner` is being prepared locally)
- **Живой сайт**: https://natalya-milner.netlify.app (`/he`, `/ru`)
- **Правила поведения агентов**: `AGENTS.md` (корень) — читать первым,
  особенно раздел GitHub Conduct.

## 2. Индекс документации — какой файл за что отвечает

| Файл | Отвечает за |
|---|---|
| `CLAUDE.md` | Стек, инженерные правила, шаблон отчётов, список решений «только принципал» |
| `AGENTS.md` | Границы проекта + жёсткие правила GitHub-поведения |
| `NEXT_TASK.md` | ТЕКУЩЕЕ задание для Codex (единственный источник «что делать сейчас») |
| `docs/PROJECT-MAP.md` | Этот файл — карта всего |
| `docs/BRIEF.md` | Исходный бренд-бук/ТЗ (философия, структура, маркетинг) |
| `docs/ARCHITECTURE.md` | Технические решения: стек, i18n, контент-модель, коммерция, запись, видео, SEO |
| `docs/CONVERSION.md` | Fail-closed контракты Stage 3: approval, PII, приватные ассеты, quiz/lead boundaries |
| `docs/DESIGN.md` | Фото и визуальный стиль: категории фото, палитра, кропы, типографика |
| `docs/SHOP.md` | Спецификация магазина: каталог, анатомия карточки товара, Medusa↔Sanity |
| `docs/CONTENT.md` | Подтверждённые реальные данные (контакты, слоганы, фото-карта) — что можно публиковать; чего нет там — fail-closed заглушка |
| `docs/COMMERCE-POLICY-DRAFT.md` | Черновик операционных правил магазина; не финальная юридическая публикация |
| `docs/QUESTIONS-FOR-NATALYA.md` | Открытые контентные вопросы к Наталье |
| `docs/TASKS.md` | Полный бэклог по этапам |
| `docs/BUGFIX-BACKLOG.md` | Баги/недоделки B1–B14 с приоритетами |
| `docs/KBEAUTY-SOURCING.md` | Исследование закупки корейской косметики + израильский импорт |
| `docs/NATALYA-QUESTIONNAIRE.md` | Опросник для Натальи (ассортимент магазина) |
| `docs/STATUS.md` | Живой снимок состояния (обновляется каждую сессию Codex) |
| `docs/reports/<id>.md` | Отчёт по каждой закрытой задаче (шаблон в CLAUDE.md §Task Reports) |
| `docs/reports/STAGE2-3-STATUS.md` | Честный локальный снимок текущей ветки Stage 2/3 и её проверки |
| `docs/reports/PROJECT-STORAGE.md` | Граница локального хранения: ignored `.local`, D-local toolchains и защищённые исключения |
| `docs/reports/HOSTING.md` | Хостинг: аккаунты, URL, настройки, имена env-переменных |
| `docs/reports/smoke.md` + `scripts/smoke.mjs` | Смоук живого сайта + Lighthouse |
| `docs/reports/screenshots/<дата>/` | Скриншоты продакшна (he/ru × mobile/desktop) |
| `commerce/RAILWAY.md` | Чеклист деплоя Medusa+Postgres на Railway |

## 3. Карта репозитория

```
/apps/web                    Next.js витрина (App Router, TS, Tailwind)
  src/app/[locale]/          страницы: главная, services/[slug], about,
                             contact, booking/thank-you, legal/*, quiz,
                             shop/{category,products,cart,checkout,gift-card}
  src/app/api/               booking handlers + commerce checkout boundary
  src/components/            FromNatalyaBlock (фирменный блок),
                             language-switcher, contact/*, privacy/*,
                             integrations/*, commerce/*, quiz/*, media/*
  src/features/              композиции страниц (home, services, about,
                             contact, legal)
  src/lib/                   клиенты Sanity/Medusa, i18n, analytics,
                             booking, commerce, quiz, SEO, whatsapp
  plugins/                   локальный Netlify build-plugin для Windows package
  messages/he.json, ru.json  переводы UI
/commerce                    Medusa.js бэкенд (свой процесс + Postgres)
  apps/backend/              medusa-config, миграции, seed (Израиль/ILS),
                             guarded one-off TEST-catalog seed
  compose.yml                локальный Postgres (dev)
  railway.json               деплой-конфиг Railway
/sanity                      Sanity Studio (схемы контента)
  schemaTypes/               siteSettings, service, fromNatalyaBlock,
                             legalPage, certificate, beforeAfterCase,
                             productEnrichment, leadMagnet, quiz,
                             problemSolutionPage, objects/*
/docs                        вся документация (см. индекс выше)
/scripts/smoke.mjs           смоук+Lighthouse живого сайта
/scripts/Enter-ProjectStorage.ps1
                             направляет Windows project caches в .local
/assets/photos               оригиналы фото Натальи/клиники (TC.1)
/.local                      ignored machine-local project caches/toolchains;
                             никогда не коммитить
/.github/workflows/ci.yml    CI: lint+typecheck+контрактные тесты+build на PR
netlify.toml                 деплой витрины на Netlify (base=apps/web)
```

## 4. Как что устроено (кратко; детали — по ссылкам)

- **i18n**: `he` default (RTL) + `ru`, next-intl, локаль-сегмент в URL,
  `dir` от локали, только логические Tailwind-классы (`ms-/me-`).
  Каждая страница обязана существовать на обоих языках. →ARCHITECTURE
- **Дизайн-токены**: палитра/типографика в `globals.css` (@theme),
  шрифт Rubik (he+ru) через next/font, self-hosted. →DESIGN §2,4
- **FromNatalyaBlock**: единый фирменный компонент, 7 контекстов
  (hero/service/product/case/cart/thankYou/notFound), круг 96/128px,
  бирюзовое кольцо, SVG-подпись. Менять только по DESIGN §3.3.
- **Видео**: тип А (короткие, self-host, `<video muted autoplay loop>`)
  и тип Б (содержательные, платформа за facade — плеер грузится только
  по клику). Facebook/Instagram эмбеды ЗАПРЕЩЕНЫ; fbcdn-ссылки не
  хотлинкать. Субтитры he/ru обязательны. →ARCHITECTURE, BRIEF §6.5
- **Запись на приём**: свой модуль. `CalendarProvider`-адаптер: `mock`
  (работает сейчас) и `google` (Google Calendar, ждёт кредов
  принципала). Серверные route handlers, слоты из free/busy, защита от
  двойного бронирования, Asia/Jerusalem. →ARCHITECTURE §Запись
- **Магазин**: Medusa (self-hosted) + Sanity `productEnrichment`
  (связь по handle). Витрина за feature-флагом
  (`NEXT_PUBLIC_COMMERCE_URL` + publishable key). Оплата — mock
  через `PaymentProvider` до решения принципала. Карточка товара —
  строго по SHOP §2. →SHOP
- **Контент**: публикуется ТОЛЬКО подтверждённое в CONTENT.md;
  остальное — честные fail-closed заглушки. Стоковые лица запрещены.
  «До/после» — только с согласием клиента по кейсу.
- **Аналитика**: GA4/Meta за cookie-consent, реальные ID — env,
  ждут принципала.
- **Наблюдаемость**: каждую сессию Codex обновляет STATUS.md. Скриншоты
  продакшна и smoke.md обновляются только при изменении соответствующего
  deployed SHA/URL или по явному запросу live-аудита; localhost не подменяет
  живые доказательства.

## 5. Внешние сервисы — статус

| Сервис | Статус | Что дальше |
|---|---|---|
| Netlify | ✅ Выделенный site ID `9c89b30b-c062-4176-84dd-9f6f2673e5c2` переименован в `natalya-milner`; безопасные env настроены; TEST deploy `6a5cd67c13e70a88cebf2541` прошёл 42/42 route smoke, 20/20 visual QA и 4/4 Lighthouse median gates | Владелец проверяет `https://test-shop--natalya-milner.netlify.app`; production promotion — отдельное решение |
| GitHub | ✅ After clearing the terminal credential, one owner-authorized `git ls-remote --heads` to `aaleshichev/NataliaCOS` succeeded; the target has no branches and no history was transferred | The separately authorized two-ref migration is the next Git step, if the owner confirms proceeding |
| Railway (Medusa+Postgres) | ⏸ Проект не создан; создание авторизовано, но trial истёк | Владелец выбирает/активирует план; только после подтверждения продолжить по NEXT_TASK и `commerce/RAILWAY.md` |
| Sanity Cloud | ✅ Выделенный project `bvbkguk9`, private dataset `production`, Studio `https://natalya-milner.sanity.studio` | Viewer-token для Netlify остаётся fail-closed до отдельного разрешения на передачу секрета |
| Google Calendar | ❌ Кредов нет (принципал) | Модуль работает на mock |
| Vercel | ✅ Устаревший `natalya-milner-web` удалён; Git-интеграция, deploy URL, локальная связь и auth очищены | Не возвращать как hosting/CDN-зависимость |
| Платёжный процессор | ❌ Не выбран (принципал) | Mock через адаптер |
| Домен | ❌ Не куплен (принципал) | — |

## 6. Рабочий процесс

1. Прочитать `AGENTS.md` → `PROJECT-MAP.md` → `NEXT_TASK.md`.
2. Работать в ветке `codex/<task>` ОСНОВНОГО репозитория (не форк!),
   PR в `main`, CI зелёный до мерджа.
3. Каждая задача → отчёт `docs/reports/<id>.md`; конец сессии →
   обновить STATUS.md. Скриншоты/smoke обновлять только для нового deployed
   SHA/URL или явного live-аудита.
4. Решения про деньги/аккаунты/юридику/цены — только принципал
   (список в CLAUDE.md); строить за флагом/моком и помечать в отчёте.
5. На Windows project-specific caches/temp/tooling держать только в ignored
   `<repo>\.local`; перед тяжёлыми локальными командами открыть
   process-scoped shell командой из `README.md`, которая загружает
   `scripts/Enter-ProjectStorage.ps1` даже при restrictive machine policy.
   Shared protected Netlify config вне репозитория не является project data
   и не модифицируется.
5. Секретов в репозитории нет. Никогда.
