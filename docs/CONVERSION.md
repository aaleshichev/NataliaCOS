# Conversion content contract

Этот документ фиксирует безопасный контракт для задач T2.1–T2.8. Он не
разрешает публикацию реального контента, сбор лидов или отправку сообщений:
для этого по-прежнему нужны подтверждения из `NEXT_TASK.md`.

## Где какие данные живут

| Данные                          | Хранилище                                               | Правило                                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Публичные тексты и конфигурация | единый dedicated **private** dataset Sanity для проекта | В браузер попадает только серверная проекция одобренных полей; один dataset сохраняет целостность Sanity references между services и conversion-документами. |
| Контакты и согласия посетителей | будущий `LeadStore`                                     | Никогда не Sanity, URL, localStorage, analytics или application logs.                                                                                        |
| Оригиналы «до/после»            | будущий private asset provider                          | Sanity хранит только неприватный opaque key, SHA-256, размеры и alt; не URL и не сам файл.                                                                   |
| PDF лид-магнита                 | будущий private asset provider                          | Sanity хранит только opaque key, имя, MIME, SHA-256 и размер; выдача только через серверный signed/proxy flow.                                               |
| Доказательство согласия клиента | выбранная владельцем приватная система                  | В Sanity допустим только неприватный opaque reference и хеши именно тех двух файлов, на которые дано согласие.                                               |
| Provider credentials / API keys | server-only environment                                 | Никогда не Sanity и не переменные с `NEXT_PUBLIC_`.                                                                                                          |

Стандартные Sanity image/file assets для защищённых PDF и клиентских
«до/после» запрещены: обычные asset-файлы доступны без авторизации даже при
private dataset. Private dataset защищает документы, но не является private
file storage. Реального asset provider принципал ещё не выбрал, поэтому схемы
T2.1 остаются provider-neutral и не содержат внешних URL.

Private dataset обязателен перед загрузкой реальных workflow-полей:
`internalTitle`, статусы и approval references не являются публичным контентом.
На бесплатном/public dataset разрешены только очевидные TEST-записи без
реальных файлов, PII и внутренних ссылок на согласие. На trial нельзя загружать
реальные непубличные данные: после окончания trial Sanity может вернуть dataset
в public visibility.

В T2.1 raw Sanity client намеренно не добавляется. Будущие T2.2/T2.4/T2.5
repositories обязаны:

- импортировать `server-only` и использовать только `SANITY_SERVER_PROJECT_ID`,
  `SANITY_SERVER_DATASET`, `SANITY_SERVER_API_VERSION` и
  `SANITY_SERVER_READ_TOKEN` с минимальной viewer-ролью;
- не экспортировать `SanityClient`, generic query или storage descriptors;
- экспортировать только typed approved-only loaders с фиксированной GROQ-
  проекцией публичных полей;
- выполнять consent-sensitive чтения динамически с `cache: "no-store"` и без
  Full Route/Data Cache; withdrawal дополнительно запускает явную purge/
  revalidation процедуру;
- оставлять contact/PDF delivery routes `503`/fail-closed, пока отдельные
  readiness gates LeadStore, private storage, delivery и legal consent не
  подтверждены. T2.2 без контактов может показывать только полностью
  одобренный quiz snapshot из dedicated private dataset и отдельно проверенные
  текущие цели; недоступная lead-magnet цель остаётся fail-closed до T2.3.
  Одного наличия Sanity env недостаточно для go-live.

## Публикация не равна одобрению

Кнопка Publish в Studio только создаёт published-документ. Каждый storefront
loader T2.2/T2.4/T2.5 обязан повторно проверять все условия во время чтения:

- `lifecycle == "approved"`;
- все owner/privacy/medical/legal readiness flags для данного типа, причём
  companion `*ApprovalVersion` каждого reviewer совпадает с текущим
  `contentVersion`;
- `contentVersion == approvedContentVersion`;
- `approvedContentFingerprint` совпадает с заново вычисленным SHA-256
  allowlist-проекции публичных полей;
- для кейса — действующее website consent и совпадение SHA-256 обеих парных
  media descriptors с хешами, указанными в consent record;
- для PDF — совпадение текущего SHA-256 с одобренным PDF SHA-256 и полностью
  одобренный delivery setup;
- каждую ссылку после dereference: lead magnet всё ещё approved, а case всё
  ещё approved и его consent не withdrawn.

