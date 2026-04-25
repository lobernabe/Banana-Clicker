---
title: Domain model for my clicker game
author: Lloyd Bernabe (bernabe1@myumanitoba.ca)
date: Feb 23, Winter 2026
---

# Domain model

```mermaid
classDiagram
direction LR
    class Account {
        -~String username
        -String password
        -~Game player
            +makeAccount(String username, String password) void
            +signIn(String username, String password) void
    }
    note for Account "Invariant properties:
        * usernanme != null
        * password != null
        * player != null
        * username.length() > 0
        * password.length() > 0
        "

    class Game {
        -~Account account
        -~number gameID
        -number totalClicks
        -number totalMoney
        -number clicksPerClick
        -number moneyPerClick
        -Array~Upgrade~ upgrades
            +click() void
            +addUpgrade(Upgrade upgrade) void
            +getTotalClicks() totalClicks
            +getTotalMoney() totalMoney
            +getClicksPerClick() clicksPerClick
            +getMoneyPerClick() moneyPerClick
    }
    note for Game "Invariant properties:
        * account != null
        * gameID > 0
        * loop: every gameID is unique
        * totalClicks >= 0
        * moneyPerClick >= 1
        * clicksPerClick >= 1
        * totalMoney >= 0
        "
    
    class Upgrade {
        -~number upgradeID
        -number levelOfUpgrade
        -number cost
        -Game game
            +getUpgradeType() upgrade type
            +applyUpgrade() void
            +getCost() cost
    }
    note for Upgrade "Invariant properties:
        * upgradeID > 0
        * loop: every upgradeID is unique
        * levelOfUpgrade >= 1
        * cost >= 0
        * game != null
        "

    class MoneyPerClickUpgrade {
        -number moneyUpgrade
    }
    note for MoneyPerClickUpgrade "Invariant properties:
        * moneyUpgrade >= 1
        "

    class ClicksPerClickUpgrade {
        -number clickUpgrade
    }
    note for ClicksPerClickUpgrade "Invariant properties:
        * clickUpgrade >= 1
        "

    class 1CPSAutoClicker {
        -number AutoClickValue
    }
    note for 1CPSAutoClicker "Invariant properties:
        * AutoClickValue == 1
        "

    class 10CPSAutoClicker {
        -number AutoClickValue
    }
    note for 10CPSAutoClicker "Invariant properties:
        * AutoClickValue == 10
        "

    Account "1" o--* "1" Game
    Game "1" o--* "*" Upgrade
    Upgrade <|-- MoneyPerClickUpgrade 
    Upgrade <|-- ClicksPerClickUpgrade 
    Upgrade <|-- 1CPSAutoClicker
    Upgrade <|-- 10CPSAutoClicker
```
