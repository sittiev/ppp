create unlogged table if not exists game_covers (
    slug text primary key,
    source_url text not null,
    content_type text not null,
    image_data text not null,
    fetched_at timestamptz not null default now(),
    expires_at timestamptz not null
);
