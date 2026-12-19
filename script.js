const incomeModal = document.getElementById("income-modal");
const initialIncomeInput = document.getElementById("initial-income-input");
const startBtn = document.getElementById("start-btn");

const monthSelector = document.getElementById("month-selector");
const resetBtn = document.getElementById("reset-button");

const totalIncomeEl = document.querySelector(".income-card .numbers");
const expenseAmountEl = document.querySelector(".expenses-card .numbers");
const netBalanceEl = document.querySelector(".balance-card .numbers");

const descriptionInput = document.getElementById("name");
const amountInput = document.getElementById("Amount");
const categorySelect = document.getElementById("category");
const dateInput = document.getElementById("date");

const expenseToggleBtn = document.getElementById("expense-add-transaction-button");
const incomeToggleBtn = document.getElementById("income-add-transaction-button");
const addBtn = document.getElementById("add-new-transaction-button");

const tabButtons = document.querySelectorAll(".tab-btn");
const allCountEl = document.getElementById("all-count");
const expenseCountEl = document.getElementById("expense-count");
const incomeCountEl = document.getElementById("income-count");

const searchInput = document.getElementById("search-button");
const tableBody = document.querySelector(".recent-transactions tbody");
const STORAGE_KEY = "expenseCalculatorData";


let allData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
let currentMonth = monthSelector.value;
let selectedType = "expense";
let activeFilter = "all"; 
let searchQuery = "";

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
}

function getMonthData() {
    if (!allData[currentMonth]) {
        allData[currentMonth] = {
            baseIncome: 0,
            transactions: []
        };
    }
    return allData[currentMonth];
}


function calculateTotals() {
    const monthData = getMonthData();
    let totalIncome = Number(monthData.baseIncome) || 0;
    let totalExpense = 0;

    monthData.transactions.forEach((tx) => {
        if (tx.type === "income") {
            totalIncome += tx.amount;
        } else {
            totalExpense += tx.amount;
        }
    });

    return {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense
    };
}


function updateSummaryCards() {
    const { totalIncome, totalExpense, netBalance } = calculateTotals();

    totalIncomeEl.textContent = `+${totalIncome.toLocaleString()}`;
    expenseAmountEl.textContent = `-${totalExpense.toLocaleString()}`;
    netBalanceEl.textContent = netBalance.toLocaleString();

    
    netBalanceEl.style.color = netBalance <= 0 && totalIncome > 0 ? "#dc2626" : "#111827";
}

function updateTabCounts() {
    if (!allCountEl || !expenseCountEl || !incomeCountEl) return;

    const transactions = getMonthData().transactions;
    const expenseCount = transactions.filter((tx) => tx.type === "expense").length;
    const incomeCount = transactions.filter((tx) => tx.type === "income").length;

    allCountEl.textContent = transactions.length;
    expenseCountEl.textContent = expenseCount;
    incomeCountEl.textContent = incomeCount;
}

function getBadgeClass(category, type) {
    if (type === "income") return "badge-income";
    const cat = category.toLowerCase();
    if (cat.includes("utilit")) return "badge-utilities";
    if (cat.includes("transport")) return "badge-transport";
    if (cat.includes("dining")) return "badge-dining";
    return "badge-food";
}

