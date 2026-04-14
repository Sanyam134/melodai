exports.up = knex => knex.schema
  .createTable('users', t => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.string('email').unique().notNullable();
    t.string('password_hash').notNullable();
    t.string('display_name');
    t.timestamps(true, true);
  })
  .createTable('moods', t => {
    t.increments('id');
    t.string('name').unique();
    t.string('color');
  })
  .createTable('songs', t => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('user_id').references('users.id').onDelete('CASCADE');
    t.string('title');
    t.integer('mood_id').references('moods.id');
    t.integer('bpm').defaultTo(120);
    t.string('scale').defaultTo('major');
    t.jsonb('sequence').defaultTo('[]');
    t.timestamps(true, true);
  })
  .createTable('lyrics', t => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    t.uuid('song_id').references('songs.id').onDelete('CASCADE');
    t.text('content');
    t.string('situation');
    t.boolean('is_ai_generated').defaultTo(true);
    t.timestamps(true, true);
  });

exports.down = knex => knex.schema
  .dropTableIfExists('lyrics')
  .dropTableIfExists('songs')
  .dropTableIfExists('moods')
  .dropTableIfExists('users');
