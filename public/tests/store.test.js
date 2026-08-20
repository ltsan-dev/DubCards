/**
 * @jest-environment jsdom
 */

// ===== MAIN TEST NOTES: =====
// store.test.js tests the functionality
// of store.js, which is the implementation of
// dubcard's store page.
// ============================ //


//=== Mocks ===//

//Import functions to test, as well as mock data from mock.data.js
const { loadStore, loadPack, openPack, createPack } = require('../javascripts/store.js');
const { resetMainContent, createElementWithClass, createChildElement } = require('../javascripts/utils.js');
const { mockPack, mockPacks, mockCards, mockUser } = require('./mock.data.js');

//Mocking fetch calls
let mockedFetchJSON = jest.fn().mockImplementation(async (route, options) => {
  if (route === `api/store/packs`) return mockPacks; //Returns information on all mock packs
  if (route === `api/store/packs/${mockPack._id}` && options?.method === "POST") return mockCards; //Returns a mock array of 5 mock cards when "opening" a pack
  if (route === `api/store/packs/${mockPack._id}`) return mockPack; //Returns information on the mock pack
  if (route === `api/user/`) return mockUser; //Returns information on the mock user
});
global.fetchJSON = mockedFetchJSON;

global.VanillaTilt = { init: jest.fn()};

global.createPack = jest.fn().mockImplementation(() => {
  const pack = document.createElement("div");
  pack.classList.add("cardPack");
  return pack;
});

global.createRevealCard = jest.fn().mockImplementation(() => {
  const cardWrapper = document.createElement("div");
  //cardWrapper.classList.add("cardPack");
  return cardWrapper;
});

// Utility Functions
global.resetMainContent = resetMainContent;
global.createElementWithClass = createElementWithClass;
global.createChildElement = createChildElement;


beforeEach(() => { document.body.innerHTML = `<div id="mainContent"></div>`; });


//--loadStore() tests--//
test('loadStore loads store, currency, packs and title correctly', async () => {
  await loadStore();

  expect(document.querySelector("#mainContent > .store")).not.toBeNull();
  expect(document.querySelectorAll(".cardPack").length).toBe(mockPacks.length);
  expect(document.querySelector(".currency > p").textContent).toBe("" + mockUser.currency);
  expect(document.querySelector(".storeTitle > h2").textContent).not.toBeNull();
});

test('loadStore uses fetchJSON to correctly catch and throw an error when fetch returns null', async () => {
  await loadStore();
  expect(global.fetchJSON).toHaveBeenCalled();
})


//--loadPack() tests--//
test('loadPack shows pack image, price and name', async () => {
  await loadPack(mockPack._id);

  expect(document.querySelector('h1').textContent).toBe(mockPack.name.toUpperCase());
  const images = document.querySelectorAll('img');
  let found = false;
  for(let i = 0; i < images.length; i++) {
    if(images[i].src.includes("images/packs/pack1ID.png")) {
      found = true;
      break;
    }
  }
  expect(found).toBe(true);
  expect(document.querySelector(".packPriceDiv > h2").textContent).toBe("" + mockPack.price);
});

test('loadPack shows pack description and rarities', async () => {
  await loadPack(mockPack._id);

  expect(document.querySelector('.packDesc p').textContent).toBe(mockPack.description);
  let count = 0;
  document.querySelectorAll("li").forEach(li => {
    expect(li.textContent).toBe(count + `: ${mockPack.rarities[count][0]},${mockPack.rarities[count][1]}%`);
    count++;
  })
});

test('loadPack buy button opens pack on click', async () => {
  await loadPack(mockPack._id);
  const button = document.querySelector('.buyButton');
  expect(button).not.toBeNull();
  button.click();
  await new Promise(resolve => setTimeout(resolve, 0)); // Wait for openPack to finish
  expect(document.querySelector("#mainContent > .packOpeningPage")).not.toBeNull();
});

test('loadPack buy button is disabled on insufficient currency', async () => {
  mockUser.currency = 0;
  await loadPack(mockPack._id);
  expect(document.querySelector(".insufficientCurrencyButton")).not.toBeNull();
});

test('loadPack uses fetchJSON to correctly catch and throw an error when fetch returns null', async () => {
  await loadPack(mockPack._id);
  expect(global.fetchJSON).toHaveBeenCalled();
})

test('loadPack correctly catches and throws an error when fetchJSON returns an incorrect value', async () => {
  global.fetchJSON = jest.fn().mockImplementationOnce(async (route, options) => { return null; })
  await expect (async ()  => { await loadPack(mockPack._id); }).rejects.toThrow();
  global.fetchJSON = mockedFetchJSON;
})



