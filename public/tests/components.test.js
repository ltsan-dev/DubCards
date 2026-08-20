/**
 * @jest-environment jsdom
 */

const { createCard } = require('../javascripts/components');
const { mockCard } = require('./mock.data.js');

global.VanillaTilt = {
  init: jest.fn()
};

test('test creating cards', async () => {

  const mockFavorites = [1];  // array, not object
  const selectedCards = {};

  const card = await createCard(mockCard, mockFavorites, true, selectedCards);
  expect(card).toBeDefined();
});