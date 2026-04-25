import PlayerController from "../controller/player-controller.ts";
import {
    DuplicateUsernameError,
    EmptyPasswordError,
    EmptyUsernameError, IncorrectPasswordError,
    UsernameNotFoundError
} from "../model/player.ts";


// LoginView class ----------------------------------------------------------------------------------------------------
export default class LoginView {
    #controller: PlayerController;
    #dialog: HTMLDialogElement;


    // constructor ----------------------------------------------------------------------------------------------------
    constructor(controller: PlayerController) {
        this.#controller = controller;
        // tells which view the player should see
        // 0 = create account
        // 1 = log in
        // 2 = break out of login screen
        let accStatus = 0;

        // create the dialog element and show it in view
        this.#dialog = document.createElement("dialog");
        document.body.appendChild(this.#dialog)

        // show createAccount and logIn screen
        this.showView(accStatus);
        this.#dialog.show();
    }


    // determine which sign in prompt to view -------------------------------------------------------------------------
    showView(accStatus: number) {

        // create account view ----------------------------------------------------------------------------------------
        if (accStatus === 0) {
            this.#dialog.innerHTML = `
                <h2 style="text-align: center;">Create Account</h2>
                Already have an account? <button id="swapToLogIn">Log In</button>
                <br><br>
                
                <label for="username">Username:</label>
                <input type="text" id="username" />
                <br><br>
                
                <label for="password">Password:</label>
                <input type="password" id="password" />
                <br><br>
                
                <button id="createAccountButton">Create Account</button>
                <h6 id="error" style="color: red; margin: 5px 0;"></h6>`

            // launch createAccount method on submit button
            this.#dialog.querySelector("#createAccountButton")!.addEventListener("click", () => this.#createAccount());

            // swap to showView view on click
            this.#dialog.querySelector("#swapToLogIn")!.addEventListener("click", () => {this.showView(1)});
        }


        // log in view ------------------------------------------------------------------------------------------------
        else if (accStatus === 1) {
            this.#dialog.innerHTML = `
                <h2 style="text-align: center;">Log Into Account</h2>
                Don't have an account yet? <button id="swapToCreateAcc">Create an Account</button>
                <br><br>
                
                <label for="username">Username:</label>
                <input type="username" id="username" />
                <br><br>
                
                <label for="password">Password:</label>
                <input type="password" id="password" />
                <br><br>
                
                <button id="logInButton">Log In</button>
                <h6 id="error" style="color: red; margin: 5px 0;"></h6>`

            // launch checkLogin method on submit button
            this.#dialog.querySelector("#logInButton")!.addEventListener("click", () => this.#checkLogIn());

            // swap to showView view on click
            this.#dialog.querySelector("#swapToCreateAcc")!.addEventListener("click", () => {this.showView(0)});
        }
    }


    // send newly created account to player-controller ------------------------------------------------------------------
    // todo: create proper errors
    async #createAccount() {
        let username = this.#dialog.querySelector<HTMLInputElement>("#username")!.value;
        let password = this.#dialog.querySelector<HTMLInputElement>("#password")!.value;

        // attempt to add a new player
        try {
            // send username and password to controller for validation
            await this.#controller.addPlayer(username, password);

            // if successful, remove createAccount view and reveal gameBody
            document.body.removeChild(this.#dialog);
            document.getElementById("gameBody")!.style.display = "flex";
        }
        // display error if username or password was invalid
        catch(e: any) {
            if (e instanceof EmptyUsernameError) {
                document.getElementById("error")!.innerText = "Username cannot be blank";
            }
            if (e instanceof EmptyPasswordError) {
                document.getElementById("error")!.innerText = "Password cannot be blank";
            }
            if (e instanceof DuplicateUsernameError) {
                document.getElementById("error")!.innerText = "Username has been taken by someone else";
            }
        }

    }


    // check log in info ----------------------------------------------------------------------------------------------
    async #checkLogIn() {
        let username = this.#dialog.querySelector<HTMLInputElement>("#username")!.value;
        let password = this.#dialog.querySelector<HTMLInputElement>("#password")!.value;

        try {
            // send username and password to controller
            // if controller sends back (-1) no user found flag, throw error
            if (await this.#controller.checkLogin(username, password) === -1) {
                console.log("you made a mistake lock in");
            }
            // if successful, remove logIn view and reveal gameBody
            else {
                document.body.removeChild(this.#dialog);
                document.getElementById("gameBody")!.style.display = "flex";
            }
        }
        catch(e: any) {
            if (e instanceof EmptyUsernameError) {
                document.getElementById("error")!.innerText = "Username cannot be blank";
            }
            if (e instanceof EmptyPasswordError) {
                document.getElementById("error")!.innerText = "Password cannot be blank";
            }
            if (e instanceof UsernameNotFoundError) {
                document.getElementById("error")!.innerText = "No player with username '" + username + "' exists";
            }
            if (e instanceof IncorrectPasswordError) {
                document.getElementById("error")!.innerText = "Password is incorrect";
            }
        }
    }
}