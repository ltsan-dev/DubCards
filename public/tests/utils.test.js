/**
 * @jest-environment jsdom
 */

// ===== MAIN TEST NOTES: =====
// utils.test.js tests the functionality
// of the general utility functions
// located in utils.js.
// ============================ //

const { fetchJSON } = require('../javascripts/utils.js');

beforeEach(() => { document.body.innerHTML = ` <div id="mainContent"></div>`;});



//--fetchJSON() tests--//
test('fetchJSON fetches json content correctly', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ data: "correct" }) }));
  const data = await fetchJSON();
  expect(global.fetch).toHaveBeenCalled();
  expect(data).toEqual({ data: "correct" });
});

test('fetchJSON fetches text content correctly', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve("correct") }));
  const data = await fetchJSON();
  expect(global.fetch).toHaveBeenCalled();
  expect(data).toEqual("correct");
});

test('fetchJSON shows an error in html if there was an error in fetch', async () => {
  global.fetch = jest.fn().mockRejectedValue( new Error("Network error") );
  await expect (async ()  => { await fetchJSON(); }).rejects.toThrow();
  expect(document.querySelector("#error-div")).not.toBeNull();
  expect(document.querySelector("#error-div").textContent).not.toBeNull();
});