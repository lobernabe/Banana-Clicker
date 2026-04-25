import bananaImage from '../banana-png-21.png';
import GameController from "../controller/game-controller";
import Game, { NotEnoughMoneyError } from "../model/game";

export default class GameView {
    #controller: GameController;
    #game: Game;


    // constructor for GameView ---------------------------------------------------------------------------------------
    constructor(game: Game, controller: GameController) {
        this.#game = game;
        this.#controller = controller;
        this.#game.registerListener(this);


        // view elements for clicker ----------------------------------------------------------------------------------
        document.querySelector<HTMLDivElement>("#app")!.innerHTML =
            // button for the clickable banana
            `<div>
                <br><br>
                <button
                    style="
                        scale: 1.5;
                        padding-right: 20%;
                        background: none;
                        border: none;
                        display: block;
                        margin: 0 auto;
                        transition: transform 0.1s;"
                    onmousedown="this.style.transform='scale(0.9)'" 
                    onmouseup="this.style.transform='scale(1)'"
                    id="counter"
                    type="button">
                        <img src="${bananaImage}" style="height: 100px; width: auto;" alt="Click Me">
                </button>
                <p style="margin-top: 15%; padding-right: 20%; text-align: center; color: #9B870C; font-size: small;">Click me!</p>
            </div>`;

        document // increment total clicks
            .querySelector<HTMLButtonElement>("#counter")!
            .addEventListener("click", () => this.#controller.click());


        // view elements for clicksPerClick upgrade -------------------------------------------------------------------
        document.querySelector<HTMLDivElement>("#clickUpgrade")!.innerHTML = `
            <br>
            <button style="margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;" id="clicksPerClickButton" type="button">
                <p>
                    <b>Boost Clicks</b> <span id="clickUpgradeCost" style="margin-left: 5%;"></span>
                    <p style="font-size: small;">Get more clicks everytime you click</p>
                </p>
            </button>`;

        document // this will print "not enough money" if user attempts to buy upgrade with insufficient funds
            .querySelector<HTMLButtonElement>("#clicksPerClickButton")!
            .addEventListener("click", async () => {
                try {
                    // find if the upgrade already exists
                    if (this.#game.upgradeExists("clickUpgrade")) {
                        await this.#controller.applyUpgrade("clickUpgrade");
                    } else {
                        await this.#controller.buyUpgrade("clickUpgrade");
                    }
                } catch (e: any) {
                    if (e instanceof NotEnoughMoneyError) {
                        // instead of displaying price, dispaly error and turn button border red if user doesnt have enough money
                        document.getElementById("clickUpgradeCost")!.innerText = "Not enough money!";
                        document.getElementById("clicksPerClickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-color:red; border-radius: 10px; background-color:#ffb4b4");
                    }
                }
            });


        // view elements for clicksPerClick upgrade -------------------------------------------------------------------
        document.querySelector<HTMLDivElement>("#clickAutoclick")!.innerHTML = `
            <br>
            <button style="margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;" id="clickAutoclickButton" type="button">
                <p>
                    <b>Upgrade Autoclicker</b> <span id="clickAutoclickCost" style="margin-left: 5%;"></span>
                    <p style="font-size: small;">Gives you an autoclicker</p>
                </p>
            </button>`;

        document // this will print "not enough money" if user attempts to buy upgrade with insufficient funds
            .querySelector<HTMLButtonElement>("#clickAutoclickButton")!
            .addEventListener("click", async () => {
                try {
                    // find if the upgrade already exists
                    if (this.#game.upgradeExists("clickAutoclick")) {
                        await this.#controller.applyUpgrade("clickAutoclick");
                    } else {
                        await this.#controller.buyUpgrade("clickAutoclick");
                    }
                } catch (e: any) {
                    if (e instanceof NotEnoughMoneyError) {
                        // instead of displaying price, display error and turn button border red if user doesnt have enough money
                        document.getElementById("clickAutoclickCost")!.innerText = "Not enough money!";
                        document.getElementById("clickAutoclickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-color:red; border-radius: 10px; background-color:#ffb4b4");
                    }
                }
            });


        // view elements for moneyPerClick upgrade --------------------------------------------------------------------
        document.querySelector<HTMLDivElement>("#moneyUpgrade")!.innerHTML = `
            <br>
            <button style="margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;" id="moneyPerClickButton" type="button">
                <p>
                    <b>Boost Money</b> <span id="moneyUpgradeCost" style="margin-left: 5%;"></span>
                    <p style="font-size: small;">Get more money everytime you click</p> 
                </p>
            </button>`;

        document // this will print "not enough money" if user attempts to buy upgrade with insufficient funds
            .querySelector<HTMLButtonElement>("#moneyPerClickButton")!
            .addEventListener("click", async () => {
                try {
                    if (this.#game.upgradeExists("moneyUpgrade")) {
                        await this.#controller.applyUpgrade("moneyUpgrade");
                    } else {
                        await this.#controller.buyUpgrade("moneyUpgrade");
                    }
                } catch (e: any) {
                    // instead of displaying price, display error and turn button border red if user doesnt have enough money
                    if (e instanceof NotEnoughMoneyError) {
                        document.getElementById("moneyUpgradeCost")!.innerText = "Not enough money!";
                        document.getElementById("moneyPerClickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-color:red; border-radius: 10px; background-color:#ffb4b4");
                    }
                }
            });


        // view elements for moneyAutoclick upgrade -------------------------------------------------------------------
        document.querySelector<HTMLDivElement>("#moneyAutoclick")!.innerHTML = `
            <br>
            <button style="margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;" id="moneyAutoclickButton" type="button">
                <p>
                    <b>Upgrade Autoclicker</b> <span id="moneyAutoclickCost" style="margin-left: 5%;"></span>
                    <p style="font-size: small;">Gives you an autoclicker</p>
                </p>
            </button>`;

        document // this will print "not enough money" if user attempts to buy upgrade with insufficient funds
            .querySelector<HTMLButtonElement>("#moneyAutoclickButton")!
            .addEventListener("click", async () => {
                try {
                    // find if the upgrade already exists
                    if (this.#game.upgradeExists("moneyAutoclick")) {
                        await this.#controller.applyUpgrade("moneyAutoclick");
                    } else {
                        await this.#controller.buyUpgrade("moneyAutoclick");
                    }
                } catch (e: any) {
                    if (e instanceof NotEnoughMoneyError) {
                        // instead of displaying price, display error and turn button border red if user doesnt have enough money
                        document.getElementById("moneyAutoclickCost")!.innerText = "Not enough money!";
                        document.getElementById("moneyAutoclickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-color:red; border-radius: 10px; background-color:#ffb4b4");
                    }
                }
            });

        // enable autoclickers and set them to fire once per second
        setInterval(() => {
            if (this.#game.clicksPerSecond > 0 || this.#game.moneyPerSecond > 0) {
                this.#game.processAutoclick();
                Game.saveClick(this.#game);
                Game.saveMoney(this.#game);
            }
        }, 1000);

        // view elements for info -------------------------------------------------------------------------------------
        this.notify();
    }


    // notify method to update display --------------------------------------------------------------------------------
    notify() {
        // notification view update for total clicks + money display (leftmost column)
        document.getElementById("clickCount")!.innerHTML =
            `<b>Total Clicks</b><br> \n${this.#game.totalClicks}<br><div style="padding-top: 17px"></div>
            <b>Money</b><br> \n$${this.#game.totalMoney}`;

        // notification view update for click upgrade display (middle column)

        // display default level if it has not been bought yet
        if (this.#game.upgradeExists("clickUpgrade")) {
            document.getElementById("clicksPerClick")!.innerText =
                `${"Click Level: " + this.#game.getLevel("clickUpgrade")}
                ${"Clicks Per Click: " + this.#game.clicksPerClick}
                ${"Autoclicker Per Second: " + this.#game.clicksPerSecond}`;
        }
        else {
            document.getElementById("clicksPerClick")!.innerText =
                `${"Click Level: 1"}
                ${"Clicks Per Click: 1"}
                ${"Autoclicker Per Second: 0"}`;
        }

        // display default price if it has not been bought yet
        if (this.#game.upgradeExists("clickUpgrade")!) {
            document.getElementById("clickUpgradeCost")!.innerText =
                `${"$" + this.#game.getUpgrade("clickUpgrade").price}`;
            document.getElementById("clickAutoclickCost")!.innerText =
                `${"$" + this.#game.getUpgrade("clickAutoclick").price}`
        }
        else {
            document.getElementById("clickUpgradeCost")!.innerText =
                `${"$1"}`;
            document.getElementById("clickAutoclickCost")!.innerText =
                `${"$1"}`
        }

        document.getElementById("clicksPerClickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;");
        document.getElementById("clickAutoclickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;");

        // notification view update for money upgrade display (rightmost column)

        // display default level if it has not been bought yet
        if (this.#game.upgradeExists("moneyUpgrade")) {
            document.getElementById("moneyPerClick")!.innerText =
                `${"Money Level: " + this.#game.getLevel("moneyUpgrade")}
			    ${"Money Per Click: " + this.#game.moneyPerClick}
                ${"Autoclicker Per Second: " + this.#game.moneyPerSecond}`;
        }
        else {
            document.getElementById("moneyPerClick")!.innerText =
                `${"Money Level: 1"}
			    ${"Money Per Click: 1"}
                ${"Autoclicker Per Second: 0"}`;
        }

        // display default price if it it has not been bought yet
        if (this.#game.upgradeExists("moneyUpgrade")) {
            document.getElementById("moneyUpgradeCost")!.innerText =
                `${"$" + this.#game.getUpgrade("moneyUpgrade").price}`;
            document.getElementById("moneyAutoclickCost")!.innerText =
                `${"$" + this.#game.getUpgrade("moneyAutoclick").price}`
        }
        else {
            document.getElementById("moneyUpgradeCost")!.innerText =
                `${"$1"}`;
            document.getElementById("moneyAutoclickCost")!.innerText =
                `${"$1"}`;
        }

        document.getElementById("moneyPerClickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;");
        document.getElementById("moneyAutoclickButton")!.setAttribute("style", "margin-left: 10%; margin-right: 10%; width: 80%; font-size: large; border-radius: 10px;");
    }
}
