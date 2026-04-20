CREATE TABLE IF NOT EXISTS decisions (
    id              TEXT PRIMARY KEY,
    created_at      INTEGER NOT NULL,
    title           TEXT NOT NULL,
    raw_input       TEXT NOT NULL,
    domain          TEXT,
    status          TEXT NOT NULL DEFAULT 'active',
    synthesis       TEXT,
    final_choice    TEXT,
    final_choice_at INTEGER
);

CREATE TABLE IF NOT EXISTS sub_questions (
    id            TEXT PRIMARY KEY,
    decision_id   TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    position      INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    rationale     TEXT,
    answer_text   TEXT,
    answered_at   INTEGER
);

CREATE TABLE IF NOT EXISTS outcomes (
    id            TEXT PRIMARY KEY,
    decision_id   TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    recorded_at   INTEGER NOT NULL,
    satisfaction  INTEGER NOT NULL,
    outcome_notes TEXT,
    regret        INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS schemas (
    id           TEXT PRIMARY KEY,
    label        TEXT NOT NULL UNIQUE,
    created_at   INTEGER NOT NULL,
    last_seen_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS decision_schemas (
    decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    schema_id   TEXT NOT NULL REFERENCES schemas(id) ON DELETE CASCADE,
    PRIMARY KEY (decision_id, schema_id)
);

CREATE INDEX IF NOT EXISTS idx_decisions_domain  ON decisions(domain);
CREATE INDEX IF NOT EXISTS idx_decisions_status  ON decisions(status);
CREATE INDEX IF NOT EXISTS idx_outcomes_regret   ON outcomes(regret);
CREATE INDEX IF NOT EXISTS idx_decisions_created ON decisions(created_at DESC);
