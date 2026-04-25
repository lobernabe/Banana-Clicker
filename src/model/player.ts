import db from "./connection.ts";


// Player constructor -------------------------------------------------------------------------------------------------
declare global {
    interface Uint8Array {
        toHex(): string;
    }
    interface Uint8ArrayConstructor {
        fromHex(hex: string): Uint8Array;
    }
}

export default class Player {
    #username: string;
    #password: string;
    #gameID!: number;



    // constructor for Player -----------------------------------------------------------------------------------------
    constructor(username: string, password: string) {
        this.#username = username;
        this.#password = password;
    }



    // hash the users password ----------------------------------------------------------------------------------------
    static async hashPassword(passwordString: string, currSalt?: string) {
        const passwordBytes = new TextEncoder().encode(passwordString);

        let keyMaterial = await globalThis.crypto.subtle.importKey(
            "raw",
            passwordBytes,
            { name: "PBKDF2" },
            false,
            ["deriveBits", "deriveKey"],
        );

        let saltBytes: Uint8Array;

        // check if a salt exists in the database for the same password
        if (currSalt) {
            // convert the hex string back into bytes
            saltBytes = Uint8Array.fromHex(currSalt);
        } else {
            // create a new salt
            saltBytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
        }

            const derivedBits = await globalThis.crypto.subtle.deriveBits(
                {
                    name: "PBKDF2",
                    salt: saltBytes as BufferSource,
                    iterations: 100000,
                    hash: "SHA-256",
                }, keyMaterial, 256,
            );

            return {
                salt: saltBytes.toHex(),
                derivedBits: Array.from(new Uint8Array(derivedBits)).map(b => b.toString(16).padStart(2, '0')).join('')
        };
    }



    // user made by constructor, save it to database ------------------------------------------------------------------
    // only for creating a new player
    static async createNewPlayer(player: Player) {

        // sanitize the input
        await Player.sanitizeInput(player.username, player.password, false);

        // if no error is thrown, hash the user's password
        const { salt, derivedBits } = await Player.hashPassword(player.password);

        // if no error is thrown, add new user into database
        await db().query(
            "INSERT INTO player(username, password, salt) VALUES ($1, $2, $3)",
            [player.username, derivedBits, salt]
        );

        // add a new game with the new user
        let gameResult = await db().query<{id: number}>(
            "INSERT INTO game (player, totalClicks, totalMoney) VALUES ($1, $2, $3) RETURNING id",
            [player.username, 0, 0]
        );

        // give the new player a new gameID
        let newGameId = gameResult.rows[0].id;
        player.#gameID = newGameId;
    }



    // only for logging into existing account -------------------------------------------------------------------------
    // returns the gameID of the player with corresponding username and password
    static async checkForExistingPlayer(username : string, password: string): Promise<number> {
        // -1 = no player with corresponding username and password was found
        let promiseReturn = -1;

        // find player with corresponding username and password
        let playerResult = await db().query<{password: string, salt: string}>(
            "SELECT password, salt FROM player WHERE username = $1",
            [username]
        );

        // if a corresponding player was found
        if (playerResult.rows.length !== 0) {

            const currSalt = playerResult.rows[0].salt;
            const currHash = playerResult.rows[0].password;

            const { derivedBits: calculatedHash } = await Player.hashPassword(password, currSalt);

            if (calculatedHash === currHash) {

                // retrieve user from username
                let idResult = await db().query<{id: number}>(
                    "SELECT id FROM game WHERE player = $1",
                    [username]
                );

                if (idResult.rows.length === 1) {
                    promiseReturn = idResult.rows[0].id;
                }
            } else {
                // if hashes dont match, incorrect password
                throw new IncorrectPasswordError();
            }
        } else {
            // if `rows` is empty, the username isn't in the db
            throw new UsernameNotFoundError();
        }

        // return the gameID
        return promiseReturn;
    }



    // sanitize username and password ---------------------------------------------------------------------------------
    static async sanitizeInput(username: string, password: string, logInFlag: boolean){
        if (username.trim().length === 0) {
            throw new EmptyUsernameError();
        }
        if (password.trim().length === 0) {
            throw new EmptyPasswordError();
        }

        // search database for matching username
        let matchingUsername = await db().query("SELECT username FROM player WHERE username = $1",
            [username]);

        // found matching username and we are creating new account
        if (matchingUsername.rows.length > 0 && logInFlag === false) {
            throw new DuplicateUsernameError();
        }
    }



    // getters and setters --------------------------------------------------------------------------------------------

    static async getPlayer(username: string): Promise<Player | null> {
        let returnPlayer: Player | null = null;

        const result = await db().query<{username: string, password: string}>("SELECT username, password FROM player where username = $1", [username]);

        if (result.rows.length === 1) {
            const row = result.rows[0];
            returnPlayer = new Player(row.username, row.password);
        }

        return returnPlayer;
    }

    set gameID(id: number) {
        this.#gameID = id;
    }

    get gameID(): number {
        return this.#gameID;
    }

    get username() {
        return this.#username;
    }

    get password() {
        return this.#password;
    }
}



export class EmptyUsernameError extends Error { }
export class EmptyPasswordError extends Error { }
export class DuplicateUsernameError extends Error { }
export class IncorrectPasswordError extends Error { }
export class UsernameNotFoundError extends Error { }