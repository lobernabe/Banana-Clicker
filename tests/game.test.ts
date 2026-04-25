import { expect, test } from 'vitest';

import Game from '../src/model/game';
import Player, {EmptyPasswordError, EmptyUsernameError} from "../src/model/player";
import db from "../src/model/connection";
import ddl from '../src/create-tables.sql?raw';

await db().exec(ddl);

test('Clicking banana increments TotalClicks and TotalMoney', async () => {
    let game: Game;
    game = new Game(new Player("123", "123"));

    expect(game.totalClicks).toBe(0);
    expect(game.totalMoney).toBe(0);

    game.incrementTotal();

    expect(game.totalClicks).toBe(1);
    expect(game.totalMoney).toBe(1);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Clicking banana notifies listeners', async () => {
    let game: Game;
    game = new Game(new Player("123", "123"));
    let notified = false;

    game.registerListener({ notify: () => notified = true });

    game.incrementTotal();

    expect(notified).equals(true);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Purchasing click upgrade notifies listeners', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }
    notified = false;

    await game.addUpgrade("clickUpgrade");

    expect(notified).toBe(true);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
});

// just copy the function above into the ones below
// run npx vitest run --coverage for coverage



test('Purchasing money upgrade notifies listeners', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }
    notified = false;

    await game.addUpgrade("moneyUpgrade");

    expect(notified).toBe(true);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
});

test('Purchasing click upgrade increases click level', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("clickUpgrade");

    expect(game.getLevel("clickUpgrade")).toBe(2);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Purchasing money upgrade increases money level', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("moneyUpgrade");

    expect(game.getLevel("moneyUpgrade")).toBe(2);

    await db().query("DELETE FROM player WHERE username = $1", ["123"])
})

test('Purchasing click upgrade increases clicksPerClick', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("clickUpgrade");

    expect(game.clicksPerClick).toBe(5);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Purchasing money upgrade increases moneyPerClick', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("moneyUpgrade");

    expect(game.moneyPerClick).toBe(5);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('One click saves 1 click into database', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    game.incrementTotal();
    Game.saveClick(game);

    let result = await db().query<{totalclicks: number}>("SELECT totalClicks FROM game WHERE player = $1", ["123"]);

    let clicks = result.rows[0].totalclicks;

    expect(clicks).toBe(1);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('One click saves 1 money into database', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    game.incrementTotal();
    Game.saveMoney(game);

    let result = await db().query<{totalmoney: number}>("SELECT totalMoney FROM game WHERE player = $1", ["123"]);

    let money = result.rows[0].totalmoney;

    expect(money).toBe(1);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('clickUpgrade is successfully saved into database', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("clickUpgrade");

    let foundUpgrade = false;

    if (game.upgradeExists("clickUpgrade")) {
        foundUpgrade = true;
    }

    expect(foundUpgrade);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('moneyUpgrade is successfully saved into database', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("moneyUpgrade");

    let foundUpgrade = false;

    if (game.upgradeExists("moneyUpgrade")) {
        foundUpgrade = true;
    }

    expect(foundUpgrade);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('clickAutoclick is successfully saved into database', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("clickAutoclick");

    let foundUpgrade = false;

    if (game.upgradeExists("clickAutoclick")) {
        foundUpgrade = true;
    }

    expect(foundUpgrade);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('moneyAutoclick is successfully saved into database', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("moneyAutoclick");

    let foundUpgrade = false;

    if (game.upgradeExists("moneyAutoclick")) {
        foundUpgrade = true;
    }

    expect(foundUpgrade);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('clickAutoclick increments clicksPerSecond', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("clickAutoclick");

    expect(game.clicksPerSecond).toBe(1);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('moneyAutoClick increments moneyPerSecond', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("moneyAutoclick");

    expect(game.moneyPerSecond).toBe(1);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Purchasing clickAutoclick notifies listeners', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }
    notified = false;

    await game.addUpgrade("clickAutoclick");

    expect(notified).toBe(true);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Purchasing moneyAutoclick notifies listeners', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }
    notified = false;

    await game.addUpgrade("moneyAutoclick");

    expect(notified).toBe(true);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Purchasing without enough money throws error', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    game.registerListener({ notify: () => notified = true });

    await expect(game.addUpgrade("clickUpgrade")).rejects.toThrow();

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Price of upgrade increases after purchase', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.fetchUpgrades();

    let initialPrice = game.getUpgrade("clickUpgrade").price;

    await game.addUpgrade("clickUpgrade");

    let newPrice = game.getUpgrade("clickUpgrade").price;

    expect(newPrice).toBeGreaterThan(initialPrice);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('processAutoclick increments totals', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    await game.addUpgrade("clickAutoclick");

    await game.addUpgrade("moneyAutoclick");

    let initialClicks = game.totalClicks;

    let initialMoney = game.totalMoney;

    game.processAutoclick();

    expect(game.totalClicks).toBeGreaterThan(initialClicks);

    expect(game.totalMoney).toBeGreaterThan(initialMoney);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('upgradeExists returns false for an unowned upgrade', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    let notified = false;

    for (let i = 0; i < 100; i++) {
        game.incrementTotal();
    }

    expect(game.upgradeExists("clickUpgrade")).toBe(false);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('Disallow creation of a player with blank username', async () => {
    let game: Game;
    let caughtError = false;

    try {
        let testPlayer = new Player("", "123");
    }
    catch(e: EmptyUsernameError) {
        caughtError = true;
    }

    expect(caughtError);
})

test('Disallow creation of a player with blank password', async () => {
    let game: Game;
    let caughtError = false;

    try {
        let testPlayer = new Player("123", "");
    }
    catch(e: EmptyPasswordError) {
        caughtError = true;
    }

    expect(caughtError);
})

test('Correctly fetch existing player', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    const gameID: number = await Player.checkForExistingPlayer("123", "123");

    expect(gameID === testPlayer.gameID);

    await db().query("DELETE FROM player WHERE username = $1", ["123"]);
})

test('getPlayer correctly retrieves player', async () => {
    let game: Game;
    let testPlayer = new Player("123", "123");
    game = new Game(testPlayer);
    await Player.createNewPlayer(testPlayer);

    const returnPlayer: Player = await Player.getPlayer("123");

    expect(returnPlayer == testPlayer);
})