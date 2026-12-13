import * as migration_20261213_205246_init from './20261213_205246_init';

export const migrations = [
  {
    up: migration_20261213_205246_init.up,
    down: migration_20261213_205246_init.down,
    name: '20261213_205246_init'
  },
];
