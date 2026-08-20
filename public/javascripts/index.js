// ===== MAIN IMPLEMENTATION NOTES: =====
// The index.html contains a main content div. This div is where
// all of DUBCARDS' content is displayed, while the navbar and
// sidebar remain constant for the most part. We use dom elements
// to update what is displayed on the main content div utilizing
// onClick() functions


// ===== Initialization Function! =====
// Runs load auth to check whether a user is logged in
// before proceeding.
async function init() {
    console.log("loading dubcards frontend...");
    await loadAuth()
    return;
}

// ===== Loads sidebar =====
// Loads the content of the sidebar, includes
// a convenient function to make sidebar buttons on
// the dom
async function loadSidebar() {

  const sidebarElement = document.querySelector(".sidebar");
  sidebarElement.innerHTML = "";

  // Creates a sidebar button, including the img of the button, 
  // the descriptive text, and the function that should be called
  // when it is clicked (functions that load pages when button clicked!)
  function createSidebarButton(imgSrc, text, clickFunction) {

    const buttonDiv = document.createElement("div");
    buttonDiv.classList.add("side-button");

    buttonDiv.addEventListener("click", () => {
        setActiveButton(buttonDiv);
        clickFunction();
    });

    const img = document.createElement("img");
    img.src = imgSrc;

    const label = document.createElement("p");
    label.textContent = text;

    buttonDiv.appendChild(img);
    buttonDiv.appendChild(label);

    return buttonDiv;
  }

  sidebarElement.appendChild(
    createSidebarButton("images/graphics/dubcardsStore.png", "Pack Store", loadStore)
  );

  sidebarElement.appendChild(
    createSidebarButton("images/graphics/dubcardsInventory.png", "Inventory", loadInventory)
  );

  sidebarElement.appendChild(
    createSidebarButton("images/graphics/dubcardsTrade.png", "Trades", loadTrades)
  );

  sidebarElement.appendChild(
    createSidebarButton("images/graphics/dubcardsFriends.png", "Friends", loadFriends)
  );

  sidebarElement.appendChild(
    createSidebarButton("images/graphics/dubcardsUser.png", "Account", loadAccountPage)
  );
}

// ===== Loads account page display account information =====
async function loadAccountPage() {
    try {
        const userJson = await fetchJSON(`api/user/`);

        //get maincontent div
        const mainContent = document.getElementById("mainContent");
        mainContent.innerHTML = "";

        //make elements of everything in the store below:
        const page = document.createElement("div");
        page.classList.add("accountPage");

        const title = document.createElement("h2");
        title.textContent = "Account";
        page.appendChild(title);

        const accountInfoDiv = document.createElement("div");
        accountInfoDiv.classList.add("account-info-div")
        page.appendChild(accountInfoDiv);

        let totalCards = 0;
        userJson.inventory.forEach((card) => {
            totalCards += card.quantity;
        })

        const fields = {
            Username: userJson.username,
            Email: userJson.email,
            Currency: userJson.currency,
            "Total Cards": totalCards,
            Favorites: userJson.favorites.length,
            "Date Joined": Date(userJson.createdAt).toLocaleString()
        };

        Object.entries(fields).forEach(([label, value]) => {
            const div = document.createElement("div");
            div.textContent = `${label}: ${value}`;
            div.classList.add("account-stat-div");
            accountInfoDiv.appendChild(div);
        });

        mainContent.appendChild(page);
    } catch (err) {
        throw err;
    }
}


