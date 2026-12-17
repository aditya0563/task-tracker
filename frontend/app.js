const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");

// Naya task add karna
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  const li = document.createElement("li");
  const span = document.createElement("span");
  const button = document.createElement("button");

  span.textContent = text;
  button.textContent = "Delete";
  button.type = "button";

  li.append(span, button);
  list.append(li);
  input.value = "";
});

// Delete aur Complete
list.addEventListener("click", (event) => {
  if (event.target.tagName === "BUTTON") {
    event.target.parentElement.remove();
  } else if (event.target.tagName === "SPAN") {
    event.target.classList.toggle("done");
  }
});