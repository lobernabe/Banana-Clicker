import Upgrade from "./upgrade";
import type Listener from "./listener";
import { assert } from "../assertion";
import db from './connection.ts';
import type Player from "./player.ts";



// Game class ---------------------------------------------------------------------------------------------------------
export default class Game {
    #player: Player;
    #listeners: Array<Listener>;
    #upgrades: Array<Upgrade>;

    #totalClicks = 0;
	#totalMoney = 0;
	#clicksPerClick = 1;
	#moneyPerClick = 1;
    #clicksPerSecond = 0;
    #moneyPerSecond = 0;



    // constructor for Game -------------------------------------------------------------------------------------------
	constructor(player: Player) {
        // initialize listeners, upgrades (empty), and player
        this.#listeners = new Array<Listener>();
        this.#player = player;
        this.#upgrades = new Array<Upgrade>;

        // post condition to ensure stats do not go invalid
        this.#checkStats();
    }



    // fetch upgrades that user has bought previously -----------------------------------------------------------------
    async fetchUpgrades() {

        // fetch all upgrade types
        let upgradeResult = await db().query<{
            id: string,
            upgradename: string,
            basecost: number,
            baselevel: number,
            upgradetype: string
        }>("SELECT * FROM upgrade");

        // get all upgrades that the current user has
        let inventoryResult = await db().query<{
            upgradeid: string,
            currentlevel: number,
            currentcost: number
        }>("SELECT * FROM playerInventory WHERE gameID = $1", [this.#player.gameID]);

        // loop through all the upgrade types
        if (upgradeResult.rows.length > 0) {
            let loadedUpgrades: Upgrade[] = [];

            // loop through all available upgrades
            for (let i = 0; i < upgradeResult.rows.length; i++) {
                let base = upgradeResult.rows[i];

                // default to the base level and cost
                let finalLevel = base.baselevel;
                let finalCost = base.basecost;

                // check if player bought the upgrades
                for (let j = 0; j < inventoryResult.rows.length; j++) {
                    let save = inventoryResult.rows[j];

                    if (save.upgradeid === base.id) {
                        // change details if player has bought
                        finalLevel = save.currentlevel;
                        finalCost = save.currentcost;

                        // set clicksPerClick if the user bought clickUpgrade
                        if (save.upgradeid === "clickUpgrade") {
                            for (let level = 2; level < finalLevel; level++) {
                                this.#clicksPerClick += (2 * level);
                            }
                        }

                        // set moneyPerClick if the user bought moneyUpgrade
                        else if (save.upgradeid === "moneyUpgrade") {
                            for (let level = 2; level < finalLevel; level++) {
                                this.#moneyPerClick += (2 * level);
                            }
                        }

                        // set #clicksPerSecond if the user bought clickAutoclick
                        else if (save.upgradeid === "clickAutoclick") {
                            for (let level = 2; level <= finalLevel; level++) {
                                this.#clicksPerSecond += 1;
                            }
                        }

                        // set #moneyPerSecond if the user bought moneyAutoclick
                        else if (save.upgradeid === "moneyAutoclick") {
                            for (let level = 2; level <= finalLevel; level++) {
                                this.#moneyPerSecond += 1;
                            }
                        }
                    }
                }

                // create a new upgrade object and push it to temporary upgrades array
                loadedUpgrades.push(new Upgrade(
                    base.id,
                    base.upgradename,
                    finalCost,
                    finalLevel,
                    base.upgradetype
                ));
            }

            // set upgrades array to hold all upgrades
            this.#upgrades = loadedUpgrades;
        }

        // post condition to ensure stats do not go invalid
        this.#checkStats();

        // send notif to change view elements to display (purchased) upgrade information
        this.#notifyAll()
    }



    // save each click into the database ------------------------------------------------------------------------------
    static async saveClick(game: Game): Promise<void> {
        await db().query<{ click: number }>(
            `UPDATE game SET totalClicks = $1, totalMoney = $2 WHERE id = $3`,
            [game.totalClicks, game.totalMoney, game.#player.gameID]);
    }



    // save money into the database -----------------------------------------------------------------------------------
    static async saveMoney(game: Game): Promise<void> {
        await db().query<{ money: number }>(
            "UPDATE game SET totalClicks = $1, totalMoney = $2 WHERE id = $3",
            [game.totalClicks, game.totalMoney, game.#player.gameID]);
    }



    // retrieve totalClicks from the database -------------------------------------------------------------------------
    async getTotalClicks(): Promise<void> {
        const result = await db().query<{totalclicks: number}>("SELECT totalClicks FROM game WHERE id = $1;", [this.#player.gameID]);

        if (result.rows.length > 0) {
            this.#totalClicks = result.rows[0].totalclicks;
        }

        this.#notifyAll()

        // post condition to ensure stats do not go invalid
        this.#checkStats();
    }



    // retrieve totalMoney from the database --------------------------------------------------------------------------
    async getTotalMoney(): Promise<void> {
        const result = await db().query<{totalmoney: number}>("SELECT totalMoney FROM game WHERE id= $1;", [this.#player.gameID]);

        if (result.rows.length > 0) {
            this.#totalMoney = result.rows[0].totalmoney;
        }

        // post condition to ensure stats do not go invalid
        this.#checkStats();

        this.#notifyAll()
    }



    // pre / post condition assertions for all game.ts stats ----------------------------------------------------------
    #checkStats() {
        assert(this.#totalClicks >= 0, "Total Clicks cannot be negative");
        assert(this.#totalMoney >= 0, "Total Money cannot be negative");
        assert(this.#clicksPerClick >= 1, "Clicks per Click cannot be less than 1");
        assert(this.#moneyPerClick >= 1, "Money per Click cannot be less than 1");
    }



    // function for processing everytime the banana is clicked --------------------------------------------------------
    incrementTotal(){
		this.#totalClicks = this.#totalClicks += this.#clicksPerClick;
        this.#totalMoney = this.#totalMoney += this.#moneyPerClick;

        // post condition to ensure stats do not go invalid
        this.#checkStats();

        this.#notifyAll();
	}



    // get upgrade from database and push it into upgrades array ------------------------------------------------------
    async addUpgrade(upgradeID: string): Promise<void> {

        // fetch desired upgrade
        let result = await db().query<{
            id: string,
            upgradename: string,
            basecost: number,
            baselevel: number,
            upgradetype: string
        }>(
            "SELECT * FROM upgrade WHERE id = $1", [upgradeID]
        );

        // process adding new upgrade if result is not empty
        if (result.rows.length > 0) {
            let row = result.rows[0];

            // create upgrade object out of db result and push to upgrades array
            let selectedUpgrade = new Upgrade(
                row.id,
                row.upgradename,
                row.basecost,
                row.baselevel,
                row.upgradetype
            );
            this.#upgrades.push(selectedUpgrade);

            // attempt to apply the upgrade if the user has enough money
            try {
                await this.applyUpgrade(upgradeID);
            }
            // if user doesn't have enough money, pop the upgrade out of the array
            // throw NotEnoughMoneyError to be displayed by game-view
            catch (e) {
                this.#upgrades.pop();

                throw e;
            }
        }

        // post condition to ensure stats do not go invalid
        this.#checkStats();
    }

    // function for applying upgrade
    async applyUpgrade(upgradeID: string) {
        let upgradeToApply = this.#upgrades[0];

        // loop through all the users existing upgrades
        for (let i = 0; i < this.#upgrades.length; i++) {
            let upgrade = this.#upgrades[i];

            // select that upgrade if it has a matching upgradeID
            if (upgrade.id === upgradeID) {
                upgradeToApply = upgrade;
            }
        }

        // apply the upgrade if the user has enough money
        if (upgradeToApply.price <= this.totalMoney) {
            // reduce money from price of upgrade
            this.#totalMoney -= upgradeToApply.price;

            // increase clicksPerClick
            if (upgradeID == "clickUpgrade") {
                this.#clicksPerClick += upgradeToApply.applyUpgrade();
            }
            // increase moneyPerClick
            else if (upgradeID == "moneyUpgrade") {
                this.#moneyPerClick += upgradeToApply.applyUpgrade();
            }
            // increase clickAutoclick, only increment clicksPerSecond by 1 per upgrade
            else if (upgradeID == "clickAutoclick") {
                upgradeToApply.applyUpgrade()
                this.#clicksPerSecond += 1;
            }
            // increase moneyPerClick , only increment moneyPerSecond by 1 per upgrade
            else if (upgradeID == "moneyAutoclick") {
                upgradeToApply.applyUpgrade()
                this.#moneyPerSecond += 1;
            }

            // save newly purchased upgrade into db
            await db().query(
                `INSERT INTO playerInventory (gameID, upgradeID, currentLevel, currentCost) VALUES ($1, $2, $3, $4) ON CONFLICT (gameID, upgradeID) DO UPDATE SET currentLevel = EXCLUDED.currentLevel, currentCost = EXCLUDED.currentCost`,
                [this.#player.gameID, upgradeID, upgradeToApply.level, upgradeToApply.price]
            );

        }
        else {
            throw new NotEnoughMoneyError()
        }

        // post condition to ensure stats do not go invalid
        this.#checkStats();

        // update view
        this.#notifyAll()
    }



    // enable the autoclicker if #clicksPerSecond or #moneyPerSecond is not 0 -----------------------------------------
    processAutoclick() {
        if (this.#clicksPerSecond > 0) {
            this.#totalClicks += this.#clicksPerSecond;

            // post condition to ensure stats do not go invalid
            this.#checkStats();

            this.#notifyAll();
        }

        if (this.#moneyPerSecond > 0) {
            this.#totalMoney += this.#moneyPerSecond;

            // post condition to ensure stats do not go invalid
            this.#checkStats();

            this.#notifyAll();
        }
    }



    // checks if user has already bought such an upgrade --------------------------------------------------------------
    upgradeExists(upgradeID: string): boolean {
        let foundUpgrade = false;

        // loop through all the users upgrades and check if one of the users existing upgrades matches the request
        for (let i = 0; i < this.#upgrades.length && !foundUpgrade; i++) {
            let upgrade = this.#upgrades[i];
            if (upgrade.id === upgradeID) {
                foundUpgrade = true;
            }
        }

        // post condition to ensure stats do not go invalid
        this.#checkStats();

        return foundUpgrade;
    }



    // set up listeners -----------------------------------------------------------------------------------------------

    registerListener(listener: Listener) : void {
        this.#listeners.push(listener);

        // post condition to ensure stats do not go invalid
        this.#checkStats();
    }

    #notifyAll() : void {
        // add listeners to the list of listeners
        this.#listeners.forEach((l: Listener) : void => l.notify());

        // post condition to ensure stats do not go invalid
        this.#checkStats();
    }



    // getters and setters --------------------------------------------------------------------------------------------

    get totalClicks(): number {
        return this.#totalClicks;
    }

    get clicksPerClick(): number {
        return this.#clicksPerClick;
    }

    get moneyPerClick(): number {
        return this.#moneyPerClick;
    }

    get totalMoney(): number {
        return this.#totalMoney;
    }

    get clicksPerSecond(): number {
        return this.#clicksPerSecond;
    }

    get moneyPerSecond(): number {
        return this.#moneyPerSecond;
    }

    getLevel(upgradeID: string): number {
        let returnUpgrade = this.#upgrades[0];

        for (let i = 0; i < this.#upgrades.length; i++) {
            let upgrade = this.#upgrades[i];
            if (upgrade.id === upgradeID) {
                returnUpgrade = upgrade;
            }
        }

        // post condition to ensure stats do not go invalid
        this.#checkStats();

        return returnUpgrade.level;
    }

    getUpgrade(upgradeID: string): Upgrade {
        let returnUpgrade = this.#upgrades[0];

        for (let i = 0; i < this.#upgrades.length; i++) {
            let upgrade = this.#upgrades[i];
            if (upgrade.id === upgradeID) {
                returnUpgrade = upgrade;
            }
        }

        // post condition to ensure stats do not go invalid
        this.#checkStats();

        return returnUpgrade;
    }
}



// custom error for when the user tries to purchase something whilst having insufficient funds
export class NotEnoughMoneyError extends Error { }