function formatDate(dateStr) {
    if (!dateStr) return "";
    const parsed = new Date(dateStr + "T00:00:00");
    if (isNaN(parsed)) return dateStr;
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function renderTable() {
    const transactions = getMonthData().transactions;
    tableBody.innerHTML = "";

    const filtered = transactions.filter((tx) => {
        const matchesTab = activeFilter === "all" || tx.type === activeFilter;
        const q = searchQuery.toLowerCase();
        const matchesSearch =
            tx.description.toLowerCase().includes(q) ||
            tx.category.toLowerCase().includes(q) ||
            formatDate(tx.date).toLowerCase().includes(q);
        return matchesTab && matchesSearch;
    });

    filtered.forEach((tx) => {
        const row = document.createElement("tr");
        const badgeClass = getBadgeClass(tx.category, tx.type);
        const amountClass = tx.type === "income" ? "income" : "expense";
        const sign = tx.type === "income" ? "+" : "-";

        row.innerHTML = `
            <td class="date-col">${formatDate(tx.date)}</td>
            <td class="desc-col">${tx.description}</td>
            <td><span class="badge ${badgeClass}">${tx.category}</span></td>
            <td class="amount-col ${amountClass}">${sign}${tx.amount.toLocaleString()}</td>
            <td class="action-col">
                <button class="delete-btn" aria-label="Delete transaction">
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

        row.querySelector(".delete-btn").addEventListener("click", () => {
            const monthData = getMonthData();
            monthData.transactions = monthData.transactions.filter((item) => item.id !== tx.id);
            saveData();
            renderAll();
        });

        tableBody.appendChild(row);
    });
}

function renderAll() {
    updateSummaryCards();
    updateTabCounts();
    renderTable();
}
function checkIncomeModal() {
    const monthData = getMonthData();
    if (incomeModal) {
        if (monthData.baseIncome > 0) {
            incomeModal.classList.add("hidden");
        } else {
            initialIncomeInput.value = "";
            incomeModal.classList.remove("hidden");
        }
    }
}

if (startBtn) {
    startBtn.addEventListener("click", () => {
        const amount = Number(initialIncomeInput.value);

        if (amount <= 0 || isNaN(amount)) {
            alert("Please enter a valid income amount!");
            return;
        }

        const monthData = getMonthData();
        monthData.baseIncome = amount;
        saveData();

        incomeModal.classList.add("hidden");
        renderAll();
    });
}

monthSelector.addEventListener("change", () => {
    currentMonth = monthSelector.value;
    checkIncomeModal();
    renderAll();
});

expenseToggleBtn.classList.add("active");

expenseToggleBtn.addEventListener("click", () => {
    selectedType = "expense";
    expenseToggleBtn.classList.add("active");
    incomeToggleBtn.classList.remove("active");
});

incomeToggleBtn.addEventListener("click", () => {
    selectedType = "income";
    incomeToggleBtn.classList.add("active");
    expenseToggleBtn.classList.remove("active");
});

addBtn.addEventListener("click", () => {
    const description = descriptionInput.value.trim();
    const amountRaw = amountInput.value.trim();
    const amount = Number(amountRaw);
    const categoryText = selectedType === "income" ? "Income" : categorySelect.value.trim();
    const dateValue = dateInput.value.trim();

    if (description === "") {
        alert("Enter a valid Description / Name");
        return;
    }

    if (amountRaw === "" || isNaN(amount) || amount <= 0) {
        alert("Enter a valid Amount");
        return;
    }

    if (dateValue === "") {
        alert("Please select a date");
        return;
    }

    if (selectedType === "expense") {
        const { totalIncome, totalExpense, netBalance } = calculateTotals();

        if (totalExpense >= totalIncome) {
            alert("Warning: Your expenses have already reached your total income! You cannot add any more expense transactions.");
            return;
        }

        if (totalExpense + amount > totalIncome) {
            alert(
                `Warning: This expense exceeds your remaining balance of ${netBalance.toLocaleString()}! You cannot enter this transaction.`
            );
            return;
        }
    }

    const newTransaction = {
        id: Date.now(),
        description,
        amount,
        category: categoryText,
        date: dateValue,
        type: selectedType
    };

    getMonthData().transactions.unshift(newTransaction);
    saveData();
    renderAll();

    const updatedTotals = calculateTotals();
    if (selectedType === "expense" && updatedTotals.totalExpense === updatedTotals.totalIncome && updatedTotals.totalIncome > 0) {
        alert("Warning: Your expenses have now reached your total income. You cannot add any more expenses for this month.");
    }

    descriptionInput.value = "";
    amountInput.value = "";
    dateInput.value = "";
});

tabButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
        tabButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        if (index === 0) activeFilter = "all";
        else if (index === 1) activeFilter = "expense";
        else activeFilter = "income";

        renderTable();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value.trim();
        renderTable();
    });
}

resetBtn.addEventListener("click", () => {
    const confirmed = confirm("Are you sure you want to reset all saved data?");
    if (!confirmed) return;

    localStorage.removeItem(STORAGE_KEY);
    allData = {};
    activeFilter = "all";
    searchQuery = "";
    if (searchInput) searchInput.value = "";

    tabButtons.forEach((b, i) => b.classList.toggle("active", i === 0));

    checkIncomeModal();
    renderAll();
});

checkIncomeModal();
renderAll();

checkIncomeModal();
renderAll();
