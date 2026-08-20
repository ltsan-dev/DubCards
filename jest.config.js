export default {
  projects: [
    {
      displayName: "Express Backend",
      testEnvironment: "node",
      testMatch: ["<rootDir>/app/**/*.test.js"],
      coveragePathIgnorePatterns: ["mock.data.js"]
    },
    {
      displayName: "Web Frontend",
      testEnvironment: "jsdom",
      testMatch: ["<rootDir>/public/**/*.test.js"],
      coveragePathIgnorePatterns: ["mock.data.js"]
    },
  ],
};