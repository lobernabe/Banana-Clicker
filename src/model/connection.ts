import { PGlite } from '@electric-sql/pglite';
import ddl from '../create-tables.sql?raw'

let src = import.meta.env.VITE_DATABASE_URL;
console.log(`Using ${src} for database URL`);

const storageType = src || 'idb://phase-2-implementation';
const pgliteDb = await PGlite.create(storageType)

if (src == 'memory://') {
    // we're going to load the DDL here, we're doing tests.
    db().exec(ddl)
}

export default function db() {
    return pgliteDb;
}
