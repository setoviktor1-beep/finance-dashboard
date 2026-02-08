// assets/js/dashboard.js

let currentUser = null;
let transactions = [];
let chartInstance = null;

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check Auth
    const session = await checkSession();
    if (!session) return;
    
    currentUser = session.user;
    document.getElementById('user-name').textContent = currentUser.user_metadata.full_name || currentUser.email;
    
    // Set default date to today
    document.getElementById('date').valueAsDate = new Date();

    // 2. Load Data
    await loadTransactions();
    updateUI();
});

// --- Data Fetching ---

async function loadTransactions() {
    const { data, error } = await sb
        .from('transactions')
        .select('*')
        .order('occurred_at', { ascending: false })
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error loading transactions:', error);
        alert('Failed to load data');
        return;
    }

    transactions = data;
}

// --- UI Updates ---

function updateUI() {
    calculateKPIs();
    renderTable();
    renderChart();
}

function calculateKPIs() {
    let income = 0;
    let expense = 0;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    transactions.forEach(t => {
        const tDate = new Date(t.occurred_at);
        const isThisMonth = tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
        const amt = parseFloat(t.amount);

        if (isThisMonth) {
            if (amt > 0) income += amt;
            else expense += Math.abs(amt);
        }
    });

    const totalBalance = transactions.reduce((acc, t) => acc + parseFloat(t.amount), 0);

    document.getElementById('total-balance').textContent = formatCurrency(totalBalance);
    document.getElementById('total-income').textContent = formatCurrency(income);
    document.getElementById('total-expense').textContent = formatCurrency(expense);
}

function renderTable() {
    const tbody = document.getElementById('transactions-table');
    tbody.innerHTML = '';

    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-gray-500">No transactions found.</td></tr>';
        return;
    }

    transactions.slice(0, 10).forEach(t => {
        const tr = document.createElement('tr');
        const amt = parseFloat(t.amount);
        const isIncome = amt > 0;
        
        tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${new Date(t.occurred_at).toLocaleDateString()}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${escapeHtml(t.description)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                    ${escapeHtml(t.category)}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${isIncome ? 'text-green-600' : 'text-red-600'}">
                ${isIncome ? '+' : ''}${formatCurrency(amt)}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="deleteTransaction('${t.id}')" class="text-red-600 hover:text-red-900">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderChart() {
    const ctx = document.getElementById('cashFlowChart').getContext('2d');
    
    // Group by month (last 6 months)
    const labels = [];
    const incomeData = [];
    const expenseData = [];
    
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = d.toLocaleString('default', { month: 'short' });
        labels.push(monthKey);
        
        // Filter logic
        const monthTransactions = transactions.filter(t => {
            const tDate = new Date(t.occurred_at);
            return tDate.getMonth() === d.getMonth() && tDate.getFullYear() === d.getFullYear();
        });

        const inc = monthTransactions.filter(t => t.amount > 0).reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const exp = monthTransactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

        incomeData.push(inc);
        expenseData.push(exp);
    }

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: '#10B981',
                },
                {
                    label: 'Expense',
                    data: expenseData,
                    backgroundColor: '#EF4444',
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// --- Form Handling ---

let currentType = 'expense';

window.setType = (type) => {
    currentType = type;
    document.getElementById('type').value = type;
    
    const btnIncome = document.getElementById('btn-income');
    const btnExpense = document.getElementById('btn-expense');

    if (type === 'income') {
        btnIncome.classList.remove('bg-gray-100');
        btnIncome.classList.add('bg-white');
        btnExpense.classList.add('bg-gray-100');
        btnExpense.classList.remove('bg-white');
    } else {
        btnExpense.classList.remove('bg-gray-100');
        btnExpense.classList.add('bg-white');
        btnIncome.classList.add('bg-gray-100');
        btnIncome.classList.remove('bg-white');
    }
};

const addForm = document.getElementById('add-transaction-form');
if (addForm) {
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = addForm.querySelector('button[type="submit"]');
        const originalText = btn.innerText;
        btn.disabled = true;
        btn.innerText = 'Saving...';

        const amountVal = parseFloat(document.getElementById('amount').value);
        const finalAmount = currentType === 'expense' ? -Math.abs(amountVal) : Math.abs(amountVal);

        const newTransaction = {
            user_id: currentUser.id,
            amount: finalAmount,
            category: document.getElementById('category').value,
            date: document.getElementById('date').value, // Matches DB column? Check schema.
            // Schema has 'occurred_at', JS form has 'date'. Let's map it.
            occurred_at: document.getElementById('date').value,
            description: document.getElementById('description').value
        };

        const { error } = await sb.from('transactions').insert([newTransaction]);

        if (error) {
            alert('Error adding transaction: ' + error.message);
        } else {
            addForm.reset();
            // Reset date to today
            document.getElementById('date').valueAsDate = new Date();
            setType('expense'); 
            await loadTransactions();
            updateUI();
        }

        btn.disabled = false;
        btn.innerText = originalText;
    });
}

window.deleteTransaction = async (id) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return;

    const { error } = await sb.from('transactions').delete().eq('id', id);

    if (error) {
        alert('Error deleting: ' + error.message);
    } else {
        await loadTransactions();
        updateUI();
    }
};

// --- Utilities ---

function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
