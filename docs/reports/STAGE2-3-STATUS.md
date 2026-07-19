# STAGE2-3-STATUS — честный снимок локальной ветки

Status: locally stable; live delivery blocked
Date: 2026-07-19
Branch: `codex/stage3-conversion-foundation`
Stabilization baseline: `e9880dd` (`Stabilize Stage 2 storefront and deployment`)

## Краткий итог

Ветка содержит рабочую локальную реализацию Stage 2 и foundations T2.1/T2.2
из Stage 3. После архитектурной проверки код, контрактные тесты, typecheck,
lint и production builds проходят. Найденные недоделки в документации,
PostCSS lockfile, booking/SEO/smoke coverage, TEST-catalog seed и Windows
Netlify runtime plugin исправлены.

Это **не означает live-релиз**:

- production Netlify по последнему допустимому live-доказательству всё ещё
  показывает Stage 1;
- текущая ветка не отправлялась на GitHub;
- последний manual test-shop preview до остановки вернул HTTP 502;
- исправление plugin сделано локально после этого preview и ещё не deployed,
  поэтому live acceptance текущего дерева отсутствует;
- Railway, Google Calendar и реальный payment provider не активированы.
- Dedicated private Sanity Cloud создан и Studio развёрнута; server viewer
  token для website намеренно отсутствует до явного разрешения владельца.

Никаких GitHub API/fetch/push/PR/issues в этой сессии не было.

## Что построено в Stage 2

### Контент и витрина

- TC.1: реальные owner-supplied фото интегрированы в hero, About,
  service surfaces и семь контекстов `FromNatalyaBlock`.
- TC.2: подтверждённые телефон, email, WhatsApp, social links, HE/RU
  taglines и датированные trust signals проходят через fail-closed config.
- TC.3: HE/RU услуга laser hair removal присутствует в routes, home и
  typed booking boundary.
- Неподтверждённые адрес, часы, цены, claims и permissions не выдуманы.

### Магазин

Локально существуют routes:

- `/[locale]/shop`
- `/[locale]/shop/category/[axis]/[slug]`
- `/[locale]/shop/products/[handle]`
- `/[locale]/shop/cart`
- `/[locale]/shop/checkout`
- `/[locale]/shop/gift-card`
- `/[locale]/shop/thank-you`
- `/api/commerce/checkout`

Реализованы:

- typed Medusa metadata + Sanity `productEnrichment`, join по handle;
- brand/concern category axes и TEST catalog filters;
- product gallery, ILS prices, mobile cart action, FAQ/structured data,
  usage/ingredients/contraindications и related products;
- same-domain mock checkout, cart reconciliation и delivery policy gates;
- TEST Longevity bundle с вычисляемым сравнением цены;
- честный TEST gift-card purchase flow.

Реальная gift-card issuance/redemption/balance/refund lifecycle отсутствует
и не представляется готовой. Реальный payment capture отсутствует.

Публичный commerce gate требует обе переменные:

- `NEXT_PUBLIC_COMMERCE_URL`
- `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`

Mock catalog допустим только в точном local/test/deploy-preview контексте.
Production остаётся fail-closed без server approval и полной двуязычной
операционной политики.

### Medusa

- Medusa v2 backend и Admin находятся в `commerce/apps/backend`.
- Израиль/ILS, mock/system payment boundary, Postgres compose,
  Railway standalone layout и guarded TEST seed реализованы.
- TEST seed запускается только positional token `test-catalog`.
- Production дополнительно требует positional token
  `allow-production-test-catalog`; один token или один env opt-in
  недостаточен.
- Product/category/store collisions проверяются до первой записи.
- Неоднозначный или явно рабочий Store не перезаписывается.
- `DISABLE_MEDUSA_ADMIN=true` даёт отдельный backend-only build.
- Dedicated Railway project/Postgres/domain всё ещё не существуют.

## Что построено в Stage 3

### T2.1

- HE/RU conversion schemas;
- version-bound approvals и deterministic fingerprints;
- consent-bound case/media records;
- PDF byte/hash binding и private-asset descriptors;
- жёсткая граница: PII не попадает в Sanity, URL, browser storage,
  analytics или logs;
- Studio approval/sealing controls.

Реальные private assets и PII не опубликованы.

### T2.2

- `/[locale]/quiz` для HE/RTL и RU/LTR;
- deterministic closed-answer scoring и tie rules;
- browser answers только в памяти;
- approved-target/fingerprint gates;
- точный TEST preview gate;
- production fail-closed;
- нет contact fields, diagnosis, persistence или lead handoff.

### Ещё не реализовано

- T2.3 `LeadStore` / `MessageProvider`;
- T2.4–T2.8 conversion/trust/problem/integration/first-visit work.

Они возвращаются в очередь только после принятого P1/P2 sequencing.

## Booking

- Typed `CalendarProvider`: deterministic mock + Google adapter.
- Asia/Jerusalem slots, free/busy parsing, origin/body guards,
  idempotency fingerprint и double-booking defenses.
- Добавлены regression tests:
  min/max horizon, competing mock booking, idempotency и HE/RU conflict copy.
- Google credentials и real-calendar UAT остаются owner actions.

## Sanity

Principal schemas:

- `siteSettings`
- `service`
- `fromNatalyaBlock`
- `legalPage`
- `certificate`
- `beforeAfterCase`
- `productEnrichment`
- `leadMagnet`
- `quiz`
- `problemSolutionPage`

