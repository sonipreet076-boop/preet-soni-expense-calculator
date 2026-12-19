const tabButtons = document.querySelectorAll('.tab-btn');

tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        tabButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
    });
});


const incomeModal = document.getElementById("income-modal");
const initialIncomeInput = document.getElementById("initial-income-input");
const startBtn = document.getElementById("start-btn");
const totalIncomeEl = document.querySelector(".income-card .numbers");
const expenseAmountEl = document.querySelector(".expenses-card .numbers");
const netBalanceEl = document.querySelector(".balance-card .numbers");

let savedIncome = localStorage.getItem("monthlyIncome");
let currentIncome = Number(savedIncome) || 0;
let total_expense = 0;

function updateSummaryCards() {
    const netBalance = currentIncome - total_expense;
    totalIncomeEl.textContent = `+${currentIncome.toLocaleString()}`;
    expenseAmountEl.textContent = `-${total_expense.toLocaleString()}`;
    netBalanceEl.textContent = netBalance.toLocaleString();
}

if (savedIncome) {
    incomeModal.classList.add("hidden");
    updateSummaryCards();
}

startBtn.addEventListener("click", () => {
    const amount = Number(initialIncomeInput.value);

    if (amount <= 0 || isNaN(amount)) {
        alert("Please enter a valid income amount!");
        return;
    }

    localStorage.setItem("monthlyIncome", amount);
    currentIncome = amount;
    updateSummaryCards();
    incomeModal.classList.add("hidden");
});


const expenseBtn = document.getElementById("expense-add-transaction-button");
const incomeBtn = document.getElementById("income-add-transaction-button");

let selectedType = "expense";
expenseBtn.classList.add("active");

expenseBtn.addEventListener("click", () => {
    selectedType = "expense";
    expenseBtn.classList.add("active");
    incomeBtn.classList.remove("active");
});

incomeBtn.addEventListener("click", () => {
    selectedType = "income";
    incomeBtn.classList.add("active");
    expenseBtn.classList.remove("active");
});


const description_name_input_box = document.querySelector("#name");
const amount_input_box = document.querySelector("#Amount");
const category = document.querySelector("#category");
const date = document.querySelector("#date");
const addBtn = document.getElementById("add-new-transaction-button");
const tableBody = document.querySelector(".recent-transactions tbody");

function addTransactionRow(dateText, description, categoryText, amount, type) {
    const newRow = document.createElement("tr");

    const badgeClass = type === "income" ? "badge-income" : "badge-food";
    const amountClass = type === "income" ? "income" : "expense";
    const sign = type === "income" ? "+" : "-";

    newRow.innerHTML = `
        <td class="date-col">${dateText}</td>
        <td class="desc-col">${description}</td>
        <td><span class="badge ${badgeClass}">${categoryText}</span></td>
        <td class="amount-col ${amountClass}">${sign}${amount.toLocaleString()}</td>
        <td class="action-col">
            <button class="delete-btn" aria-label="Delete task">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"/>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                    <line x1="10" x2="10" y1="11" y2="17"/>
                    <line x1="14" x2="14" y1="11" y2="17"/>
                </svg>
            </button>
        </td>
    `;

    const deleteBtn = newRow.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", () => {
        newRow.remove();
        if (type === "expense") {
            total_expense -= amount;
        } else {
            currentIncome -= amount;
        }
        updateSummaryCards();
    });

    tableBody.prepend(newRow);
}


addBtn.addEventListener("click", () => {
    
    const description_name_input_text = description_name_input_box.value.trim();
    const amount_input_raw = amount_input_box.value.trim();
    const category_selected = category.value.trim();
    const date_selected = date.value.trim();

    if (description_name_input_text === '') {
        alert("Enter a valid Description / Name");
        return;
    }

    if (amount_input_raw === '' || Number(amount_input_raw) <= 0) {
        alert("Enter a valid Amount");
        return;
    }

    if (date_selected === '') {
        alert("Please select a date");
        return;
    }

    const amount_input_number = Number(amount_input_raw);

    if (selectedType === "expense") {
        total_expense += amount_input_number;
    } else {
        currentIncome += amount_input_number;
    }

    updateSummaryCards();
    addTransactionRow(date_selected, description_name_input_text, category_selected, amount_input_number, selectedType);

    description_name_input_box.value = "";
    amount_input_box.value = "";
    date.value = "";
});