alert("app.js geladen");
const CONFIG = {
    dailyAmount: 1.90,
    startDate: "2026-12-01",
    targetDate: "2026-12-24"
};

let deferredPrompt = null;

document.addEventListener("DOMContentLoaded", () => {

    initializeStorage();
    applyDailyBonus();
    updateDashboard();
    renderTransactions();
    setupInstallButton();

});

function initializeStorage() {

    if (!localStorage.getItem("transactions")) {
        localStorage.setItem(
            "transactions",
            JSON.stringify([])
        );
    }

    if (!localStorage.getItem("lastBonusDate")) {
        localStorage.setItem(
            "lastBonusDate",
            ""
        );
    }
}

function getTransactions() {

    return JSON.parse(
        localStorage.getItem("transactions")
    ) || [];
}

function saveTransactions(items) {

    localStorage.setItem(
        "transactions",
        JSON.stringify(items)
    );
}

function getTodayString() {

    const date = new Date();

    return date
        .toISOString()
        .split("T")[0];
}

function applyDailyBonus() {

    const today = getTodayString();

    const lastBonusDate =
        localStorage.getItem(
            "lastBonusDate"
        );

    if (lastBonusDate === today) {
        return;
    }

    const transactions =
        getTransactions();

    transactions.push({

        id:
            Date.now().toString(),

        type: "bonus",

        description:
            "Dagelijkse bonus",

        amount:
            CONFIG.dailyAmount,

        date:
            today

    });

    saveTransactions(
        transactions
    );

    localStorage.setItem(
        "lastBonusDate",
        today
    );
}

function calculateBalance() {

    let balance = 0;

    const transactions =
        getTransactions();

    transactions.forEach(item => {

        if (
            item.type === "bonus"
        ) {

            balance +=
                item.amount;
        }

        if (
            item.type === "purchase"
        ) {

            balance -=
                item.amount;
        }

    });

    return balance;
}

function updateDashboard() {

    const balance =
        calculateBalance();

    const balanceElement =
        document.getElementById(
            "balance"
        );

    if (balanceElement) {

        balanceElement.textContent =
            "€ " +
            balance.toFixed(2);

    }

    updateProgressBar();
}

function updateProgressBar() {

    const start =
        new Date(CONFIG.startDate);

    const target =
        new Date(CONFIG.targetDate);

    const now =
        new Date();

    const totalDays =
        Math.floor(
            (target - start) /
            86400000
        );

    const elapsedDays =
        Math.floor(
            (now - start) /
            86400000
        );

    let progress =
        (elapsedDays / totalDays)
        * 100;

    progress =
        Math.max(
            0,
            Math.min(progress, 100)
        );

    const fill =
        document.getElementById(
            "progress-fill"
        );

    if (fill) {

        fill.style.width =
            progress + "%";

    }

    const text =
        document.getElementById(
            "progress-text"
        );

    if (text) {

        text.textContent =
            Math.round(progress)
            + "%";

    }
}

function addPurchase() {

    const description =
        document
        .getElementById(
            "purchaseDescription"
        )
        .value
        .trim();

    const amount =
        parseFloat(
            document
            .getElementById(
                "purchaseAmount"
            )
            .value
        );

    if (!description) {

        alert(
            "Geef een titel op."
        );

        return;
    }

    if (
        isNaN(amount)
        || amount <= 0
    ) {

        alert(
            "Geef een geldig bedrag."
        );

        return;
    }

    const transactions =
        getTransactions();

    transactions.push({

        id:
            Date.now().toString(),

        type:
            "purchase",

        description:
            description,

        amount:
            amount,

        date:
            getTodayString()

    });

    saveTransactions(
        transactions
    );

    document.getElementById(
        "purchaseDescription"
    ).value = "";

    document.getElementById(
        "purchaseAmount"
    ).value = "";

    updateDashboard();
    renderTransactions();
}

function renderTransactions() {

    const list =
        document.getElementById(
            "transactionList"
        );

    if (!list) {
        return;
    }

    list.innerHTML = "";

    const items =
        getTransactions()
        .reverse();

    items.forEach(item => {

        const row =
            document.createElement(
                "div"
            );

        row.className =
            "transaction";

        const sign =
            item.type === "bonus"
            ? "+"
            : "-";

        row.innerHTML =

            "<div><strong>"
            + item.description
            + "</strong><br>"
            + item.date
            + "<br>"
            + sign
            + " €"
            + item.amount.toFixed(2)
            + "</div>";

        list.appendChild(row);

    });
}

function resetFund() {

    if (
        !confirm(
            "Alles verwijderen?"
        )
    ) {
        return;
    }

    localStorage.removeItem(
        "transactions"
    );

    localStorage.removeItem(
        "lastBonusDate"
    );

    initializeStorage();

    updateDashboard();

    renderTransactions();
}

function setupInstallButton() {

    const button =
        document.getElementById(
            "installButton"
        );

    if (!button) {
        return;
    }

    window.addEventListener(
        "beforeinstallprompt",
        event => {

            event.preventDefault();

            deferredPrompt =
                event;

            button.style.display =
                "block";
        }
    );

    button.addEventListener(
        "click",
        async () => {

            if (
                !deferredPrompt
            ) {
                return;
            }

            deferredPrompt.prompt();

            await deferredPrompt.userChoice;

            deferredPrompt =
                null;

            button.style.display =
                "none";
        }
    );
}