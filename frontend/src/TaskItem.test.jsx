import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import TaskItem from "./TaskItem.jsx";

describe("TaskItem", () => {
  it("task ka text dikhata hai", () => {
    render(<TaskItem task={{ id: 1, text: "Docker seekhna", done: false }} />);
    expect(screen.getByText("Docker seekhna")).toBeInTheDocument();
  });

  it("done task par line-through lagata hai", () => {
    render(<TaskItem task={{ id: 1, text: "Pura hua", done: true }} />);
    expect(screen.getByText("Pura hua")).toHaveClass("line-through");
  });

  it("text par click karne se onToggle chalta hai", async () => {
    const onToggle = vi.fn();
    render(
      <TaskItem
        task={{ id: 1, text: "Click me", done: false }}
        onToggle={onToggle}
      />,
    );

    await userEvent.click(screen.getByText("Click me"));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("Delete dabane se onDelete chalta hai", async () => {
    const onDelete = vi.fn();
    render(
      <TaskItem
        task={{ id: 1, text: "Hatao", done: false }}
        onDelete={onDelete}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
