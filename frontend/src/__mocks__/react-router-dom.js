const React = require("react");

module.exports = {
  BrowserRouter: ({ children }) => React.createElement("div", null, children),
  Routes: ({ children }) => React.createElement("div", null, children),
  Route: ({ element }) => element || React.createElement("div"),
  Navigate: () => React.createElement("div", null, "Navigate"),
  MemoryRouter: ({ children }) => React.createElement("div", null, children),
};
