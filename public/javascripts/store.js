const VANILLA_TILT_SETTINGS = {
    max: 0.1,
    speed: 400,
    glare: true,
    "max-glare": 0.4,
}


/**
 * Loads the store page displaying all buyable packs.
 */
async function loadStore() {
    const storeJson = await fetchJSON(`api/store/packs`);
    const userJson = await fetchJSON(`api/user/`);

    let currency = userJson.currency;

    //make elements of everything in the store below:
    const store = createElementWithClass("div", "store")

    const storeTitle = createChildElement(store, "div", "storeTitle");

    const title = createChildElement(storeTitle, "h2", null);
    title.textContent = "Pack Store!";
    const currencyDiv = createChildElement(storeTitle, "div", "currency");

    const dubcoinImg = createChildElement(currencyDiv, "img");
    dubcoinImg.src = `images/graphics/dubcoin.png`;
    dubcoinImg.alt = `Graphic of a DubCards style coin.`;
    const currencyText = createChildElement(currencyDiv, "p");
    currencyText.textContent = currency;

    const packsContainer = createChildElement(store, "div", "packs");

    //for each in the json, add a pack as a child to the packs container
    storeJson.forEach(packData => {
        packsContainer.appendChild(createPack(packData));
    });

    resetMainContent(store);
}

/**
 * Loads pack data and uses helper function to build corresponding elements for display on the store page for a particular pack
 * @param {string} packID - The id of the pack to be displayed (pack._id in MongoDB)
 */
async function loadPack(packID) {
    try {
        const packJSON = await fetchJSON(`api/store/packs/` + packID);
        const userJSON = await fetchJSON(`api/user/`);

        const packPage = createElementWithClass("div", "packPage");


        packPageLeft(packPage, packJSON, userJSON, packID);

        packPageRight(packPage, packJSON);

        resetMainContent(packPage);
    } catch (error) {
        throw error;
    }
}

/**
 * Helper fuction that renders the left side of the pack information page.
 * @param {HTMLDivElement} packPage - The packPage div which elements will be rendered onto
 * @param {Object} packJSON - Information about the pack being rendered
 * @param {Object} userJSON - Information about the user
 * @param {string} packID - The ._id of the pack
 */
function packPageLeft(packPage, packJSON, userJSON, packID){
        const packPageLeft = createChildElement(packPage, "div", "packPageLeft");

        const titleWrapper = createChildElement(packPageLeft, "div", null);
        const title = createChildElement(titleWrapper, "h1", null);
        title.textContent = packJSON.name.toUpperCase();

        const packImg = createChildElement(packPageLeft, "img", null);
        packImg.src = `images/packs/${packJSON._id}.png`;
        packImg.alt = `Picture of the specific pack.`;

        const buyButton = createChildElement(packPageLeft, "button", null);
        let currency = userJSON.currency;
        let packPrice = packJSON.price;

        if (currency >= packPrice) {
            buyButton.textContent = "BUY";
            buyButton.setAttribute("aria-label", `Purchase a ${packJSON.name} pack`);
            buyButton.onclick = () => openPack(packID, packJSON.name);
            buyButton.setAttribute("data-tilt", "");
            buyButton.setAttribute("data-tilt-scale", "1.05");
            buyButton.classList.add("buyButton");
        } else {
            buyButton.textContent = "Not Enough Coins..."
            buyButton.setAttribute("aria-label", `Not enough coins to purchase a ${packJSON.name} pack`);
            buyButton.classList.add("insufficientCurrencyButton");
        }

    const priceDiv = createChildElement(packPageLeft, "div", "packPriceDiv");
    const priceText = createChildElement(priceDiv, "h2", null);
    priceText.textContent = packJSON.price;
    const dubcoin = createChildElement(priceDiv, "img", null);
    dubcoin.src = `images/graphics/dubcoin.png`;

    VanillaTilt.init(buyButton, VANILLA_TILT_SETTINGS);
}

/**
 * Helper function that renders the right side of the pack information page.
 * @param {HTMLDivElement} packPage - The packPage div which elements will be rendered onto
 * @param {*} packJSON - Information about the pack being rendered
 */
