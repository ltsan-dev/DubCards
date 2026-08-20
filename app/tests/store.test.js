import { jest } from "@jest/globals";
import { mockPack, mockCards, mockUser } from "./mock.data.js";
import { AuthContext } from "msal-node-wrapper";


jest.unstable_mockModule("../models/Card.model.js", () => ({default: { find: jest.fn() },}));
jest.unstable_mockModule("../models/Pack.model.js", () => ({default: { find: jest.fn(), findById: jest.fn()}}));
jest.unstable_mockModule("../models/User.model.js", () => ({default: { findById: jest.fn(), findOne: jest.fn() }}));

const { getPacks, getPack, openPack } = await import("../controllers/store.controller.js");

const { default: PackModel } = await import("../models/Pack.model.js");
const { default: CardModel } = await import("../models/Card.model.js");
const { default: UserModel } = await import("../models/User.model.js");


function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockPacks = [{id: "pack1"}, {id: "pack2"}, {id: "pack3"}];

test("getPacks returns all packs", async () => {
  const req = {};
  const res = mockRes();
  PackModel.find.mockResolvedValue(mockPacks);

  await getPacks(req, res);
  expect(PackModel.find).toHaveBeenCalled();
  expect(res.json).toHaveBeenCalledWith(mockPacks);
});

test("getPack returns specific pack", async () => {
  const req = { params: { packID: "pack2"}};
  const res = mockRes();
  PackModel.findById.mockImplementation((id) => {
    return Promise.resolve(mockPacks.find(p => p.id === id));
  });

  await getPack(req, res);
  expect(PackModel.findById).toHaveBeenCalled();
  expect(res.json).toHaveBeenCalledWith(mockPacks[1]);
});

test("openPacks returns cards", async () => {
  const req = {
    authContext: {
      isAuthenticated: jest.fn(() => true),
      getAccount: jest.fn().mockReturnValue(mockUser)
    },
    params: {
      packID: "pack1"
  }};
  const res = mockRes();
  PackModel.findById.mockResolvedValue(mockPack);
  UserModel.findOne.mockResolvedValue(mockUser);
  const cards = mockCards.filter(c => c.packID === "pack1");
  CardModel.find.mockResolvedValue(cards);

  await openPack(req, res);

  expect(PackModel.findById).toHaveBeenCalledWith("pack1");
  expect(UserModel.findOne).toHaveBeenCalledWith({email: mockUser.username});
  expect(CardModel.find).toHaveBeenCalledWith({cardID: { $in: ["1", "2"] }});
  expect(mockUser.save).toHaveBeenCalled();
  expect(mockUser.currency).toEqual(90);
  expect(res.json.mock.calls[0][0]).toHaveLength(5);
});