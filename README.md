## DubCards by Diego Licea, Lance Santos, Josh Lee and Ryan Hoang.

This project is an express and html/css/js app that allows users to play a UW themed card game.  
Refactored, tested and report made by Lance Santos and Diego Licea.

This project was coded and presented in Winter 2026; analyzed and refactored in Spring 2026.

# System Architecture Report

## Code Structure Analysis

### Architectural Elements

#### Figure 1: Architectural Diagram
![System Architecture Diagram for DubCards in component view.](/images/ArchitectureDiagram.png)
<sub> System Architecture Diagram for DubCards in component view. </sub> <br><br>

This diagram is included to see the architectural elements, relationships and dependencies in a visual view.
From a broad component view, the architecture has three main components: Web Browser, Users and "Cards and Packs."
The Web Browser is written in standard html, js and css Front-end that connects to the Express/Node.js Back-end.
The Users and "Cards and Packs" components are written onto a Express/Node.js Back-end, with a MongoDB connection. <br>

#### This table is a list of all architectural elements in the project:

| Architectural Element | Purpose | Relationships/Dependencies | Location |
|-----------------------|---------|----------------------------|----------|
| Web Browser / Front-end | Display the DubCards Application and provide interacivity to the user. | Calls the Cards / Packs Element and the Users Element | /public |
| Users (DB and API) | The database and API calls that save and get information related to the user. | POST requests from Packs element / GET requests from Trading/Inventory parts of Web | /app/routes and /app/controllers
| Cards and Packs (DB and API) | The database and API calls that relate to DubCards' packs and cards | POST requests from packs to Users / GET requests from Inventory/Store parts of web / Packs controllers generate openings using Cards data | /app/routes and /app/controllers


### Process Flows

##### Figure 2: Data Flow Diagram
![Data Flow Diagram for DubCards starting from the main screen.](/images/DataFlowDiagram.png)
<sub> Data Flow Diagram for DubCards starting from the main screen </sub> <br><br>

This diagram is included to see how data flows in a visual view. There are three main sections of the data flow.
The main screen is the starting point. The main screen branches off into the navbar, sidebar and content div.
The content div then branches into the six different screens available to the user. Each of the six screens
contain unique content showcased to the user regarding logging in, Inventory, Pack Store, Trades, Friends,
and Account information. Each screen has its own data that is being represented in each screen. <br>

#### The data flows in such nature:

1. The Main Screen flows into the Sidebar, Navbar, and Content Div.

---
In the Main Screen:
1. The Sidebar contains buttons for the Pack Store, Inventory, Trades, Friends, and Account that updates the Content Div.

2. The Navbar contains the Microsoft Login Button that performs a login/register account, which adds a user to the database if registering.

3. The Content Div flows into many screens: Please Login, Inventory, Pack Store, Trades, Friends, and Account.

---
In the Content Div:
1. The Please Login Screen is prompted if the user is not logged in.

2. The Inventory Screen allows users to see owned cards then sell them for currency.

3. The Pack Store Screen allows users to view the Packs. If the user has enough currency, they can buy packs which adds the cards to their inventory. Packs contain the rarities, price, and description of the pack.

4. The Trades Screen allows the user to see outgoing and incoming trades. Incoming trades can be accepted or rejected, which updates card ownership or does nothing respectively, after which the trade is concluded.

5. The Friends Screen allows the user to search usernames, then send friend requests. It also allows the user to see incoming friend requests, which can be accepted to be added to the friends list. Lastly, it allows the user to see friends list, then remove or send a trade. Sending a trade adds to outgoing trades.

6. The Account Screen allows the user to see account info, which includes the user's username, email, cards info, and date joined.



## Architecture Assessment - Front-end Store Page

