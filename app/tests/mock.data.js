import { jest } from "@jest/globals";

export const mockPack = {
  packID: "pack1",
  price: 10,
  cards: ["1", "2"],
  rarities: [
    ["Common", 100]
  ]
};

export const mockCards = [
  { cardID: "1", rarity: "Common", packID: "pack1" },
  { cardID: "2", rarity: "Common", packID: "pack1" },
  { cardID: "3", rarity: "Uncommon", packID: "pack2" },
];

export const mockUser = {
  username: "test@email.com",
  currency: 100,
  inventory: [],
  save: jest.fn().mockResolvedValue(true)
};