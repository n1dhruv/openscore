begin;

create table openscore_pr_submissions (
  github_pr_id bigint primary key check (github_pr_id > 0),
  github_user_id bigint not null references openscore_users on delete cascade,
  github_login text not null check (github_login ~ '^[A-Za-z0-9-]{1,39}$'),
  pr_url text not null,
  pr_title text not null,
  evidence jsonb not null,
  score jsonb not null,
  status text generated always as (score->>'status') stored not null,
  total_tenths integer generated always as ((score->>'totalTenths')::integer) stored not null,
  updated_at timestamptz not null default now(),
  check ((evidence->>'contributorId')::bigint is not distinct from github_user_id),
  check ((evidence#>>'{pr,authorId}')::bigint is not distinct from github_user_id),
  check ((score->>'prId')::bigint is not distinct from github_pr_id),
  check (
    (status = 'scored' and total_tenths between 40 and 100)
    or (status in ('pending', 'rejected') and total_tenths = 0)
  )
);

create index openscore_pr_submissions_user_updated
  on openscore_pr_submissions (github_user_id, updated_at desc);

commit;
