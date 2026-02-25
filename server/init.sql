-- Core Identities
CREATE TABLE IF NOT EXISTS employees (
    associate_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    designation VARCHAR(255),
    department VARCHAR(255),
    unit VARCHAR(255)
);

-- Assessment Header
CREATE TABLE IF NOT EXISTS assessments (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    assessor_id VARCHAR(50),
    assessor_name VARCHAR(255),
    employee_id VARCHAR(50) REFERENCES employees(associate_id),
    timestamp BIGINT NOT NULL
);

-- Assessment Scores 
-- (Granular breakdown per section/question to enable deep modular reporting)
CREATE TABLE IF NOT EXISTS assessment_scores (
    id SERIAL PRIMARY KEY,
    assessment_id VARCHAR(50) REFERENCES assessments(id) ON DELETE CASCADE,
    section_id INTEGER NOT NULL,
    question_index INTEGER NOT NULL,
    score INTEGER NOT NULL
);

-- Calculated Results 
-- (Cached outputs for rapid dashboard loading without iterating score rows)
CREATE TABLE IF NOT EXISTS assessment_results (
    assessment_id VARCHAR(50) PRIMARY KEY REFERENCES assessments(id) ON DELETE CASCADE,
    competency_score INTEGER,
    performance_score INTEGER,
    potential_score INTEGER,
    total_score INTEGER,
    is_hipo BOOLEAN
);

-- Comparative Groupings
CREATE TABLE IF NOT EXISTS comparative_assessments (
    id VARCHAR(50) PRIMARY KEY,
    assessor_id VARCHAR(50),
    assessor_name VARCHAR(255),
    timestamp BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS comparative_rankings (
    id SERIAL PRIMARY KEY,
    comparative_id VARCHAR(50) REFERENCES comparative_assessments(id) ON DELETE CASCADE,
    section_id INTEGER NOT NULL,
    rank_position INTEGER NOT NULL,
    employee_id VARCHAR(50)
);