function packPageRight(packPage, packJSON){
    const packPageRight = createChildElement(packPage, "div", "packPageRight");

    const packDesc = createChildElement(packPageRight, "div", "packDesc");

    const descTitle = createChildElement(packDesc, "h1", null);
    descTitle.textContent = "DESCRIPTION";
    const descText = createChildElement(packDesc, "p", null);
    descText.textContent = packJSON.description;

    const packRarities = createChildElement(packPageRight, "div", "packRarities");

    const rarityTitle = createChildElement(packRarities, "h2", null);
    rarityTitle.textContent = "Rarity Chances";
    const rarityList = createChildElement(packRarities, "ul", null);
    Object.entries(packJSON.rarities).forEach(([rarity, weight]) => {
        const li = createChildElement(rarityList, "li", null);
        li.textContent = `${rarity}: ${weight}%`;
    });
}

/**
 * Loads a page with all received cards after user purchases a pack
 * @param {string} packID - The id of the pack that was purchased (pack._id in MongoDB)
 * @param {string} packName - The name of the pack that was purchased (pack.name in MongoDB)
 */
async function openPack(packID, packName) {
    try {
        const packOpeningPage = createElementWithClass("div", "packOpeningPage");

        const title = createChildElement(packOpeningPage, "h2", null);
        title.textContent = `Cards received from ${packName}:`;

        const receivedCardsDiv = createChildElement(packOpeningPage, "div", null);
        receivedCardsDiv.id = "received-cards-div";

        const returnButton = createChildElement(packOpeningPage, "button", null);
        returnButton.setAttribute("aria-label", `Return to store`);
        returnButton.textContent = "Return To Store";
        returnButton.addEventListener("click", loadStore);

        const cardsArray = await fetchJSON(`api/store/packs/` + packID, {
            method: "POST",
            body: {}
        });

        if (cardsArray.length < 1) {
            throw new Error("Cards array request returned an empty array!");
        }

        for (const card of cardsArray) {
            let cardElement = await createRevealCard(card);
            receivedCardsDiv.appendChild(cardElement);
        }

        resetMainContent(packOpeningPage);
    } catch (error) {
        throw error;
    }
}

/**
 * Creates a pack Div Element for a specific pack to display in the store
 * @param {Object} packData - The ID of the pack to open
 * @param {boolean} [tilt=true] - Boolean stating whether to apply VanillaTilt animations or not. Default is true
 * @returns {HTMLDivElement} - The final pack div after creation
 */
function createPack(packData, tilt = true) {

    const pack = createElementWithClass("div", "cardPack");
    pack.id = `pack-${packData._id}`;

    //Card img aka first half of the cardpack div
    const packImg = createChildElement(pack, "img", null);
    packImg.src = `../images/packs/${packData._id.toString()}.png`;
    packImg.alt = `Picture of a specific pack.`;
    packImg.setAttribute("data-tilt-scale", "1.05");

    //subtext aka second half of the cardpack div
    const subtext = createChildElement(pack, "div", "cardPackSubtext");

    const cardTitle = createChildElement(subtext, "strong", null);
    cardTitle.textContent = packData.name;
    const subtextDiv = createChildElement(subtext, "div", null);

    const price = createChildElement(subtextDiv, "p", null);
    price.textContent = `Price: ${packData.price}`;
    const buyButton = createChildElement(subtextDiv, "button", null);
    buyButton.textContent = "View";
    buyButton.setAttribute("aria-label", `View ${packData.name} pack`);
    buyButton.setAttribute("data-tilt", "");
    buyButton.setAttribute("data-tilt-scale", "1.05");
    buyButton.addEventListener("click", async () => {
        loadPack(packData._id);
    })

    if (tilt) {
        VanillaTilt.init(packImg, VANILLA_TILT_SETTINGS);
        VanillaTilt.init(buyButton, VANILLA_TILT_SETTINGS);
    }

    return pack;
}

module.exports = { loadStore, loadPack, openPack, createPack };