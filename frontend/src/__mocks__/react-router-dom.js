const React = require("react");

module.exports = {
  BrowserRouter: ({ children }) => React.createElement("div", null, children),
  Routes: ({ children }) => React.createElement("div", null, children),
  Route: () => React.createElement("div"),
  Navigate: () => React.createElement("div"),
};