Dedicated private Sanity project `bvbkguk9` и private dataset `production`
созданы; Studio доступна на `https://natalya-milner.sanity.studio/`.
Least-privilege server viewer token ещё не предоставлен website, поэтому
private reads остаются fail-closed. Real protected content и PII не должны
попадать в public dataset.

## Deployment hygiene

- B1: `netlify.toml` содержит docs-only `build.ignore`; live deploy event
  ещё не проверен.
- B2: локальная Vercel-конфигурация удалена; внешний проект
  `natalya-milner-web` отключён от Git и удалён.
- Windows-only Netlify plugin больше не полагается на отсутствующий
  workspace runtime path. Его embedded cache bundle проверяется реальным
  cache miss/set/get с полностью локальным mock transport.
- Это локальная проверка core runtime. Исправление после HTTP 502 ещё не
  развёрнуто и не считается live-доказательством.
- В guarded ISR/prerender metadata path остаются шесть dynamic imports из
  Next.js. При базовом `NetlifyCacheHandler({})` они не выполняются и не
  влияют на проверенный cache miss/set/get, но этот optional path требует
  отдельной live Lambda acceptance после разрешения внешних действий.
- CI запускает lint, typecheck, booking/SEO/quiz/shop/plugin tests,
  production build и TEST-shop build.
- `scripts/smoke.mjs` проверяет HE/RU routes, WhatsApp markers,
  localized FromNatalya 404 и HE/RU Lighthouse targets.

Все project-specific caches/tooling, ZIP, временные screenshots/logs, Medusa
home и Netlify Deno перенесены в ignored
`D:\Natalya Milner\.local`. Защищённый shared Netlify config на `C:` не
является данными проекта и намеренно не изменялся. Для Windows project shell
добавлен `scripts/Enter-ProjectStorage.ps1`.

## Свежая локальная проверка

### Web

- `npm run lint` — pass.
- `npm run typecheck` — pass.
- `npm run test:booking` — 15/15.
- `npm run test:seo` — 8/8.
- `npm run test:quiz` — 22/22.
- `npm run test:shop` — 35/35.
- `npm run test:netlify-plugin` — pass, включая cache miss/set/get.
- `npm run build` — pass, 47 static/dynamic routes generated.
- Точная Netlify-команда `npm run build -- --webpack` — pass.
- Та же Webpack-сборка в точном deploy-preview TEST context — pass.
- PostCSS resolved tree — только `8.5.19`; старый resolved lock entry
  `8.4.31` удалён.

### Rendered browser, local production build

Chrome, mobile viewport `390×844`:

- `/he`: HTTP 200, `lang=he`, `dir=rtl`, WhatsApp ready;
- `/ru`: HTTP 200, `lang=ru`, `dir=ltr`, WhatsApp ready;
- cookie settings и WhatsApp не перекрываются в обеих локалях;
- горизонтального overflow нет;
- HE/RU unknown routes возвращают HTTP 404 и реально содержат
  `data-from-natalya-placement="notFound"`;
- laser service и disabled shop имеют точные HE/RU/x-default alternates;
- disabled shop остаётся `noindex,nofollow`;
- обычные страницы не дали console/page errors.

Точная deploy-preview Webpack-сборка дополнительно отдала HTTP 200 без
console/page errors для HE/RU shop, TEST product, TEST category и HE quiz;
на всех проверенных routes присутствуют видимый TEST marker и готовый
WhatsApp control.

### Sanity

- approval fingerprints — 3/3.
- `tsc --noEmit` — pass.
- `sanity build` — pass.

### Commerce

- unit tests — 2 suites, 12/12.
- TypeScript — pass.
- Medusa lint — pass.
- backend-only production build — pass.
- полный backend + Admin production build — pass.
- standalone TEST seed artifact и package command создаются build-ом.

### Ограничения проверки

- Полный `npm audit` не выполнялся: registry metadata требует внешнего
  сетевого разрешения. Уязвимое resolved PostCSS dependency устранено и
  проверено через `npm ls postcss --all`.
- Live smoke/Lighthouse не перезапускались: новый deployed SHA отсутствует.
- Railway/Postgres migration/seed integration не запускался: dedicated
  project/database отсутствуют.

## Состояние live

Последнее допустимое live-доказательство:

- production:
  `https://natalya-milner.netlify.app`;
- published app SHA:
  `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`;
- уровень: Stage 1;
- последний manual test-shop preview до остановки вернул HTTP 502;
  последующий локальный plugin fix не deployed и не доказывает live-готовность.

`docs/reports/smoke.md` — исторический failed/non-acceptance отчёт, а не
доказательство текущего локального дерева.

## Действия владельца / блокеры

1. Явно подтвердить разблокировку GitHub до любого GitHub-действия.
2. Выбрать/активировать Railway plan перед B3 и provisioning.
3. Явно разрешить создание least-privilege Sanity viewer token и передачу
   только в dedicated Netlify site.
4. Предоставить Google Calendar credentials и провести UAT.
5. Выбрать payment provider, реальные catalog/policy/legal данные.
6. Выбрать private asset storage, lead store и delivery provider до T2.3.

## Следующий порядок

1. Получить owner confirmation по GitHub и внешним сервисам.
2. Проверить свежий `test-shop` Netlify deploy, затем закрыть live-половины
   B1/B9 и Railway B3 в указанном порядке.
3. Записать fresh deployed smoke/Lighthouse evidence.
4. После локально завершённых P2 и внешних P1 продолжить оставшиеся T2.x.
