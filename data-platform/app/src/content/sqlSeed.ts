export const seedSql = `
CREATE TABLE users (
  id          int PRIMARY KEY,
  created_at  timestamptz NOT NULL,
  country     text NOT NULL,
  risk_level  text NOT NULL CHECK (risk_level IN ('low', 'medium', 'high'))
);

CREATE TABLE accounts (
  id         int PRIMARY KEY,
  user_id    int NOT NULL REFERENCES users(id),
  currency   text NOT NULL,
  opened_at  timestamptz NOT NULL
);

CREATE TABLE instruments (
  id        int PRIMARY KEY,
  symbol    text NOT NULL UNIQUE,
  kind      text NOT NULL CHECK (kind IN ('stock', 'etf', 'crypto')),
  exchange  text NOT NULL,
  currency  text NOT NULL
);

CREATE TABLE trades (
  id               bigint PRIMARY KEY,
  account_id       int NOT NULL REFERENCES accounts(id),
  instrument_id    int NOT NULL REFERENCES instruments(id),
  side             text NOT NULL CHECK (side IN ('buy', 'sell')),
  qty              numeric(18, 4) NOT NULL CHECK (qty > 0),
  price            numeric(18, 4) NOT NULL CHECK (price > 0),
  executed_at      timestamptz NOT NULL,
  idempotency_key  text NOT NULL
);

CREATE TABLE deposits (
  id          int PRIMARY KEY,
  account_id  int NOT NULL REFERENCES accounts(id),
  amount      numeric(18, 2) NOT NULL,
  status      text NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
  created_at  timestamptz NOT NULL
);

CREATE TABLE price_ticks (
  instrument_id  int NOT NULL REFERENCES instruments(id),
  ts             timestamptz NOT NULL,
  price          numeric(18, 4) NOT NULL,
  PRIMARY KEY (instrument_id, ts)
);

CREATE TABLE app_events (
  id          bigint PRIMARY KEY,
  user_id     int NOT NULL REFERENCES users(id),
  event_type  text NOT NULL,
  ts          timestamptz NOT NULL,
  payload     jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE outbox (
  id              bigint PRIMARY KEY,
  aggregate_type  text NOT NULL,
  aggregate_id    text NOT NULL,
  type            text NOT NULL,
  payload         jsonb NOT NULL,
  created_at      timestamptz NOT NULL,
  published_at    timestamptz
);

INSERT INTO users
SELECT i,
       timestamptz '2026-01-01 09:00+03' + (i * 37 % 300) * interval '1 day' + (i * 13 % 600) * interval '1 minute',
       (ARRAY['TR', 'TR', 'TR', 'DE', 'GB', 'NL'])[1 + i % 6],
       (ARRAY['low', 'medium', 'medium', 'high'])[1 + i * 7 % 4]
FROM generate_series(1, 400) AS i;

INSERT INTO accounts
SELECT i, i, 'TRY', (SELECT created_at FROM users u WHERE u.id = i) + interval '1 hour'
FROM generate_series(1, 400) AS i;
INSERT INTO accounts
SELECT 1000 + i, i, 'USD', (SELECT created_at FROM users u WHERE u.id = i) + (i % 40) * interval '1 day'
FROM generate_series(1, 400) AS i
WHERE i % 3 = 0;

INSERT INTO instruments VALUES
  (1, 'THYAO', 'stock', 'BIST', 'TRY'),
  (2, 'ASELS', 'stock', 'BIST', 'TRY'),
  (3, 'GARAN', 'stock', 'BIST', 'TRY'),
  (4, 'BIMAS', 'stock', 'BIST', 'TRY'),
  (5, 'AAPL', 'stock', 'NASDAQ', 'USD'),
  (6, 'NVDA', 'stock', 'NASDAQ', 'USD'),
  (7, 'TSLA', 'stock', 'NASDAQ', 'USD'),
  (8, 'SPY', 'etf', 'NYSE', 'USD'),
  (9, 'QQQ', 'etf', 'NASDAQ', 'USD'),
  (10, 'BTC', 'crypto', 'CRYPTO', 'USD'),
  (11, 'ETH', 'crypto', 'CRYPTO', 'USD'),
  (12, 'KCHOL', 'stock', 'BIST', 'TRY');

INSERT INTO price_ticks
SELECT ins.id,
       timestamptz '2026-11-02 10:00+03' + d * interval '1 day',
       round((ARRAY[290, 62, 120, 510, 228, 182, 340, 610, 520, 91000, 3300, 180])[ins.id]
             * (1 + ((d * 7 + ins.id * 3) % 21 - 10) / 200.0), 4)
FROM instruments ins, generate_series(0, 29) AS d;

INSERT INTO trades
SELECT i,
       CASE WHEN i % 5 = 0 THEN 1000 + (i * 3 % 131 + 1) * 3 WHEN i % 4 = 0 THEN 1 + (i / 4) % 10 ELSE 1 + (i * 7919 % 400) END,
       CASE WHEN i % 5 = 0 THEN 5 + (i / 5) % 7 WHEN i % 7 = 0 THEN 12 ELSE 1 + (i * 31 % 4) END,
       CASE WHEN i * 17 % 10 < 6 THEN 'buy' ELSE 'sell' END,
       1 + (i * 13 % 50),
       1,
       timestamptz '2026-11-02 10:00+03' + (i * 53 % 30) * interval '1 day' + (i * 97 % 480) * interval '1 minute',
       'trd-' || i
FROM generate_series(1, 3000) AS i;

UPDATE trades t
SET price = round(p.price * (1 + ((t.id % 9) - 4) / 1000.0), 4)
FROM price_ticks p
WHERE p.instrument_id = t.instrument_id
  AND p.ts = date_trunc('day', t.executed_at AT TIME ZONE 'Europe/Istanbul') AT TIME ZONE 'Europe/Istanbul' + interval '10 hours';

INSERT INTO trades
SELECT 100000 + id, account_id, instrument_id, side, qty, price, executed_at + interval '2 seconds', idempotency_key
FROM trades
WHERE id % 97 = 0;

INSERT INTO deposits
SELECT i,
       CASE WHEN i % 3 = 0 THEN 1 + (i / 3) % 10 ELSE 1 + (i * 271 % 400) END,
       (ARRAY[500, 1000, 2500, 5000, 10000, 250])[1 + i % 6],
       CASE WHEN i % 23 = 0 THEN 'failed' WHEN i % 31 = 0 THEN 'pending' ELSE 'completed' END,
       timestamptz '2026-01-05 12:00+03' + (i * 29 % 330) * interval '1 day'
FROM generate_series(1, 1200) AS i;

INSERT INTO app_events
SELECT i,
       1 + (i % 60),
       CASE
         WHEN (i / 60 + i) % 6 IN (1, 2) AND (1 + i % 60) % 5 = 0 THEN 'view_news'
         WHEN (i / 60 + i) % 6 = 5 AND (1 + i % 60) % 3 = 0 THEN 'cancel_order'
         ELSE (ARRAY['app_open', 'view_instrument', 'view_instrument', 'add_to_watchlist', 'start_order', 'submit_order'])[1 + (i / 60 + i) % 6]
       END,
       timestamptz '2026-12-01 08:00+03'
         + ((i / 60) * 4 + (i % 60) % 3) * interval '1 minute'
         + ((i / 60) / 8) * interval '50 minutes',
       jsonb_build_object('instrument', (ARRAY['THYAO', 'AAPL', 'BTC', 'SPY'])[1 + i % 4], 'platform', (ARRAY['ios', 'android', 'web'])[1 + (i / 7) % 3])
FROM generate_series(1, 1500) AS i;

INSERT INTO outbox
SELECT i, 'order', 'ord-' || (i / 2 + 1),
       CASE WHEN i % 2 = 1 THEN 'OrderCreated' ELSE 'OrderFilled' END,
       jsonb_build_object('order_id', 'ord-' || (i / 2 + 1), 'qty', 1 + i % 9),
       timestamptz '2026-12-10 09:00+03' + i * interval '7 seconds',
       CASE WHEN i <= 180 THEN timestamptz '2026-12-10 09:00+03' + i * interval '7 seconds' + (i % 5 + 1) * interval '1 second' END
FROM generate_series(1, 200) AS i;

CREATE INDEX trades_account_time ON trades (account_id, executed_at);
CREATE INDEX outbox_unpublished ON outbox (id) WHERE published_at IS NULL;
ANALYZE;
`

export const schemaSummary = `users(id, created_at, country, risk_level)
accounts(id, user_id → users, currency 'TRY'|'USD', opened_at)
instruments(id, symbol, kind 'stock'|'etf'|'crypto', exchange, currency)
trades(id, account_id → accounts, instrument_id → instruments, side 'buy'|'sell', qty, price, executed_at, idempotency_key)
deposits(id, account_id → accounts, amount, status 'pending'|'completed'|'failed', created_at)
price_ticks(instrument_id, ts, price)  -- one daily close per instrument, 2026-11-02 .. 2026-12-01
app_events(id, user_id, event_type, ts, payload jsonb)
outbox(id, aggregate_type, aggregate_id, type, payload jsonb, created_at, published_at)
Indexes: trades(account_id, executed_at), outbox(id) WHERE published_at IS NULL`