// ===== Loads inventory showing all cards user owns =====
async function loadInventory() {
    const userInfoJson = await fetchJSON(`api/user/`);

    //console.log("Loading inventory...");

    const inventory = document.createElement("div");
    inventory.classList.add("inventory");

    const titleDiv = document.createElement("div");
    titleDiv.classList.add("inventoryTitle")

    const title = document.createElement("h2");
    title.textContent = "Your Inventory";

    titleDiv.appendChild(title);

    const invWrapper = document.createElement("div");
    const invCards = document.createElement("div");
    invCards.classList.add("invCards");

    const selectedCards = {};
    const cardsArray = userInfoJson.inventory;
    const cards = await Promise.all(
        cardsArray.map(card => createCard(card, userInfoJson.favorites, true, selectedCards))
    );
    cards.forEach(card => invCards.appendChild(card));

    inventory.appendChild(titleDiv);
    inventory.appendChild(invWrapper);
    invWrapper.classList.add("invWrapper");
    invWrapper.appendChild(invCards);

    const sellCards = document.createElement("div");
    sellCards.classList.add("sellCards");
    sellCards.classList.add("hidden");
    const sellOptions = document.createElement("div");
    sellOptions.classList.add("sellOptions");
    const sellText = document.createElement("p");
    sellText.classList.add("sell-text");
    sellText.textContent = `Sell for 0?`
    sellOptions.appendChild(sellText);
    sellCards.appendChild(sellOptions);

    // Sell submit button sends a post request to sell the cards in the selectedCards object.
    // If successful: removes small card imgs and div cards if not in inventory, updates sell amount
    const sellSubmitButton = document.createElement("button");
    sellSubmitButton.classList.add("sell-submit-button");
    sellSubmitButton.innerText = "Submit";
    sellOptions.appendChild(sellSubmitButton);
    sellSubmitButton.onclick = async () => {
        const result = await fetchJSON(`api/user/sell/`, {
            method: "POST",
            body: { cardIDs: selectedCards }
        })
        if (result.status == "success") {
            sellCards.querySelectorAll("img").forEach(img => img.remove());
            cards.forEach(card => {
                const cardID = Number(card.classList[2].replace("id_", ""));
                if (!(result.inventory.some(invCard => invCard.cardID === cardID))) {
                    card.remove();
                }
            });
            updateSellAmmount(null, null, true);
            Object.keys(selectedCards).forEach(cardID => delete selectedCards[cardID]);
        }
    }

    // Sell button adds an overlay to all the cards with a grey affect, and reveals the sellCards div
    // If cards still selected: reset sell text, remove small imgs, reset card quantities
    const sellButton = document.createElement("button");
    sellButton.classList.add("sell-button");
    sellButton.innerText = "Sell"
    sellButton.onclick = () => {
        sellCards.classList.toggle("hidden");
        if (Object.keys(selectedCards).length !== 0) {
            sellCards.querySelectorAll("img").forEach(img => img.remove());
            updateSellAmmount(null, null, true);
            userInfoJson.inventory.forEach(cardData => {
                const cardID = cardData.cardID;
                if (selectedCards[cardID] !== undefined) {
                    const cardElement = invCards.querySelector(".id_" + cardID);
                    const quantElement = cardElement.querySelector(".card-quantities");
                    quantElement.textContent = `×${cardData.quantity + selectedCards[cardID]}`;
                    cardElement.classList.remove("card-noquantity");
                    cardData.quantity += selectedCards[cardID];
                }
            })
            Object.keys(selectedCards).forEach(cardID => delete selectedCards[cardID]);
        }
        cards.forEach(createCardOverlay);
    }

    invWrapper.appendChild(sellButton);
    invWrapper.appendChild(sellCards);

    document.getElementById("mainContent").innerHTML = "";
    document.getElementById("mainContent").appendChild(inventory);
    return;
}