| Structural Problem | Type | Description | Location | Function(s) | Fix |
|--------------------|------|-------------|----------|-------------|-----|
| Duplicate Code | Code Smell | Dom manipulation has repeated createElements, textContent and appendChild lines, making the code repeated and messy. | store.js, utils.js | createPack, loadStore, loadPack, loadInventory. displayError | Used Extract Method to create the createElementWithClass and createChildElement functions. |
| Duplicate Code | Code Smell | Some functions have duplicate code of get maincontent div, reset it and append child to it. | store.js, utils.js | loadStore, loadPack, openPack | Used Extract Method to create a resetMainContent function. |
| Long Method | Code Smell | Many functions have too many lines. `loadPack` specifically has more than 100 lines. Manipulating DOM elements directly contributes to this, but functions can be extracted out of long methods. | store.js | createPack, loadStore, loadPack, loadInventory. | Used Extract Method to remove chunks of code that can be cut out into functions. |
| Divergent Change | Code Smell | VanillaTilt takes settings in the form of JSON. But each time VanillaTilt is called, the settings are coded again. | store.js | createPack, loadPack. | Used Extract Class to put the VanillaTilt settings into one VANILLA_TILT_SETTINGS JSON object that can be referenced. |
| WCAG Violations | Standards Violation | Images don't have alt text, buttons don't have aria labels, tab focus is lost when mainContent is reset. | store.js | createPack, loadStore, loadPack, loadInventory. | Included alt text, aria labels and reset tab focus when needed. |
| Confusing Variable Names | Readibility Concern | Some variable names on the front end are a little vague so to their function. | store.js | openPack | Renamed variable names to more correctly reflect the purpose
| Comments | Code Smell | Comments in some functions are inconsistent. Some have comments, others dont, and some are in different formats. | store.js, utils.js | createPack, displayError, fetchJSON, and others that have comments but have different formats. | Settled on 1 commenting format, and added efficient but informative comments above each function.

### Refactoring Notes

Since the store code was originally located across the index.js and components.js files, we transfered the store code into one store.js file. This makes the code much more readable and more well documented. Since our main focus was on the Store Page, we only refactored and assessed functions pertaining to the Store Page.

Some extracted functions were put into utils.js as it fits into "utilities" more semantically than the store.js file. These functions include the `resetMainContent`, `createElementWithClass` and `createChildElement` functions. Since these functions were added to the utils.js file, we also decided to apply our commenting format to the pre-existing functions located in the utils.js file, along with the newly extracted functions.

The structural problems that we found also apply to other files in the project. This means that settings such as `VANILLA_TILT_SETTINGS` or new functions such as `resetMainContent`, `createElementWithClass` and `createChildElement` can be used in other components or files in the future, if needed.

On the other side, structural problems that we were able to fix for the Store page, might not have been fixed for the whole system. A side effect of this is WCAG violations. Although we were able to implement alt text, aria-labels and things of that nature, users using screen readers may not be able to use tab to switch between screens through the navbar. This example and the other structure problems should be taken into account for future any refactoring.



## Testing

Testing is split into two Front-end and Back-end projects. This is because the express backend needs ESM modules support, while the frontend needs regular CJS imports.

To run frontend tests use: `npm run test:frontend`<br>
To run backend tests use: `npm run test:backend`<br>
To run all tests use: `npm run test`<br>

### Testing Coverage

The following commands will give coverage. Since the projects are split between module type, jest is unable to show full project coverage. The following commands only show coverage for frontend or backend, or update both sequentially. Test results are outputted into `/coverage/backend/` or `/coverage/frontend/`.

To see coverage for frontend tests use: `npm run test:frontend:coverage`<br>
To see coverage for backend tests use: `npm run test:backend:coverage`<br>
To see coverage for all tests use: `npm run test:coverage`<br>


### Current State

#### Tests Overview

Currently, there are tests for the "Cards and Packs" component and the Store page of the "Front-end/Web-Browser" component. The "Cards and Packs" component has 84.37% coverage, missing small tests such as error handling. The Store page of the "Front-end/Web-Browser" has full 100% coverage. Covering the whole store.js file. The "Front-end/Web-Browser" component also uses a function called `fetchJSON` in order to fetch and handle errors accordingly. Since this method is used as error handling, a test for `fetchJSON` is used to test for errors that happen throughout the "Front-end/Web-Browser" component.

In the Front-end, each function being tested is exported at the bottom of each js file using `module.exports`. The Back-end already uses ES Modules that export the controller functions natively.
Tests are written in Jest and uses mock data located in the `mock.data.js` of each test folder.


##### Front-end