`options.filter` у reference-поля — только помощь редактору, не security gate.
Sanity schema validation также выполняется на стороне Studio и может быть
обойдена импортом/API. Поэтому будущие mutation/import scripts должны
валидировать тот же контракт серверно и работать с least-privilege tokens.

`contentVersion` увеличивается при любом изменении публичного текста,
маршрутизации, relations, PDF или парных media descriptors. После изменения
редактор возвращает lifecycle в `review`, снимает readiness flags и обновляет
версию каждого reviewer только после нового review. Старый boolean-флаг без
matching approval version не считается согласием. Затем отдельное Studio-
действие `Seal reviewed snapshot` записывает read-only `approvedContentVersion`
и SHA-256 точного набора публичных и approval-critical полей. Если fingerprint
изменился, действие требует сначала увеличить `contentVersion`; затем оно
требует новые matching reviewer versions. Любое последующее изменение
автоматически даёт fingerprint mismatch и блокирует approved-состояние. Для
кейса fingerprint включает также critical consent record, а хеши файлов
дополнительно привязывают согласие к конкретным бинарным файлам, а не к
изменяемому названию.

`service` — такая же управляемая публичная модель: conversion-документы могут
ссылаться только на service с approved lifecycle, matching version/fingerprint
и owner/medical/legal flags. Иначе медицинский текст услуги мог бы измениться
под уже одобренным результатом квиза или problem page.

## Квиз

- Только 5–7 закрытых single-choice вопросов; free text отсутствует.
- Вопросы не запрашивают диагноз, анамнез, контакты или медицинские сведения.
- Результат ведёт минимум к одной безопасной цели: `service`, approved
  `leadMagnet` или существующие Medusa handles. Произвольные URL запрещены.
- Победитель определяется суммой баллов; при равенстве побеждает уникальный
  меньший `priority`. Результат — образовательная ориентация, не диагноз.
- Ответы можно обработать в памяти текущего запроса/страницы, но полная
  комбинация ответов не сохраняется и не отправляется в analytics.

## Lead magnet

Согласие на обработку контакта ради выдачи PDF и отдельное marketing consent —
два разных, по умолчанию выключенных выбора. Welcome-последовательность из
3–4 сообщений считается маркетингом и отправляется только при отдельном
marketing opt-in. Сам запрос PDF не означает согласие на рассылку.

Production endpoint остаётся `503`/fail-closed, пока принципал не утвердит:

1. `LeadStore`, срок хранения и удаление;
2. private asset provider и signed/proxy delivery PDF;
3. email/WhatsApp provider и проверенный unsubscribe/stop flow;
4. юридически одобренные HE/RU consent copy.

## Before / after

До подтверждённого website consent нельзя добавлять media descriptors в
публичную CMS-модель. Private provider может принять исходники для внутреннего
review, но в Sanity попадают descriptor и alt только после согласия на точные
SHA-256 пары. Наличие файлов, визит в клинику или публикация в соцсетях не
являются согласием для сайта.

При `withdrawn` storefront немедленно исключает кейс, server delivery
отзывает доступ, application cache очищается, а владелец выполняет deletion
policy в private provider. Ни текст, ни internal fields, ни storage keys не
должны содержать имя, контакт или медицинскую историю клиента.

## Problem pages и связанные документы

Медицинский текст остаётся образовательным и noindex до owner, professional
medical и legal approval. Products, cases и `FromNatalyaBlock` не выдумываются:
если честной связи нет, редактор ставит соответствующий `not applicable` / `not
available` флаг. Storefront показывает только реально существующие и всё ещё
одобренные targets; исчезнувшая relation даёт честное пустое состояние.

## Технические основания

- [Sanity: Keeping your data safe](https://www.sanity.io/docs/content-lake/keeping-your-data-safe) — private dataset требует auth, но обычные asset-файлы не приватны; server token нельзя отдавать браузеру.
- [Sanity: Importing data](https://www.sanity.io/docs/content-lake/importing-data) — Studio schema validation не применяется к import/API mutations.
- [Sanity: Datasets](https://www.sanity.io/docs/content-lake/datasets) — private dataset и поведение trial visibility.
- [Sanity: Document actions](https://www.sanity.io/docs/studio/document-actions) — отдельное Studio-действие для sealing reviewed snapshot.
