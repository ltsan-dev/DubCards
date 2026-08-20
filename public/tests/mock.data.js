const mockPack = {
  _id: "pack1ID",
  name: "Mock Pack",
  packID: "pack1",
  description: "Description of Mock Pack",
  price: 10,
  cards: ["1", "2"],
  rarities: [
    ["Common", 100]
  ]
};

const mockPacks = [
  mockPack,
  mockPack,
  mockPack
]

const mockCards = [
  { cardID: "1", rarity: "Common", packID: "pack1" },
  { cardID: "2", rarity: "Common", packID: "pack1" },
  { cardID: "3", rarity: "Uncommon", packID: "pack1" },
  { cardID: "4", rarity: "Uncommon", packID: "pack1" },
  { cardID: "5", rarity: "Uncommon", packID: "pack1" }
];

const mockCard = {
  cardID: 1,
  name: "Campus Squirrel",
  description: "A Squirrel that resides on Campus. You may find them on trees and in bushes.",
  rarity: "Common"
};

const mockUser = {
  username: "test@email.com",
  currency: 100,
  inventory: [],
  save: jest.fn().mockResolvedValue(true)
};


module.exports = { mockPack, mockPacks, mockCards, mockUser, mockCard };