create table if not exists drawings (
    id bigserial primary key,
    image_data text not null,
    width integer not null,
    height integer not null,
    author_name text not null default 'Anônimo',
    created_at timestamptz not null default now()
)
