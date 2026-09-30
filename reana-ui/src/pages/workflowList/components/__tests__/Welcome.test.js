/*
  This file is part of REANA.
  Copyright (C) 2026 CERN.

  REANA is free software; you can redistribute it and/or modify it
  under the terms of the MIT License; see LICENSE file for more details.
*/

import { render, screen } from "@testing-library/react";

import Welcome from "../Welcome";

const mockState = {
  config: {
    chatURL: null,
    clientPyvenv: null,
    docsURL: "https://docs.reana.io",
  },
};

jest.mock("react-redux", () => ({
  useSelector: (selector) => selector(mockState),
}));

afterEach(() => {
  mockState.config.clientPyvenv = null;
  mockState.config.docsURL = "https://docs.reana.io";
});

test("shows the CLI login command", () => {
  render(<Welcome />);

  expect(
    screen.getByText("reana-client-go login --server http://localhost"),
  ).toBeInTheDocument();
});

test("shows the LXPLUS instructions when a client environment is set", () => {
  mockState.config.clientPyvenv = "/afs/cern.ch/reana/bin/activate";
  render(<Welcome />);

  expect(
    screen.getByText("source /afs/cern.ch/reana/bin/activate"),
  ).toBeInTheDocument();
  expect(
    screen.getByText(
      "reana-client-go login --headless --server http://localhost",
    ),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "install the REANA client" }),
  ).toBeInTheDocument();
});

test("does not mention LXPLUS when no client environment is set", () => {
  render(<Welcome />);

  expect(screen.queryByText(/lxplus/i)).toBeNull();
});

test("does not suggest the retired REANA_SERVER_URL variable", () => {
  render(<Welcome />);

  expect(screen.queryByText(/REANA_SERVER_URL/)).toBeNull();
});

test("links to the client installation docs", () => {
  render(<Welcome />);

  expect(
    screen.getByRole("link", { name: "install the REANA client" }),
  ).toHaveAttribute(
    "href",
    "https://docs.reana.io/getting-started/installation/",
  );
});

test("does not hard-code the pip installation steps", () => {
  render(<Welcome />);

  expect(screen.queryByText(/pip install/)).toBeNull();
  expect(screen.queryByText(/virtualenv/)).toBeNull();
});

test("does not link to the docs when no docs URL is configured", () => {
  mockState.config.docsURL = null;
  render(<Welcome />);

  expect(
    screen.queryByRole("link", { name: "install the REANA client" }),
  ).toBeNull();
  expect(screen.queryByText(/null/)).toBeNull();
});
