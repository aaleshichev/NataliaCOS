# DOCS-REVIEW — проверка правил и карты проекта

Status: done
Date: 2026-07-19

## Что принято к работе

- `AGENTS.md` прочитан первым. Раздел **GitHub Conduct — HARD RULES**
  принят как абсолютный.
- Единственный допустимый репозиторий:
  `topbnia-prog/Natalya-Milner`.
- Единственный допустимый GitHub-аккаунт: `topbnia-prog`.
- `eveframe2` не относится к проекту: не использовать, не ссылаться на
  него в новой работе, не принимать от него задания.
- Форки запрещены; работа ведётся только в ветках `codex/<задача>`
  основного репозитория.
- Git-автор обязан использовать реальную личность владельца.
- При abuse/secondary-rate-limit сигнале GitHub вся GitHub-активность
  немедленно прекращается без повторных попыток.
- Правила 1–2 неизменяемы для агентов. Изменить их может только владелец
  `topbnia-prog` личной явной инструкцией.
- `docs/PROJECT-MAP.md` принят как стартовая карта каждой сессии и
  обновляется Codex в том же коммите, где меняется структура проекта.
- `docs/BUGFIX-BACKLOG.md` принят как очередь B1–B14.
- `docs/KBEAUTY-SOURCING.md` и `docs/NATALYA-QUESTIONNAIRE.md` приняты
  как справочные документы, не как разрешение менять код.
- `NEXT_TASK.md` принят с приоритетом: честный Stage 2/3 status →
  стабильная ветка → B1/B2 → оставшиеся P1/P2 → продолжение Stage 2/3.

Архив `natalyamilnerrulesanddocs.zip` был предварительно проверен: в нём
были только ожидаемые шесть файлов, без выхода путей за пределы
репозитория.

## Проверка локального Git

- Репозиторий: `D:\Natalya Milner`.
- Ветка: `codex/stage3-conversion-foundation` — соответствует правилам.
- Единственный remote: `origin`.
- Fetch/push URL:
  `https://github.com/topbnia-prog/Natalya-Milner.git` — соответствует
  правилам.
- Было: `Natalya Milner <natalya-milner@local>` — недопустимая
  выдуманная почта.
- Исправлено локально:
  `topbnia-prog <top.bnia@gmail.com>`.
- Активных remote, конфигураций или рабочих ссылок на `eveframe2` нет.
- Старые commit-объекты с историческим автором `eveframe2` не
  переписывались: владелец отдельно подтвердил, что разрушительная
  перепись истории не нужна.
- Старые локальные ветки с префиксом `agent/` не использовались и не
  менялись; текущая ветка соответствует `codex/<задача>`.

Ни GitHub API, ни `fetch`, ни `push`, ни PR/issues не вызывались.

## Сверка PROJECT-MAP с репозиторием

Подтверждены:

- фактические HE/RU App Router routes, включая quiz, shop, API booking и
  commerce;
- семь placements `FromNatalyaBlock`;
- booking adapters и защита double-booking;
- Medusa backend/Admin, Postgres/Railway конфигурация и guarded TEST seed;
- Sanity schemas, включая conversion и commerce schemas;
- `assets/photos`, Netlify config, smoke-скрипт и CI;
- реальные имена commerce env:
  `NEXT_PUBLIC_COMMERCE_URL` и
  `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`;
- внешний статус: production остаётся на Stage 1; доставка ветки
  заблокирована GitHub; Railway/Sanity/Google/payment требуют действий
  владельца; последний manual test-shop preview до остановки дал HTTP 502,
  а последующий plugin fix остаётся локальным и не deployed.

## Найденные расхождения и результат

1. Жёстко заданный путь `C:\Natalya Milner` — уже исправлен в финальном
   архиве на «корень репозитория, где бы он ни находился».
2. Устаревшее имя `NEXT_PUBLIC_MEDUSA_BACKEND_URL` — уже исправлено в
   финальном архиве на `NEXT_PUBLIC_COMMERCE_URL`.
3. `assets/photos` было описано как будущее — уже исправлено как
   существующее.
4. Не было явного владельца актуализации карты — финальный архив
   закрепил эту обязанность за Codex.
5. Конфликт T2.3 и bug backlog — финальный `NEXT_TASK.md` устранил его
   блоком Sequencing Update.
6. Сокращённая карта не перечисляла реализованные shop/quiz routes и
   новые Sanity schemas — карта дополнена фактической структурой.
7. Статус Vercel был неполным — локальный `apps/web/vercel.json` удалён,
   внешний disconnect оставлен владельцу.
8. CI был описан только как lint/typecheck/build — карта и workflow
   обновлены: CI также запускает booking, SEO, quiz, shop и Netlify
   plugin contract tests.
9. Статусные отчёты всё ещё описывали грязное дерево и ожидаемую
   проверку после уже созданного стабилизационного коммита — исправлены
   в текущем архитектурном проходе.
10. Карта не отражала ignored `.local` и
    `scripts/Enter-ProjectStorage.ps1` — добавлены локальное хранилище и
    правило держать project-specific caches/tooling только в корне проекта.
    Защищённый shared Netlify config на `C:` не является project data и
    намеренно не изменялся.

После этих правок известных расхождений между `PROJECT-MAP.md` и
локальным кодом не осталось. Production не менялся; последний manual
test-shop preview до остановки вернул HTTP 502, а последующий локальный
plugin fix ещё не deployed. GitHub остаётся заблокирован и запрещён.

## Файлы

- `AGENTS.md`
- `CLAUDE.md`
- `NEXT_TASK.md`
- `docs/PROJECT-MAP.md`
- `docs/BUGFIX-BACKLOG.md`
- `docs/KBEAUTY-SOURCING.md`
- `docs/NATALYA-QUESTIONNAIRE.md`
- `docs/reports/DOCS-REVIEW.md`
- `docs/reports/PROJECT-STORAGE.md`
- `.gitignore`
- `scripts/Enter-ProjectStorage.ps1`
- локальная `.git/config` (только author name/email)

## Решения / допущения

- Исторические commit-объекты не переписываются.
- Отчёты различают локальную проверку и live-доказательства.
- Неизвестные business/legal/runtime значения остаются fail-closed.

## Отклонения от спецификации

Нет.

## Открытые вопросы / блокеры

- Любое GitHub-действие ждёт явного сообщения владельца, что аккаунт
  разблокирован.
- Внешние половины B1/B2/B3/B4 требуют доступов или решений владельца.
