---
title: Flows of interaction for my clicker game
author: Lloyd Bernabe (bernabe1@myumanitoba.ca)
date: Feb 23, Winter 2026
---

# Flows of interaction

## Clicking loop

This is the flow of interaction for the clicking part

```mermaid
flowchart
    subgraph **Clicking loop**
        start[[game start screen]]
        display[display screen with total clicks]
        addTotal{increment total clicks}

        start---->display
        display==input: user clicks button==>addTotal
        addTotal-.output: display new total click count.->display
    end
```

## Purchasing an upgrade

This is the flow of interaction for purchasing an upgrade

```mermaid
flowchart
    subgraph **Purchase upgrade**
        prompt[[show display screen]]
        purchase{check if user has enough money}
        apply{apply upgrade and deduct cost}

        prompt==input:
        user selects clicksPerClick upgrade
        or
        user selects moneyPerClick upgrade==>purchase

        purchase-.user does not have enough money
        output: display insufficient funds message (red border around purchase button).->prompt
        apply ----> prompt

        purchase-.user has enough money.->apply
    end
```

## Signing into an account

This is the flow of interation for signing in / creating an account

```mermaid
flowchart
    subgraph **Sign in**
        start[[show log in screen]]
        hasAccount[prompt user for username & password]
        newAccount[prompt user to create account]
        checkDetails{check if username & password are correct}
        checkNewDetails{validate username & password}
        next[[go to game]]

        start-.user has an account.->hasAccount
        start-.user does not have an account.->newAccount
        hasAccount==input: username & password==>checkDetails
        checkDetails-.incorrect username or password.->hasAccount
        checkDetails-.correct username and password.->next
        newAccount==input: username & password==>checkNewDetails
        checkNewDetails-.invalid username or password.->newAccount
        checkNewDetails-.valid username and password.->next
    end
```
