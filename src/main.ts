import ddl from './create-tables.sql?raw';
import db from './model/connection.ts';
import PlayerController from "./controller/player-controller.ts";

await db().exec(ddl);

// display PlayerController first since it contains the login page
new PlayerController();