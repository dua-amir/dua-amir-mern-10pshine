// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom";

// Add any additional setup for testing libraries if needed

// Mock AuthContext
jest.mock("./context/AuthContext", () => ({
  AuthProvider: ({ children }) => <div>{children}</div>,
}));

// Mock pages
jest.mock("./pages/Login", () => () => <div>Login Component</div>);
jest.mock("./pages/Signup", () => () => <div>Signup Component</div>);
jest.mock("./pages/ForgotPassword", () => () => (
  <div>ForgotPassword Component</div>
));
jest.mock("./pages/ResetPassword", () => () => (
  <div>ResetPassword Component</div>
));
jest.mock("./pages/Dashboard", () => () => <div>Dashboard Component</div>);