// ===== Loads friends screen =====
async function loadFriends() {
    const mainContent = document.getElementById("mainContent");
    mainContent.innerHTML = "";

    const page = document.createElement("div");
    page.classList.add("friendsPage");

    const title = document.createElement("h2");
    title.textContent = "Friends";
    page.appendChild(title);

    // create div for section under title
    const friendsDiv = document.createElement("div");
    friendsDiv.classList.add("friends-div");
    const friendsOptionsDiv = document.createElement("div");
    friendsOptionsDiv.classList.add("friends-options-div");
    page.appendChild(friendsDiv);

    // send friend request section
    const requestSection = document.createElement("div");
    requestSection.classList.add("friends-section");

    const requestTitle = document.createElement("h3");
    requestTitle.textContent = "Add a Friend";
    requestSection.appendChild(requestTitle);

    const requestInput = document.createElement("input");
    requestInput.type = "text";
    requestInput.placeholder = "Enter username...";
    requestSection.appendChild(requestInput);

    const requestButton = document.createElement("button");
    requestButton.textContent = "Send Request";
    requestButton.onclick = async () => {
        try {
            const result = await fetchJSON("api/user/friends/request", {
                method: "POST",
                body: { username: requestInput.value }
            });
            requestStatus.textContent = result.message;
            requestInput.value = "";
        } catch (error) {
            requestStatus.textContent = "Error sending request.";
        }
    };
    requestSection.appendChild(requestButton);

    const requestStatus = document.createElement("p");
    requestSection.appendChild(requestStatus);
    friendsOptionsDiv.appendChild(requestSection);

    // incoming friend requests section
    const friendsJson = await fetchJSON("api/user/friends");

    const incomingSection = document.createElement("div");
    incomingSection.classList.add("friends-section");

    const incomingTitle = document.createElement("h3");
    incomingTitle.textContent = "Incoming Friend Requests";
    incomingSection.appendChild(incomingTitle);

    //TODO: MAKE loadFriendRequests(friendsJson)) FUNCTION FOR BELOW

    if (friendsJson.friendRequests.length === 0) {
        const none = document.createElement("p");
        none.textContent = "No pending friend requests.";
        incomingSection.appendChild(none);
    } else {
        friendsJson.friendRequests.forEach(username => {
            const row = document.createElement("div");
            row.classList.add("friend-row");

            const name = document.createElement("span");
            name.textContent = username;
            row.appendChild(name);

            const acceptBtn = document.createElement("button");
            acceptBtn.textContent = "Accept";
            acceptBtn.onclick = async () => {
                await fetchJSON("api/user/friends/request", {
                    method: "PATCH",
                    body: { username, action: "accepted" }
                });
                loadFriends();
            };

            const rejectBtn = document.createElement("button");
            rejectBtn.textContent = "Reject";
            rejectBtn.onclick = async () => {
                await fetchJSON("api/user/friends/request", {
                    method: "PATCH",
                    body: { username, action: "rejected" }
                });
                loadFriends();
            };

            row.appendChild(acceptBtn);
            row.appendChild(rejectBtn);
            incomingSection.appendChild(row);
        });
    }
    friendsOptionsDiv.appendChild(incomingSection);
    friendsDiv.appendChild(friendsOptionsDiv);

    // current friends section
    const currentSection = document.createElement("div");
    currentSection.classList.add("friends-section");

    const currentTitle = document.createElement("h3");
    currentTitle.textContent = "Your Friends";
    currentSection.appendChild(currentTitle);

    //TODO: MAKE loadActiveFriends(friendsJson)) FUNCTION FOR BELOW
    if (friendsJson.friends.length === 0) {
        const none = document.createElement("p");
        none.textContent = "No friends yet.";
        currentSection.appendChild(none);
    } else {
        friendsJson.friends.forEach(username => {
            const row = document.createElement("div");
            row.classList.add("friend-row");

            const name = document.createElement("span");
            name.textContent = username;
            row.appendChild(name);

            const removeBtn = document.createElement("button");
            removeBtn.textContent = "Remove";
            removeBtn.onclick = async () => {
                await fetchJSON("api/user/friends", {
                    method: "DELETE",
                    body: { username }
                });
                loadFriends();
            };

            const tradeBtn = document.createElement("button");
            tradeBtn.textContent = "Trade";
            tradeBtn.onclick = () => loadSendTrade(username);
            row.appendChild(tradeBtn);
            row.appendChild(removeBtn);
            currentSection.appendChild(row);
        });
    }
    friendsDiv.appendChild(currentSection);

    mainContent.appendChild(page);
}

// ===== Loads trade screen showing outgoing/incoming trade offers =====
async function loadTrades() {
    const mainContent = document.getElementById("mainContent");
    mainContent.innerHTML = "";

    const page = document.createElement("div");
    page.classList.add("tradesPage");

    const title = document.createElement("h2");
    title.textContent = "Trades";
    page.appendChild(title);
    const tradesDiv = document.createElement("div");
    tradesDiv.classList.add("trades-div");
    page.appendChild(tradesDiv);

    const tradesJson = await fetchJSON("api/user/trades");

    // incoming trades
    const incomingSection = document.createElement("div");
    incomingSection.classList.add("trades-section");

    const incomingTitle = document.createElement("h3");
    incomingTitle.textContent = "Incoming Trade Requests";
    tradesDiv.appendChild(incomingTitle);

    if (tradesJson.incoming.length === 0) {
        const none = document.createElement("p");
        none.textContent = "No incoming trades.";
        incomingSection.appendChild(none);
    } else {
        tradesJson.incoming.forEach(async (trade) => {
            const row = await createTradeCard(trade, true);
            row.classList.add("trade-row");
            incomingSection.appendChild(row);
        });
    }
    tradesDiv.appendChild(incomingSection);

    // outgoing trades
    const outgoingSection = document.createElement("div");
    outgoingSection.classList.add("trades-section");

    const outgoingTitle = document.createElement("h3");
    outgoingTitle.textContent = "Outgoing Trade Requests";
    tradesDiv.appendChild(outgoingTitle);

    if (tradesJson.outgoing.length === 0) {
        const none = document.createElement("p");
        none.textContent = "No outgoing trades.";
        outgoingSection.appendChild(none);
    } else {
        tradesJson.outgoing.forEach(async (trade) => {
            const row = await createTradeCard(trade, false);
            outgoingSection.appendChild(row);
        });
    }
    tradesDiv.appendChild(outgoingSection);

    mainContent.appendChild(page);
}

