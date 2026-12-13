CREATE TABLE IF NOT EXISTS families (
  cnic TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  area TEXT NOT NULL,
  members INTEGER NOT NULL CHECK (members >= 1),
  income INTEGER NOT NULL CHECK (income >= 0),
  status TEXT NOT NULL CHECK (status IN ('eligible', 'review', 'not-eligible')),
  note TEXT NOT NULL DEFAULT '',
  registered_at DATE
);

CREATE TABLE IF NOT EXISTS stock (
  item TEXT PRIMARY KEY,
  amount INTEGER NOT NULL CHECK (amount >= 0)
);

INSERT INTO stock (item, amount)
VALUES ('flour', 0), ('rice', 0), ('sugar', 0), ('oil', 0), ('daal', 0)
ON CONFLICT (item) DO NOTHING;

CREATE TABLE IF NOT EXISTS rations (
  slip TEXT PRIMARY KEY,
  cnic TEXT NOT NULL REFERENCES families (cnic),
  ration_date DATE NOT NULL,
  month TEXT NOT NULL,
  size TEXT NOT NULL CHECK (size IN ('Small', 'Large')),
  flour INTEGER NOT NULL,
  rice INTEGER NOT NULL,
  sugar INTEGER NOT NULL,
  oil INTEGER NOT NULL,
  daal INTEGER NOT NULL,
  UNIQUE (cnic, month)
);

CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  value INTEGER NOT NULL
);

INSERT INTO counters (name, value)
VALUES ('next_slip', 1)
ON CONFLICT (name) DO NOTHING;
