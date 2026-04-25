import Game from "../model/game";
import Player from "../model/player";
import GameView from "../view/game-view";


// GameController class -----------------------------------------------------------------------------------------------
export default class GameController {
	#player!: Player;
	#game!: Game;
	#gameView!: GameView;


	// constructor for GameController ---------------------------------------------------------------------------------
	constructor(player: Player) {
		this.#player = player;
		this.#game = new Game(this.#player);
		this.#gameView = new GameView(this.#game, this);

		this.startGame();
	}


	// set all game data in place -------------------------------------------------------------------------------------
	async startGame() {
		// set the totalMoney and totalCLicks
		await this.#game.getTotalMoney();
		await this.#game.getTotalClicks();
		await this.#game.fetchUpgrades();
	}


	// processing for when user clicks banana -------------------------------------------------------------------------
	click() {
		this.#game.incrementTotal();
		Game.saveClick(this.#game);
		Game.saveMoney(this.#game);
	}


	// when the user buys an upgrade ----------------------------------------------------------------------------------
	async buyUpgrade(upgradeID: string) {
		await this.#game.addUpgrade(upgradeID);
	}


	// when the user upgrades an upgrade ----------------------------------------------------------------------------------
	async applyUpgrade(upgradeID: string) {
		await this.#game.applyUpgrade(upgradeID);
	}
}
