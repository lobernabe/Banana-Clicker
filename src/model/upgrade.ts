export default class Upgrade {

    #id: string;
    #name: string;
    #price: number;
    #level: number;
    #upgradeType: string;



    // constructor for upgrade ----------------------------------------------------------------------------------------
    constructor(id: string, name: string, price: number, level: number, upgradeType: string) {
        this.#id = id;
        this.#name = name;
        this.#price = price;
        this.#level = level;
        this.#upgradeType = upgradeType;
    }



    // cost of an upgrade will double each time it is purchased -------------------------------------------------------
    applyUpgrade() {
        this.#level++;
        this.#price *= 2;
        return (2 * this.level);
    }



    // getters --------------------------------------------------------------------------------------------------------

    get id(): string {
        return this.#id;
    }

    get name(): string {
        return this.#name;
    }

    get price(): number {
        return this.#price;
    }

    get level(): number {
        return this.#level;
    }

    get upgradeType(): string {
        return this.#upgradeType;
    }
}