# STAGE2-3-STATUS — честный снимок локальной ветки

Status: locally stable; isolated TEST release accepted; production unchanged
Date: 2026-07-19
Branch: `codex/stage3-conversion-foundation`
Stabilization baseline: `e9880dd` (`Stabilize Stage 2 storefront and deployment`)

## Краткий итог

Ветка содержит рабочую локальную реализацию Stage 2 и foundations T2.1/T2.2
из Stage 3. После архитектурной проверки код, контрактные тесты, typecheck,
lint и production builds проходят. Найденные недоделки в документации,
PostCSS lockfile, booking/SEO/smoke coverage, TEST-catalog seed и Windows
Netlify runtime plugin исправлены.

Это **не означает production-релиз**:

- production Netlify по последнему допустимому live-доказательству всё ещё
  показывает Stage 1;
- текущая ветка не отправлялась на GitHub;
- текущий manual `test-shop` deploy прошёл live acceptance: 42/42 HE/RU
  feature routes и 20/20 визуальных сценариев;
- TEST alias не является production и не принимает реальные платежи;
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

- B1: `netlify.toml` содержит docs-only `build.ignore`; обычный live TEST build
  принят, но отдельный docs-only skip event ещё не проверен.
- B2: локальная Vercel-конфигурация удалена; внешний проект
  `natalya-milner-web` отключён от Git и удалён.
- Windows-only Netlify plugin больше не полагается на отсутствующий
  workspace runtime path. Его embedded cache bundle проверяется реальным
  cache miss/set/get с полностью локальным mock transport.
- Исправление после HTTP 502 развёрнуто на изолированный TEST alias. Runtime,
  Next function и optional dynamic-import path возвращают HTTP 200 на текущем
  deploy и считаются live TEST-доказательством.
- Guarded ISR/prerender metadata path с шестью dynamic imports из Next.js
  принят на текущем live TEST Lambda. Базовый cache miss/set/get дополнительно
  остаётся покрыт локальным contract test.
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

### Live TEST alias

- URL: `https://test-shop--natalya-milner.netlify.app`.
- Immutable URL:
  `https://6a5cd67c13e70a88cebf2541--natalya-milner.netlify.app`.
- Deploy ID: `6a5cd67c13e70a88cebf2541`.
- Source commit: `cb9d76a1001458c1a9d5c31a4eb0eeee2c211086`.
- 42/42 HE/RU quiz/shop/category/product/cart/checkout routes: HTTP 200,
  WhatsApp ready.
- 20/20 desktop/mobile screenshots: correct RTL/LTR, no page or console
  errors, no horizontal overflow.
- 4/4 TEST Lighthouse category/product mobile medians: LCP `< 2.5s`,
  accessibility 100.
- All catalog, price, checkout and quiz content is visibly TEST-only.

Netlify's public deploy-list endpoint does not expose this manual alias as a
Git-backed preview, so it cannot independently attest the commit SHA. The
exact local commit, immutable deploy ID and build log form the traceability
record.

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
- Live route smoke and visual QA were rerun on the TEST alias. Lighthouse
  12.8.2 ran three cold mobile processes per TEST category/product route;
  all four medians pass LCP `< 2.5s` and accessibility is 100.
- Railway/Postgres migration/seed integration не запускался: dedicated
  project/database отсутствуют.

## Состояние live

Последнее допустимое live-доказательство:

- production:
  `https://natalya-milner.netlify.app`;
- published app SHA:
  `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`;
- уровень: Stage 1;
- TEST review:
  `https://test-shop--natalya-milner.netlify.app`;
- TEST deploy/source:
  `6a5cd67c13e70a88cebf2541` /
  `cb9d76a1001458c1a9d5c31a4eb0eeee2c211086`;
- TEST live acceptance: 42/42 route smoke and 20/20 visual QA pass.

`docs/reports/smoke.md` честно разделяет устаревший production и принятый
TEST preview. TEST Lighthouse прошёл; production Lighthouse явно заблокирован
устаревшими Stage 1 routes/markers и не выдаётся за измеренный.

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
2. Получить Railway plan confirmation и только затем создать dedicated
   Medusa/Postgres project.
3. После восстановления GitHub проверить отдельный docs-only Netlify skip
   event; TEST Lighthouse medians уже закрыты.
4. После просмотра TEST alias отдельно решить, продвигать ли новый storefront
   в production. Реальный магазин остаётся закрыт до catalog/payment/policy
   approval.
5. После локально завершённых P2 и внешних P1 продолжить оставшиеся T2.x.
