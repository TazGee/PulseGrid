CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(40) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    profile_picture MEDIUMTEXT,
    role ENUM('visitor', 'gamer', 'admin') NOT NULL DEFAULT 'gamer',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role),
    CONSTRAINT chk_users_username_format CHECK (username REGEXP '^[A-Za-z0-9.-]{3,30}$'),
    CONSTRAINT chk_users_name_length CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 2 AND 40),
    CONSTRAINT chk_users_email_format CHECK (email REGEXP '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
    CONSTRAINT chk_users_password_hash_not_empty CHECK (CHAR_LENGTH(TRIM(password_hash)) > 0),
    CONSTRAINT chk_users_is_active CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS games (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL UNIQUE,
    logo MEDIUMTEXT,
    genre VARCHAR(40) NOT NULL,
    max_players INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    CONSTRAINT chk_games_name_length CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 2 AND 60),
    CONSTRAINT chk_games_genre_length CHECK (CHAR_LENGTH(TRIM(genre)) BETWEEN 2 AND 40),
    CONSTRAINT chk_games_max_players CHECK (max_players BETWEEN 1 AND 100)
);

CREATE TABLE IF NOT EXISTS teams (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    tag VARCHAR(6) NOT NULL UNIQUE,
    captain_id INT UNSIGNED NOT NULL,
    logo MEDIUMTEXT,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_tag (tag),
    INDEX idx_captain (captain_id),
    FOREIGN KEY (captain_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_teams_name_length CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 2 AND 80),
    CONSTRAINT chk_teams_tag_format CHECK (tag REGEXP '^[A-Z0-9]{2,6}$')
);

CREATE TABLE IF NOT EXISTS team_members (
    team_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    role ENUM('captain', 'member') NOT NULL DEFAULT 'member',
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (team_id, user_id),
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS team_invitations (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    team_id INT UNSIGNED NOT NULL,
    invited_user_id INT UNSIGNED NOT NULL,
    invited_by_user_id INT UNSIGNED NOT NULL,
    status ENUM('pending', 'accepted', 'rejected') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_at DATETIME NULL,

    INDEX idx_team_invitation_team (team_id),
    INDEX idx_team_invitation_invited_user (invited_user_id),
    INDEX idx_team_invitation_status (status),

    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (invited_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (invited_by_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tournaments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    game_id INT UNSIGNED NOT NULL,
    created_by INT UNSIGNED NOT NULL,
    format ENUM('single_elimination', 'double_elimination', 'round_robin') NOT NULL DEFAULT 'single_elimination',
    max_teams INT UNSIGNED NOT NULL,
    start_date DATETIME NOT NULL,
    registration_deadline DATETIME NOT NULL,
    prize_pool INT UNSIGNED NOT NULL DEFAULT 0,
    status ENUM('draft', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_game (game_id),
    INDEX idx_created_by (created_by),
    INDEX idx_status (status),
    INDEX idx_format (format),
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_tournaments_name_length CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 3 AND 120),
    CONSTRAINT chk_tournaments_max_teams CHECK (max_teams BETWEEN 4 AND 256),
    CONSTRAINT chk_tournaments_elimination_power_of_two CHECK (
        format NOT IN ('single_elimination', 'double_elimination')
        OR (max_teams & (max_teams - 1)) = 0
    ),
    CONSTRAINT chk_tournaments_prize_pool CHECK (prize_pool >= 0),
    CONSTRAINT chk_tournaments_dates CHECK (registration_deadline < start_date)
);

CREATE TABLE IF NOT EXISTS tournament_registrations (
    tournament_id INT UNSIGNED NOT NULL,
    team_id INT UNSIGNED NOT NULL,
    registered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'confirmed', 'disqualified') NOT NULL DEFAULT 'pending',
    seed INT NULL,
    PRIMARY KEY (tournament_id, team_id),
    UNIQUE INDEX idx_team_tournament (team_id, tournament_id),
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    CONSTRAINT chk_registrations_seed CHECK (seed IS NULL OR seed > 0)
);

CREATE TABLE IF NOT EXISTS matches (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tournament_id INT UNSIGNED NOT NULL,
    team1_id INT UNSIGNED NULL,
    team2_id INT UNSIGNED NULL,
    team1_score INT UNSIGNED NULL,
    team2_score INT UNSIGNED NULL,
    winner_team_id INT UNSIGNED NULL,
    status ENUM('scheduled', 'ongoing', 'completed') NOT NULL DEFAULT 'scheduled',
    round INT NOT NULL,
    scheduled_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_tournament (tournament_id),
    INDEX idx_status (status),
    INDEX idx_team1 (team1_id),
    INDEX idx_team2 (team2_id),
    INDEX idx_winner (winner_team_id),

    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (team1_id) REFERENCES teams(id) ON DELETE RESTRICT,
    FOREIGN KEY (team2_id) REFERENCES teams(id) ON DELETE RESTRICT,
    FOREIGN KEY (winner_team_id) REFERENCES teams(id) ON DELETE RESTRICT,

    CONSTRAINT chk_matches_round CHECK (round > 0),
    CONSTRAINT chk_matches_different_teams CHECK (
        team1_id IS NULL OR team2_id IS NULL OR team1_id <> team2_id
    ),
    CONSTRAINT chk_matches_winner_is_participant CHECK (
        winner_team_id IS NULL
        OR winner_team_id = team1_id
        OR winner_team_id = team2_id
    ),
    CONSTRAINT chk_matches_no_draw_result CHECK (
        team1_score IS NULL
        OR team2_score IS NULL
        OR team1_score <> team2_score
    ),
    CONSTRAINT chk_matches_winner_matches_score CHECK (
        winner_team_id IS NULL
        OR team1_score IS NULL
        OR team2_score IS NULL
        OR (team1_score > team2_score AND winner_team_id = team1_id)
        OR (team2_score > team1_score AND winner_team_id = team2_id)
    ),
    CONSTRAINT chk_matches_completed_has_result CHECK (
        status <> 'completed'
        OR (
            team1_score IS NOT NULL
            AND team2_score IS NOT NULL
            AND winner_team_id IS NOT NULL
        )
    )
);

CREATE TABLE IF NOT EXISTS match_players (
    match_id INT UNSIGNED NOT NULL,
    team_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    performance_notes TEXT NULL,
    PRIMARY KEY (match_id, team_id, user_id),
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id, user_id) REFERENCES team_members(team_id, user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_watchlist (
    user_id INT UNSIGNED NOT NULL,
    tournament_id INT UNSIGNED NOT NULL,
    added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, tournament_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INT UNSIGNED NULL,
    description TEXT NULL,
    ip_address VARCHAR(45) NULL,
    status ENUM('success', 'failed') NOT NULL DEFAULT 'success',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_audit_action_not_empty CHECK (CHAR_LENGTH(TRIM(action)) > 0),
    CONSTRAINT chk_audit_entity_type_not_empty CHECK (CHAR_LENGTH(TRIM(entity_type)) > 0)
);