| Test Name | File | Function(s) | Description |
|-----------|------|-------------|-------------|
| loadStore loads store, currency, packs and title correctly | store.test.js | loadStore() | Verifies the store page renders correctly, including title, currency display, and all pack elements. |
| loadStore uses fetchJSON to correctly catch and throw an error when fetch returns null | store.test.js | loadStore() | Verifies loadStore calls fetchJSON while loading store data. |
| loadPack shows pack image, price and name | store.test.js | loadPack() | Verifies the pack page renders the correct image, title, and pack price. |
| loadPack shows pack description and rarities | store.test.js | loadPack() | Verifies the pack description and rarity list render correctly. |
| loadPack buy button opens pack on click | store.test.js | loadPack(), openPack() | Verifies clicking the BUY button opens the pack opening screen. |
| loadPack buy button is disabled on insufficient currency | store.test.js | loadPack() | Verifies the insufficient currency button appears when the user lacks enough currency. |
| loadPack uses fetchJSON to correctly catch and throw an error when fetch returns null | store.test.js | loadPack() | Verifies loadPack calls fetchJSON while loading pack data. |
| loadPack correctly catches and throws an error when fetchJSON returns an incorrect value | store.test.js | loadPack() | Verifies loadPack rejects when fetchJSON returns invalid data. |
| openPack loads the pack opening screen correctly | store.test.js | openPack() | Verifies the pack opening screen renders correctly, including title, return button, and generated cards. |
| Pack opening screens return button reloads the store page | store.test.js | openPack(), loadStore() | Verifies clicking the return button reloads the store page. |
| openPack correctly catches and throws an error when fetchJSON returns an incorrect value | store.test.js | openPack() | Verifies openPack throws errors for invalid or empty fetch responses. |
| createPack creates a pack correctly | store.test.js | createPack() | Verifies pack cards render correctly with proper IDs, title, and image. |
| Clicking on the "view pack" button results in pack info being loaded | store.test.js | createPack(), loadPack() | Verifies clicking the View button loads the pack information page. |
| Cardpack VanillaTilt animation exists when tilt = true and vice versa | store.test.js | createPack() | Verifies VanillaTilt animation initialization and tilt attributes are applied correctly. |
| fetchJSON fetches json content correctly | utils.test.js | fetchJSON() | Verifies fetchJSON correctly fetches and parses JSON responses. |
| fetchJSON fetches text content correctly | utils.test.js | fetchJSON() | Verifies fetchJSON correctly handles plain text responses. |
| fetchJSON shows an error in html if there was an error in fetch | utils.test.js | fetchJSON(), displayError() | Verifies fetch failures display an error element in the DOM and throw an error. |
| test creating cards | components.test.js | createCard() | Verifies cards are created successfully using mock card data. |

##### Back-end

| Test Name | File | Model(s) | Description |
|-----------|------|----------|-------------|
| getCards returns all packs                  | cards.controller.js    | Card.model.js                  | Ensures all cards are returned when no query params are provided |
| getCards return from specific cardID        | cards.controller.js    | Card.model.js                  | Verifies filtering by a single `cardID` |
| getCards filters by cardIDs                 | cards.controller.js    | Card.model.js                  | Verifies filtering by multiple `cardIDs` |
| getCards filters by packID                  | cards.controller.js    | Card.model.js                  | Verifies filtering cards by `packID` |
| getPacks returns all packs                 | store.controller.js    | Pack.model.js                  | Ensures all packs are returned |
| getPack returns specific pack              | store.controller.js    | Pack.model.js                  | Verifies fetching a pack by `packID` |
| openPacks returns cards                    | store.controller.js    | Pack.model.js, Card.model.js, User.model.js | Simulates opening a pack, verifies card retrieval, user update, and currency deduction |

#### Coverage Report

##### Front-end

File           | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
---------------|---------|----------|---------|---------|--------------------------
All files      |   41.07 |    19.62 |   26.53 |   41.55 |
 components.js |    7.96 |     6.15 |    3.33 |    8.23 | 11-12,18-21,40-43,51-373
 store.js      |     100 |    85.71 |     100 |     100 | 243
 utils.js      |   32.65 |    31.42 |   22.22 |   32.65 | 19-21,27-28,51-103

##### Back-end

File                  | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------------|---------|----------|---------|---------|-------------------
All files             |   84.37 |    70.83 |     100 |   87.27 |
  cards.controller.js |    90.9 |      100 |     100 |    87.5 | 13
  store.controller.js |      82 |    61.11 |     100 |   86.36 | 11,22,35,43,49,84
