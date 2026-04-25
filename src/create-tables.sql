create table if not exists player(
    username varchar(255) primary key,
    password varchar(255) not null, -- this is a hash, not the actual password string
    salt varchar(255) not null
);

create table if not exists game(
    id SERIAL primary key,
    totalClicks integer not null,
    totalMoney integer not null,
    player varchar(255) not null unique,
    FOREIGN KEY (player) REFERENCES player (username)
        on delete cascade
);

create table if not exists upgrade(
    id varchar(255) primary key,
    upgradeName varchar(255) not null,
    baseCost integer not null,
    baseLevel integer not null,
    upgradeType varchar(255) not null
);

insert into upgrade (id, upgradeName, baseCost, baseLevel, upgradeType) values
    ('clickUpgrade', 'Click Upgrade', 1, 1, 'click'),
    ('moneyUpgrade', 'Money Upgrade', 1, 1, 'money'),
    ('clickAutoclick', 'Click Autoclick', 1, 1, 'click'),
    ('moneyAutoclick', 'Money Autoclick', 1, 1, 'money')
    on conflict (id) do nothing;

create table if not exists playerInventory(
    gameID integer not null,
    foreign key (gameID) references game(id)
        on delete cascade,
    upgradeID varchar(255) not null,
    foreign key (upgradeID) references upgrade(id)
        on delete cascade,
    currentLevel integer not null,
    currentCost integer not null,
    primary key (gameID, upgradeID)
);
