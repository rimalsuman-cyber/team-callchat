const people = [
  "Suman",
  "Luca",
  "Celik",
  "Barbara",
  "Violca",
  "Cigdem",
  "Severin",
  "Torsten",
  "Miguel",
  "Umit",
  "Nesrin"
];

const items = [
  "No order",
  "Margherita pizza",
  "Salami pizza",
  "Funghi pizza",
  "Vegetarian pizza",
  "Kebab",
  "Pullet pepito"
];

const drinks = ["No drink", "Water", "Cola", "Fanta", "Ice tea", "Ayran"];

const orders = Object.fromEntries(
  people.map((name) => [
    name,
    {
      item: "No order",
      quantity: 0,
      drink: "No drink"
    }
  ])
);

const orderGrid = document.getElementById("orderGrid");
const orderedCount = document.getElementById("orderedCount");
const itemCount = document.getElementById("itemCount");
const peopleCount = document.getElementById("peopleCount");
const orderSummary = document.getElementById("orderSummary");
const copyOrderButton = document.getElementById("copyOrderButton");

function makeOptions(values) {
  return values.map((value) => `<option value="${value}">${value}</option>`).join("");
}

function isOrdered(order) {
  return order.quantity > 0 && order.item !== "No order";
}

function renderCards() {
  orderGrid.innerHTML = "";

  people.forEach((name) => {
    const card = document.createElement("article");
    card.className = "person-card";
    card.innerHTML = `
      <div class="person-top">
        <div class="avatar" aria-hidden="true">${name.slice(0, 2).toUpperCase()}</div>
        <div>
          <strong>${name}</strong>
          <span>Connect team member</span>
        </div>
      </div>
      <label>
        Food
        <select data-name="${name}" data-field="item">${makeOptions(items)}</select>
      </label>
      <label>
        Quantity
        <input data-name="${name}" data-field="quantity" type="number" min="0" max="9" value="0">
      </label>
      <label>
        Drink
        <select data-name="${name}" data-field="drink">${makeOptions(drinks)}</select>
      </label>
    `;
    orderGrid.appendChild(card);
  });
}

function getSummaryText() {
  const lines = people
    .map((name) => [name, orders[name]])
    .filter(([, order]) => isOrdered(order))
    .map(([name, order]) => {
      const drink = order.drink !== "No drink" ? `, ${order.drink}` : "";
      return `${name}: ${order.quantity} x ${order.item}${drink}`;
    });

  return lines.length ? lines.join("\n") : "No orders yet.";
}

function renderSummary() {
  const activeOrders = people.map((name) => orders[name]).filter(isOrdered);
  orderedCount.textContent = String(activeOrders.length);
  itemCount.textContent = String(activeOrders.reduce((sum, order) => sum + order.quantity, 0));
  peopleCount.textContent = String(people.length);
  orderSummary.textContent = getSummaryText();
}

orderGrid.addEventListener("input", (event) => {
  const field = event.target.dataset.field;
  const name = event.target.dataset.name;
  if (!field || !name) {
    return;
  }

  if (field === "quantity") {
    orders[name].quantity = Math.max(0, Math.min(9, Number(event.target.value) || 0));
    if (orders[name].quantity > 0 && orders[name].item === "No order") {
      orders[name].item = "Margherita pizza";
      const itemSelect = orderGrid.querySelector(`[data-name="${name}"][data-field="item"]`);
      itemSelect.value = orders[name].item;
    }
  } else {
    orders[name][field] = event.target.value;
  }

  renderSummary();
});

copyOrderButton.addEventListener("click", async () => {
  const text = getSummaryText();
  try {
    await navigator.clipboard.writeText(text);
    copyOrderButton.textContent = "Copied";
    setTimeout(() => {
      copyOrderButton.textContent = "Copy";
    }, 1200);
  } catch {
    window.prompt("Copy Team-call&chat order", text);
  }
});

renderCards();
renderSummary();