// ===== Loads screen when sending a trade =====
async function loadSendTrade(receiverUsername) {
    const mainContent = document.getElementById("mainContent");
    mainContent.innerHTML = "";

    const userJson = await fetchJSON("api/user/");
    const receiverJson = await fetchJSON(`api/user/${receiverUsername}`);

    const page = document.createElement("div");
    page.classList.add("sendTradePage");

    const title = document.createElement("h2");
    title.textContent = `Send Trade to ${receiverUsername}`;
    page.appendChild(title);

    const sendTradeDiv = document.createElement("div");
    sendTradeDiv.classList.add("sendTrade-div");
    page.appendChild(sendTradeDiv);

    // your cards
    const yourSection = document.createElement("div");
    yourSection.classList.add("trade-card-section");

    const yourTitle = document.createElement("h3");
    yourTitle.textContent = "Your Cards (enter how many to offer)";
    yourSection.appendChild(yourTitle);

    let senderCardsDiv = document.createElement("div");
    senderCardsDiv.classList.add("sendtrade-cards");
    let senderSmallCardsDiv = document.createElement("div");
    senderSmallCardsDiv.classList.add("sendtrade-smallcards");
    senderSmallCardsDiv.classList.add("sendtrade-smallcards-sender");
    yourSection.appendChild(senderCardsDiv);
    yourSection.appendChild(senderSmallCardsDiv);

    const senderCards = [];
    userJson.inventory.forEach(async (card) => {
        const cardElement = await createCard(card, null, true, senderCards, ".sendtrade-smallcards-sender");
        cardElement.classList.add("card-sendtrade");
        senderCardsDiv.appendChild(cardElement)
    });
    sendTradeDiv.appendChild(yourSection);

    // their cards
    const theirSection = document.createElement("div");
    theirSection.classList.add("trade-card-section");

    const theirTitle = document.createElement("h3");
    theirTitle.textContent = `${receiverUsername}'s Cards (enter how many to request)`;
    theirSection.appendChild(theirTitle);

    const receiverCardsDiv = document.createElement("div");
    receiverCardsDiv.classList.add("sendtrade-cards");
    receiverSmallCardsDiv = document.createElement("div");
    receiverSmallCardsDiv.classList.add("sendtrade-smallcards");
    receiverSmallCardsDiv.classList.add("sendtrade-smallcards-receiver");
    theirSection.appendChild(receiverCardsDiv);
    theirSection.appendChild(receiverSmallCardsDiv);

    const receiverCards = [];
    receiverJson.inventory.forEach(async (card) => {
        const cardElement = await createCard(card, null, true, receiverCards, ".sendtrade-smallcards-receiver");
        cardElement.classList.add("card-sendtrade");
        receiverCardsDiv.appendChild(cardElement)
    });
    sendTradeDiv.appendChild(theirSection);

    const status = document.createElement("p");
    sendTradeDiv.appendChild(status);

    const sendBtn = document.createElement("button");
    sendBtn.textContent = "Send Trade Request";
    sendBtn.onclick = async () => {
        if (senderCards.length === 0 && receiverCards.length === 0) {
            status.textContent = "Please select at least one card to trade.";
            return;
        }

        try {
            await fetchJSON("api/user/trade", {
                method: "POST",
                body: { receiverUsername, senderCards, receiverCards }
            });
            status.textContent = "Trade request sent!";
        } catch (error) {
            status.textContent = "Error sending trade.";
        }
    };

    const buttonsDiv = document.createElement("div");
    buttonsDiv.classList.add("sendtrade-buttons-div")
    const backBtn = document.createElement("button");
    backBtn.textContent = "Back to Friends";
    backBtn.onclick = loadFriends;
    buttonsDiv.appendChild(sendBtn);
    buttonsDiv.appendChild(backBtn);
    sendTradeDiv.appendChild(buttonsDiv);

    mainContent.appendChild(page);
}


module.exports = { loadStore, loadPack, openPack };