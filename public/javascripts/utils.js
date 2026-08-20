/**
 * Loads the store page displaying all buyable packs.
 * @param {string} route -
 * @param {Object} options - Request options that includes fields to modify the response body, method and headers.
 *                           If not define, uses defaults outlined in fetch()
 * @returns {Promise<Object>} - The resulting JSON promise
 * @throws {Error} - If the server is unreachable, response is not JSON, or response status shows an error code
 */
async function fetchJSON(route, options) {
    let response
    try {
        response = await fetch(route, {
            method: options && options.method ? options.method : "GET",
            body: options && options.body ? JSON.stringify(options.body) : undefined,
            headers: options && options.body ? { 'Content-Type': 'application/json' } : undefined
        })
    } catch (error) {
        displayError()
        throw new Error(
            `Error fetching ${route} with options: ${options ? JSON.stringify(options) : options}
             No response from server (failed to fetch)`)
    }
    let responseJson;
    try {
        responseJson = await response.json();
    } catch (error) {
        let responseText = await response.text();
        displayError()
        throw new Error(
            `Error fetching ${route} with options: ${options ? JSON.stringify(options) : options}
            Status: ${response.status}
            Response wasn't json: ${responseText ? JSON.stringify(responseText) : responseText}`)
    }
    if (response.status < 200 || response.status >= 300 || responseJson.status == "error") {
        displayError()
        throw new Error(
            `Error fetching ${route} with options: ${options ? JSON.stringify(options) : options}
            Status: ${response.status}
            Response: ${responseJson ? JSON.stringify(responseJson) : responseJson}`)
    }
    return responseJson
}

/**
 * Creates and displays a generic error message to the DOM
 */
async function displayError() {
    const mainContent = document.getElementById("mainContent");
    mainContent.innerHTML = "";
    const errorDiv = document.createElement('div');
    errorDiv.id = 'error-div';
    errorDiv.innerText = 'Error: action failed (see console for more information)';
    errorDiv.style.opacity = 1
    mainContent.appendChild(errorDiv);
}

/**
 * Dynamically displays and changes value of sell amount as user adds/removes cards to sell in the inventory
 * @param {boolean} add - True adds to total, false subtracts from total
 * @param {string} rarity - The rarity of the card to sell
 * @param {boolean} reset - If true, count resets to 0
 */
function updateSellAmmount(add, rarity, reset) {
    const sellText = document.querySelector(".sell-text");
    let text = sellText.textContent;
    const currentPrice = parseInt(text.replace("Sell for ", "").replace("?", ""), 10);
    const amount = (reset ? 0 : currentPrice + ((add ? 1 : -1) * getRarityPrice(rarity)));
    sellText.textContent = `Sell for ${amount}?`
}

// Returns the price based on the rarity given

/**
 * Returns card price based on the rarity given
 * @param {string} rarity - The provided rarity level
 * @returns {number} - Returns the corresponding price of the provided rarity
 */
function getRarityPrice(rarity) {
    const rarityPrices = {
        "Common": 10,
        "Uncommon": 25,
        "Rare": 50,
        "Ultra-Rare": 100,
        "Legendary": 250
    };
    return rarityPrices[rarity];
}

// Creates a card overlay for a given card DOM element

/**
 * Creates a card overlay for a given card DOM element
 * @param {HTMLDivElement} card - The card element to apply the overlay to
 */
function createCardOverlay(card) {
    card.classList.toggle("card-sell")
    let overlay = card.querySelector(".card-sell-icon");
    if (!overlay) {
        overlay = document.createElement("div");
        const text = document.createElement("div");
        const icon = document.createElement("div");
        text.textContent = "Sell for " + getRarityPrice(card.classList[1].replace("rarity_", ""));
        icon.textContent = "+";
        overlay.appendChild(text);
        overlay.appendChild(icon);
        overlay.classList.add("card-sell-icon");
        card.appendChild(overlay);
    } else overlay.remove();
}

/**
 * Sets the provided button as the "active" button by removing the "active" CSS class from
 * all other buttons and assigning it to the provided button (makes it darker when selected)
 * @param {HTMLDivElement} clickedButton
 */
function setActiveButton(clickedButton) {
  document.querySelectorAll(".side-button").forEach(btn => {
    btn.classList.remove("active");
  });

  clickedButton.classList.add("active");
}

// Returns a string of cards, given an object with card name : quantity format

/**
 * Returns a string of cards, given an object of cards and their quantities
 * @param {Object} cards - A object containing card names and corresponding quantities in the inventory
 * @returns {string} - A string with card names
 */
function formatCardNames(cards) {
    let names = Object.keys(cards);
    let newNames = [];
    names.forEach((name) => {
        newNames.push(((cards[name] > 1) ? cards[name] + " × " + name : name));
    })
    return newNames.join(", ")
}


/**
 * Resets the mainContent div and replaces the contents with the newContent given
 * @param {HTMLElement} newContent - A DOM Element that will be appended to mainContent
 */
function resetMainContent(newContent) {
    const mainContent = document.getElementById("mainContent");
    mainContent.innerHTML = "";
    mainContent.appendChild(newContent);
    mainContent.setAttribute("tabindex", "-1");
}


/**
 * Returns a DOM Element with the given element type and class name
 * @param {String} elementType - A string of the element type wanted
 * @param {String} className - A string of the class wanted
 * @returns {HTMLElement} - The element created with the given specifications
 */
function createElementWithClass(elementType, className) {
    const newElement = document.createElement(elementType);
    if (className) newElement.classList.add(className);
    return newElement;
}


/**
 * Returns a DOM Element with the given element type and class name,
 * and appends it to the given parent
 * @param {HTMLElement} parent - A DOM Element that will be the parent of the new element
 * @param {String} elementType - A string of the element type wanted
 * @param {String} className - A string of the class wanted
 * @returns {HTMLElement} - The element created with the given specifications
 */
function createChildElement(parent, element, className) {
    const newElement = document.createElement(element);
    if (className) newElement.classList.add(className);
    if (parent) parent.appendChild(newElement);
    return newElement;
}


module.exports = { fetchJSON, resetMainContent, createElementWithClass, createChildElement };