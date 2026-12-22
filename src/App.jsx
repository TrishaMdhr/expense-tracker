
import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import "./App.css";

// Get today's date
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Get last six months
function getLastSixMonths() {
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    months.push({
      key: `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`,
      month: date.toLocaleString("en-US", {
        month: "short",
        year: "2-digit",
      }),
      income: 0,
      expenses: 0,
    });
  }

  return months;
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const savedTransactions = localStorage.getItem(
        "expenseTrackerTransactions"
      );

      return savedTransactions
        ? JSON.parse(savedTransactions)
        : [];
    } catch {
      return [];
    }
  });

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(getTodayDate());

  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);

  // Save transactions in Local Storage
  useEffect(() => {
    localStorage.setItem(
      "expenseTrackerTransactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  // Calculate income
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Calculate expenses
  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Calculate balance
  const balance = totalIncome - totalExpenses;

  // Reset form
  function resetForm() {
    setDescription("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setDate(getTodayDate());
    setEditingId(null);
  }

  // Add or update transaction
  function handleSubmit(e) {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (
      !description.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !date
    ) {
      alert("Please enter valid transaction details.");
      return;
    }

    if (editingId !== null) {
      setTransactions((previousTransactions) =>
        previousTransactions.map((item) =>
          item.id === editingId
            ? {
                ...item,
                description: description.trim(),
                amount: numericAmount,
                type,
                category,
                date,
              }
            : item
        )
      );
    } else {
      const newTransaction = {
        id: Date.now(),
        description: description.trim(),
        amount: numericAmount,
        type,
        category,
        date,
      };

      setTransactions((previousTransactions) => [
        newTransaction,
        ...previousTransactions,
      ]);
    }

    resetForm();
  }

  // Edit transaction and scroll to edit form
  function handleEdit(transaction) {
    setDescription(transaction.description);
    setAmount(String(transaction.amount));
    setType(transaction.type);
    setCategory(transaction.category);
    setDate(transaction.date);
    setEditingId(transaction.id);

    setTimeout(() => {
      const editForm = document.getElementById(
        "transaction-form"
      );

      if (editForm) {
        editForm.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 100);
  }

  // Delete transaction
  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (confirmed) {
      setTransactions((previousTransactions) =>
        previousTransactions.filter((item) => item.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    }
  }

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((item) => {
        if (filter === "all") return true;
        return item.type === filter;
      })
      .sort((a, b) => {
        if (a.date !== b.date) {
          return b.date.localeCompare(a.date);
        }

        return Number(b.id) - Number(a.id);
      });
  }, [transactions, filter]);

  // Monthly chart data
  const monthlyData = useMemo(() => {
    const months = getLastSixMonths();

    transactions.forEach((transaction) => {
      const transactionMonth = transaction.date.slice(0, 7);

      const matchingMonth = months.find(
        (month) => month.key === transactionMonth
      );

      if (matchingMonth) {
        if (transaction.type === "income") {
          matchingMonth.income += Number(transaction.amount);
        } else {
          matchingMonth.expenses += Number(transaction.amount);
        }
      }
    });

    return months;
  }, [transactions]);

  // Currency formatter
  
const formatCurrency = (value) => {
  return `रु ${Number(value).toLocaleString("en-IN")}`;
};



  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Expense Tracker</h1>
        <p>Manage your income and expenses easily.</p>
      </header>

      {/* Financial Summary */}
      <section className="summary-section">
        <div className="summary-card balance-card">
          <h3>Total Balance</h3>
          <h2>{formatCurrency(balance)}</h2>
        </div>

        <div className="summary-card income-card">
          <h3>Total Income</h3>
          <h2>{formatCurrency(totalIncome)}</h2>
        </div>

        <div className="summary-card expense-card">
          <h3>Total Expenses</h3>
          <h2>{formatCurrency(totalExpenses)}</h2>
        </div>
      </section>

      {/* Monthly Overview */}
      <section className="chart-section">
        <h2>Monthly Overview</h2>
        <p>Income and expenses over the last six months.</p>

        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyData}
              margin={{
                top: 20,
                right: 20,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="month" />

              <YAxis
tickFormatter={(value) => "रु " + value}              />

              <Tooltip
                formatter={(value) =>
"रु " + Number(value).toLocaleString("en-IN")                }
              />

              <Legend />

              <Bar
                dataKey="income"
                name="Income"
                fill="#16a34a"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#ef4444"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <main className="main-content">
        {/* Add / Edit Transaction */}
        <section
          className="form-section"
          id="transaction-form"
        >
          <h2>
            {editingId !== null
              ? "Edit Transaction"
              : "Add Transaction"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Description</label>

              <input
                type="text"
                placeholder="Enter description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
<label>Amount (रु)</label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Transaction Type</label>

              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setCategory(
                    e.target.value === "income"
                      ? "Salary"
                      : "Food"
                  );
                }}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {type === "expense" ? (
                  <>
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Bills">Bills</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Health">Health</option>
                    <option value="Education">Education</option>
                    <option value="Other">Other</option>
                  </>
                ) : (
                  <>
                    <option value="Salary">Salary</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Business">Business</option>
                    <option value="Investment">Investment</option>
                    <option value="Gift">Gift</option>
                    <option value="Other">Other</option>
                  </>
                )}
              </select>
            </div>

            <div className="form-group">
              <label>Date</label>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="submit-btn">
              {editingId !== null
                ? "Update Transaction"
                : "Add Transaction"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel Editing
              </button>
            )}
          </form>
        </section>

        {/* Recent Transactions */}
        <section className="transactions-section">
          <div className="transactions-header">
            <div>
              <h2>Recent Transactions</h2>
              <p>
                {filteredTransactions.length} transaction(s)
              </p>
            </div>

            {/* Filter Buttons */}
            <div className="filter-buttons">
              <button
                type="button"
                className={filter === "all" ? "active" : ""}
                onClick={() => setFilter("all")}
              >
                All
              </button>

              <button
                type="button"
                className={filter === "income" ? "active" : ""}
                onClick={() => setFilter("income")}
              >
                Income
              </button>

              <button
                type="button"
                className={filter === "expense" ? "active" : ""}
                onClick={() => setFilter("expense")}
              >
                Expenses
              </button>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="empty-state">
              <h3>No transactions found</h3>
              <p>
                Add your first transaction to see it here.
              </p>
            </div>
          ) : (
            <div className="transaction-list">
              {filteredTransactions.map((transaction) => (
                <div
                  className="transaction-item"
                  key={transaction.id}
                >
                  <div className="transaction-details">
                    <h3>{transaction.description}</h3>

                    <p>
                      {transaction.category} • {transaction.date}
                    </p>

                    <span
                      className={
                        transaction.type === "income"
                          ? "income-label"
                          : "expense-label"
                      }
                    >
                      {transaction.type === "income"
                        ? "Income"
                        : "Expense"}
                    </span>
                  </div>

                  <div className="transaction-actions">
                    <strong
                      className={
                        transaction.type === "income"
                          ? "income-amount"
                          : "expense-amount"
                      }
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </strong>

                    <div className="action-buttons">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => handleEdit(transaction)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => handleDelete(transaction.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