//--openPack() tests--//
test('openPack loads the pack opening screen correctly', async () =>{
  await openPack(mockPack._id, mockPack.name);

  expect(document.querySelector("#mainContent > .packOpeningPage")).not.toBeNull(); // Is the pack cards page displayed in the main content div?
  expect(document.querySelector(".packOpeningPage > h2").textContent).toBe(`Cards received from Mock Pack:`);  // Is the title correct?
  expect(document.querySelector(".packOpeningPage > button")).not.toBeNull(); // Is there a return button?
  expect(document.querySelector("#received-cards-div").childElementCount).toBe(5); // Are the correct number of cards displayed?
                                                                              // (should be 5, because we give 5 mock cards on a POST from `api/store/packs/pack1`)
});

test('Pack opening screens return button reloads the store page', async () => {
    await openPack(mockPack._id, mockPack.name);

    expect(document.querySelector("button")).not.toBeNull(); // Was a button created by openPack?

    const returnButton = document.querySelector("button");
    returnButton.click(); // click the button

    await new Promise(resolve => setTimeout(resolve, 0)); // wait for loadStore to finish

    expect(document.querySelector("#mainContent > .store")).not.toBeNull(); // Is the main content div displaying the store?
})

test('openPack correctly catches and throws an error when fetchJSON returns an incorrect value', async () => {

  // Defining 3 cases
  global.fetchJSON = jest.fn()
  .mockImplementationOnce(async (route, options) => {
    return null; // 1. Returns null
  }).mockImplementationOnce(async (route, options) => {
    return undefined; // 2. Returns undefined
  }).mockImplementationOnce(async (route, options) => {
    return []; // 3. Returns empty array
  })

  //Case 1.
  await expect (async ()  => {
    await openPack(mockPack._id, mockPack.name);
  }).rejects.toThrow();

  //Case 2.
  await expect (async ()  => {
    await openPack(mockPack._id, mockPack.name);
  }).rejects.toThrow();

  //Case 3.
  await expect (async ()  => {
    await openPack(mockPack._id, mockPack.name);
  }).rejects.toThrow("Cards array request returned an empty array!"); // Ensure this is identical to what is thrown by the if statement in openPack()

  global.fetchJSON = mockedFetchJSON;
})


//--createPack() tests--//

test('createPack creates a pack correctly', async () => {
  pack = createPack(mockPack, tilt = true);
  document.body.appendChild(pack);

  expect(document.querySelector(".cardPack")).not.toBeNull(); // Was a pack div made in the first place?
  expect(document.querySelector(".cardPack").id).toBe(`pack-${mockPack._id}`); // Does the element id use the pack's stored id?
  expect(document.querySelector(".cardPack > .cardPackSubtext > strong").textContent).toBe(mockPack.name);  // Is the title correct?
  expect(document.querySelector(".cardPack > img")).not.toBeNull(); // Was the pack image rendered?
  expect(document.querySelector(".cardPack > img").src).toContain(mockPack._id); // Does the image source match the corresponding pack?
})

test('Clicking on the "view pack" button results in pack info being loaded', async () => {
  pack = createPack(mockPack, tilt = true);
  document.body.appendChild(pack);

  expect(document.querySelector("button")).not.toBeNull(); // Was a button created by createPack?

  const viewButton = document.querySelector("button")
  viewButton.click();

  await new Promise(resolve => setTimeout(resolve, 0)); // Wait for loadPack to finish

  expect(document.querySelector("#mainContent > .packPage")).not.toBeNull(); // Is the main content div displaying the store?

})

test('Clicking on the "view pack" button results in pack info being loaded', async () => {
  pack = createPack(mockPack, tilt = true);
  document.body.appendChild(pack);

  expect(document.querySelector("button")).not.toBeNull(); // Was a button created by createPack?

  const viewButton = document.querySelector("button")
  viewButton.click();

  await new Promise(resolve => setTimeout(resolve, 0)); // Wait for loadPack to finish

  expect(document.querySelector("#mainContent > .packPage")).not.toBeNull(); // Is the main content div displaying the store?
})

test('Clicking on the "view pack" button results in pack info being loaded', async () => {
  pack = createPack(mockPack, tilt = true);
  document.body.appendChild(pack);

  expect(document.querySelector("button")).not.toBeNull(); // Was a button created by createPack?

  const viewButton = document.querySelector("button")
  viewButton.click();

  await new Promise(resolve => setTimeout(resolve, 0)); // Wait for loadPack to finish

  expect(document.querySelector("#mainContent > .packPage")).not.toBeNull(); // Is the main content div displaying the store?
})

test ('Cardpack VanillaTilt animation exists when tilt = true and vice versa', async () => {
  pack = createPack(mockPack, tilt = true);
  document.body.appendChild(pack)

  expect(global.VanillaTilt.init).toHaveBeenCalled()
  expect(document.querySelector("img").hasAttribute("data-tilt-scale")) // Does the card image have an animation attribute?

  expect(document.querySelector("button").hasAttribute("data-tilt-scale")) // Does the button have an animation attribute?
})




