import { jest } from "@jest/globals";
import { mockCards } from "./mock.data.js";


jest.unstable_mockModule("../models/Card.model.js", () => ({default: { find: jest.fn() },}));

const { getCards } = await import("../controllers/cards.controller.js");

const { default: CardModel } = await import("../models/Card.model.js");


function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};


CardModel.find.mockImplementation((filter = {}) => {
  let cards = [...mockCards];

  if (filter.cardID?.$in) {
    cards = cards.filter(c =>
      filter.cardID.$in.includes(c.cardID)
    );
  } else if (filter.cardID) {
    cards = cards.filter(c => c.cardID === filter.cardID);
  }
  if (filter.packID) {
    cards = cards.filter(c => c.packID === filter.packID);
  }

  return Promise.resolve(cards);
});


test("getCards returns all packs", async () => {
  const req = { query : {} };
  const res = mockRes();

  await getCards(req, res);
  expect(CardModel.find).toHaveBeenCalled();
  expect(res.json).toHaveBeenCalledWith(mockCards);
});

test("getCards return from specific cardID", async () => {
  const req = { query: { cardID: "2" } };
  const res = mockRes();

  await getCards(req, res);
  expect(CardModel.find).toHaveBeenCalledWith({cardID: "2"});
  expect(res.json).toHaveBeenCalledWith([mockCards[1]]);
});

test("getCards filters by cardIDs", async () => {
  const req = { query: { cardIDs: "1,3" } };
  const res = mockRes();

  await getCards(req, res);
  expect(CardModel.find).toHaveBeenCalledWith({cardID: { $in: ["1", "3"] }});
  expect(res.json).toHaveBeenCalledWith([mockCards[0], mockCards[2]]);
});

test("getCards filters by packID", async () => {
  const req = { query: { packID: "pack1" } };
  const res = mockRes();

  await getCards(req, res);
  expect(CardModel.find).toHaveBeenCalledWith({packID: "pack1"});
  expect(res.json).toHaveBeenCalledWith([mockCards[0], mockCards[1]]);
});