import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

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

// Mock react-hot-toast
jest.mock("react-hot-toast", () => ({
  Toaster: () => <div>Toaster</div>,
}));

describe("App Component Routing", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders without crashing", () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Toaster")).toBeInTheDocument();
  });

  test("redirects to /dashboard by default", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Navigate")).toHaveLength(3);
  });

  test("renders Login component on /login when not authenticated", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Login Component")).toBeInTheDocument();
  });

  test("renders Signup component on /signup when not authenticated", () => {
    render(
      <MemoryRouter initialEntries={["/signup"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Signup Component")).toBeInTheDocument();
  });

  test("renders ForgotPassword component on /forgot-password when not authenticated", () => {
    render(
      <MemoryRouter initialEntries={["/forgot-password"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("ForgotPassword Component")).toBeInTheDocument();
  });

  test("renders ResetPassword component on /reset-password when not authenticated", () => {
    render(
      <MemoryRouter initialEntries={["/reset-password"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("ResetPassword Component")).toBeInTheDocument();
  });

  test("renders Dashboard component on /dashboard when authenticated", () => {
    localStorage.setItem("token", "mock-token");
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText("Dashboard Component")).toBeInTheDocument();
  });

  test("redirects to /login on /dashboard when not authenticated", () => {
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Navigate")).toHaveLength(3);
  });

  test("redirects to /dashboard on /login when authenticated", () => {
    localStorage.setItem("token", "mock-token");
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Navigate")).toHaveLength(6);
  });

  test("redirects to /dashboard on /signup when authenticated", () => {
    localStorage.setItem("token", "mock-token");
    render(
      <MemoryRouter initialEntries={["/signup"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Navigate")).toHaveLength(6);
  });

  test("redirects to /dashboard on /forgot-password when authenticated", () => {
    localStorage.setItem("token", "mock-token");
    render(
      <MemoryRouter initialEntries={["/forgot-password"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Navigate")).toHaveLength(6);
  });

  test("redirects to /dashboard on /reset-password when authenticated", () => {
    localStorage.setItem("token", "mock-token");
    render(
      <MemoryRouter initialEntries={["/reset-password"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Navigate")).toHaveLength(6);
  });

  test("redirects unknown routes to /dashboard", () => {
    render(
      <MemoryRouter initialEntries={["/unknown"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Navigate")).toHaveLength(3);
  });
});
