begin;

create table openscore_users (
  github_user_id bigint primary key check (github_user_id > 0),
  contributor_role text check (contributor_role in (
    'student', 'working-professional', 'educator-researcher', 'independent-contributor', 'other'
  )),
  skill_level text check (skill_level in ('beginner', 'intermediate', 'pro', 'elite')),
  check ((contributor_role is null) = (skill_level is null))
);

create table openscore_sessions (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  github_user_id bigint not null references openscore_users on delete cascade,
  encrypted_github_token text not null,
  expires_at timestamptz not null
);

create index openscore_sessions_user_expiry on openscore_sessions (github_user_id, expires_at);
create index openscore_sessions_expiry on openscore_sessions (expires_at);

commit;
