import LoginView from "../view/login-view.ts";
import Player from "../model/player.ts";
import GameController from "./game-controller.ts";



// PlayerController class ---------------------------------------------------------------------------------------------
export default class PlayerController {
    #loginView: LoginView;
    #player!: Player;



    // constructor for PlayerController -------------------------------------------------------------------------------
    constructor() {
        this.#loginView = new LoginView(this);
    }



    // set the current player -----------------------------------------------------------------------------------------
    // only for creating a new player
    // TODO: add password hashing
    async addPlayer(username : string, password: string) {

        // create a whole new player and set it as the current player -------------------------------------------------
        let newPlayer = new Player(username, password);
        this.#player = newPlayer;

        // send newPlayer to Player model to add to database if it does not exist
        await Player.createNewPlayer(newPlayer);

        this.startGameController(newPlayer)
    }



    // validate the login ---------------------------------------------------------------------------------------------
    // parameters: username and password input from the login-view
    async checkLogin(username: string, password: string): Promise<number> {

        // send username and password to Player model and retrieve the corresponding gameID
        let currPlayerGameID = await Player.checkForExistingPlayer(username, password);

        // if gameID has been found
        if (currPlayerGameID !== -1) {
            // give player's id back to the player
            this.#player = new Player(username, password);
            this.#player.gameID = currPlayerGameID;

            this.startGameController(this.#player);
        }

        // pass gameID to tell login-view if an existing account was found
        return currPlayerGameID;
    }



    // initialize game controller -------------------------------------------------------------------------------------
    startGameController(player: Player) {
        new GameController(player);
    }
}