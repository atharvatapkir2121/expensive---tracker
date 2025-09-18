// Initialize jsPDF
const { jsPDF } = window.jspdf;

// Global variables for charts
let pieChart;
let barChart;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize expenses array from localStorage or empty array
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    
    // Set today's date as default for the date input
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    document.getElementById('date').value = formattedDate;
    
    // Initialize charts
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    const barCtx = document.getElementById('barChart').getContext('2d');
    
    pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: ['Food', 'Travel', 'Bills', 'Other'],
            datasets: [{
                data: [0, 0, 0, 0],
                backgroundColor: [
                    '#ff6b6b',
                    '#4ecdc4',
                    '#45b7d1',
                    '#f9c74f'
                ],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 13,
                            family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += '₹' + context.raw;
                            return label;
                        }
                    }
                }
            }
        }
    });
    
    barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Expenses (₹)',
                data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                backgroundColor: '#4361ee',
                borderWidth: 0,
                borderRadius: 5,
                hoverBackgroundColor: '#3a0ca3'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        drawBorder: false
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
    
    // Function to calculate monthly expenses
    function calculateMonthlyExpenses() {
        const monthlyData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        
        expenses.forEach(expense => {
            const expenseDate = new Date(expense.date);
            const month = expenseDate.getMonth(); // 0-11
            monthlyData[month] += parseFloat(expense.amount);
        });
        
        return monthlyData;
    }
    
    // Function to update the UI with expenses
    function updateUI() {
        // Save to localStorage
        localStorage.setItem('expenses', JSON.stringify(expenses));
        
        // Clear expense list
        const expenseList = document.getElementById('expenseList');
        expenseList.innerHTML = '';
        
        // Update stats
        let totalAmount = 0;
        let foodAmount = 0;
        let travelAmount = 0;
        let billsAmount = 0;
        let otherAmount = 0;
        
        if (expenses.length === 0) {
            expenseList.innerHTML = `
                <div class="no-expenses">
                    <i class="fas fa-receipt"></i>
                    <h4>No expenses yet</h4>
                    <p>Add your first expense to get started</p>
                </div>
            `;
        } else {
            // Update expense list and calculate totals
            expenses.forEach((expense, index) => {
                totalAmount += parseFloat(expense.amount);
                
                if (expense.category === 'Food') foodAmount += parseFloat(expense.amount);
                else if (expense.category === 'Travel') travelAmount += parseFloat(expense.amount);
                else if (expense.category === 'Bills') billsAmount += parseFloat(expense.amount);
                else otherAmount += parseFloat(expense.amount);
                
                // Format date for display
                const expenseDate = new Date(expense.date);
                const formattedDate = expenseDate.toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                });
                
                // Create expense item element
                const expenseItem = document.createElement('div');
                expenseItem.className = `expense-item ${expense.category.toLowerCase()}`;
                expenseItem.innerHTML = `
                    <div>
                        <h5 class="mb-1">${expense.description}</h5>
                        <small class="text-muted">${formattedDate}</small>
                    </div>
                    <div class="d-flex align-items-center">
                        <span class="fw-bold me-3">₹${parseFloat(expense.amount).toFixed(2)}</span>
                        <span class="category-badge badge-${expense.category.toLowerCase()}">${expense.category}</span>
                        <div class="edit-mode-actions ms-3" style="display: none;">
                            <i class="fas fa-edit text-primary action-btn me-2" onclick="editExpense(${index})"></i>
                            <i class="fas fa-trash text-danger action-btn" onclick="deleteExpense(${index})"></i>
                        </div>
                    </div>
                `;
                
                expenseList.appendChild(expenseItem);
            });
        }
        
        // Update stats boxes
        document.getElementById('totalAmount').textContent = totalAmount.toFixed(2);
        document.getElementById('foodAmount').textContent = foodAmount.toFixed(2);
        document.getElementById('travelAmount').textContent = travelAmount.toFixed(2);
        document.getElementById('billsAmount').textContent = billsAmount.toFixed(2);
        
        // Update pie chart
        pieChart.data.datasets[0].data = [foodAmount, travelAmount, billsAmount, otherAmount];
        pieChart.update();
        
        // Update bar chart with actual monthly data
        const monthlyData = calculateMonthlyExpenses();
        barChart.data.datasets[0].data = monthlyData;
        barChart.update();
    }
    
    // Function to add a new expense
    function addExpense(event) {
        event.preventDefault();
        
        const amount = document.getElementById('amount').value;
        const description = document.getElementById('description').value;
        const category = document.getElementById('category').value;
        const date = document.getElementById('date').value;
        
        if (!amount || !description || !category || !date) {
            showToast('Please fill all fields', 'warning');
            return;
        }
        
        const newExpense = {
            amount: parseFloat(amount).toFixed(2),
            description,
            category,
            date
        };
        
        expenses.push(newExpense);
        updateUI();
        
        // Reset form
        document.getElementById('expenseForm').reset();
        document.getElementById('date').value = formattedDate;
        
        // Show animation effect on stats boxes
        document.querySelectorAll('.stats-box').forEach(box => {
            box.classList.add('pulse');
            setTimeout(() => box.classList.remove('pulse'), 1000);
        });
        
        showToast('Expense added successfully!', 'success');
    }
    
    // Function to delete an expense
    window.deleteExpense = function(index) {
        if (confirm('Are you sure you want to delete this expense?')) {
            expenses.splice(index, 1);
            updateUI();
            showToast('Expense deleted successfully!', 'success');
        }
    }
    
    // Function to edit an expense
    window.editExpense = function(index) {
        const expense = expenses[index];
        
        document.getElementById('amount').value = expense.amount;
        document.getElementById('description').value = expense.description;
        document.getElementById('category').value = expense.category;
        document.getElementById('date').value = expense.date;
        
        // Remove the expense being edited
        expenses.splice(index, 1);
        updateUI();
        
        // Scroll to form
        document.getElementById('expenseForm').scrollIntoView({
            behavior: 'smooth'
        });
        
        showToast('Expense loaded for editing', 'info');
    }
    
    // Function to clear all expenses
    window.clearAllExpenses = function() {
        if (expenses.length === 0) {
            showToast('No expenses to clear', 'info');
            return;
        }
        
        if (confirm('Are you sure you want to delete ALL expenses? This action cannot be undone.')) {
            expenses = [];
            updateUI();
            showToast('All expenses cleared successfully!', 'success');
        }
    }
    
    // Function to show PDF modal
    window.showPDFModal = function() {
        if (expenses.length === 0) {
            showToast('No expenses to save as PDF', 'info');
            return;
        }
        
        document.getElementById('pdfModal').style.display = 'flex';
    }
    
    // Function to generate PDF
    window.generatePDF = function() {
        const fileName = document.getElementById('pdfFileName').value || 'Expense-Report';
        document.getElementById('pdfModal').style.display = 'none';
        
        showToast('Generating PDF...', 'info');
        
        // Create a custom report for PDF
        const reportContent = document.createElement('div');
        reportContent.style.padding = '20px';
        reportContent.style.backgroundColor = 'white';
        reportContent.style.width = '800px';
        
        // Add title
        const title = document.createElement('h1');
        title.textContent = 'Expense Report';
        title.style.textAlign = 'center';
        title.style.color = '#4361ee';
        title.style.marginBottom = '20px';
        reportContent.appendChild(title);
        
        // Add summary
        const summary = document.createElement('div');
        summary.innerHTML = `
            <div style="display: flex; justify-content: space-around; margin-bottom: 30px;">
                <div style="text-align: center; background: linear-gradient(135deg, #3a0ca3 0%, #4361ee 100%); color: white; padding: 15px; border-radius: 10px; width: 23%;">
                    <h3>₹ ${document.getElementById('totalAmount').textContent}</h3>
                    <p>Total Spent</p>
                </div>
                <div style="text-align: center; background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%); color: white; padding: 15px; border-radius: 10px; width: 23%;">
                    <h3>₹ ${document.getElementById('foodAmount').textContent}</h3>
                    <p>Food Expenses</p>
                </div>
                <div style="text-align: center; background: linear-gradient(135deg, #4ecdc4 0%, #77e0d8 100%); color: white; padding: 15px; border-radius: 10px; width: 23%;">
                    <h3>₹ ${document.getElementById('travelAmount').textContent}</h3>
                    <p>Travel Expenses</p>
                </div>
                <div style="text-align: center; background: linear-gradient(135deg, #45b7d1 0%, #67d0e6 100%); color: white; padding: 15px; border-radius: 10px; width: 23%;">
                    <h3>₹ ${document.getElementById('billsAmount').textContent}</h3>
                    <p>Bills</p>
                </div>
            </div>
        `;
        reportContent.appendChild(summary);
        
        // Add expenses table
        const table = document.createElement('table');
        table.style.width = '100%';
        table.style.borderCollapse = 'collapse';
        table.style.marginBottom = '30px';
        
        // Table header
        const thead = document.createElement('thead');
        thead.innerHTML = `
            <tr style="background-color: #4361ee; color: white;">
                <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Description</th>
                <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Category</th>
                <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Date</th>
                <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Amount (₹)</th>
            </tr>
        `;
        table.appendChild(thead);
        
        // Table body
        const tbody = document.createElement('tbody');
        expenses.forEach(expense => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="padding: 12px; border: 1px solid #ddd;">${expense.description}</td>
                <td style="padding: 12px; border: 1px solid #ddd;">${expense.category}</td>
                <td style="padding: 12px; border: 1px solid #ddd;">${new Date(expense.date).toLocaleDateString('en-IN')}</td>
                <td style="padding: 12px; border: 1px solid #ddd;">${expense.amount}</td>
            `;
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        reportContent.appendChild(table);
        
        // Add charts section
        const chartsSection = document.createElement('div');
        chartsSection.innerHTML = `
            <div style="display: flex; justify-content: space-between;">
                <div style="width: 48%;">
                    <h3 style="text-align: center; color: #4361ee;">Expense Distribution</h3>
                    <canvas id="pdfPieChart" width="400" height="300"></canvas>
                </div>
                <div style="width: 48%;">
                    <h3 style="text-align: center; color: #4361ee;">Monthly Comparison</h3>
                    <canvas id="pdfBarChart" width="400" height="300"></canvas>
                </div>
            </div>
        `;
        reportContent.appendChild(chartsSection);
        
        // Append to body temporarily
        document.body.appendChild(reportContent);
        
        // Create charts for PDF
        const pdfPieCtx = document.getElementById('pdfPieChart').getContext('2d');
        const pdfBarCtx = document.getElementById('pdfBarChart').getContext('2d');
        
        // Calculate category totals for pie chart
        let foodAmount = 0;
        let travelAmount = 0;
        let billsAmount = 0;
        let otherAmount = 0;
        
        expenses.forEach(expense => {
            if (expense.category === 'Food') foodAmount += parseFloat(expense.amount);
            else if (expense.category === 'Travel') travelAmount += parseFloat(expense.amount);
            else if (expense.category === 'Bills') billsAmount += parseFloat(expense.amount);
            else otherAmount += parseFloat(expense.amount);
        });
        
        new Chart(pdfPieCtx, {
            type: 'pie',
            data: {
                labels: ['Food', 'Travel', 'Bills', 'Other'],
                datasets: [{
                    data: [foodAmount, travelAmount, billsAmount, otherAmount],
                    backgroundColor: [
                        '#ff6b6b',
                        '#4ecdc4',
                        '#45b7d1',
                        '#f9c74f'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
        
        // Bar chart data (using the same data as the main bar chart for consistency)
        const monthlyData = calculateMonthlyExpenses();
        new Chart(pdfBarCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Expenses (₹)',
                    data: monthlyData,
                    backgroundColor: '#4361ee',
                    borderWidth: 0,
                    borderRadius: 5
                }]
            },
            options: {
                responsive: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
        
        // Use html2canvas to capture the report content
        setTimeout(() => {
            html2canvas(reportContent, {
                scale: 2,
                useCORS: true,
                logging: false
            }).then(canvas => {
                // Remove the temporary content
                document.body.removeChild(reportContent);
                
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const imgWidth = 210; // A4 width in mm
                const imgHeight = canvas.height * imgWidth / canvas.width;
                
                pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
                pdf.save(`${fileName}.pdf`);
                
                showToast('PDF saved successfully!', 'success');
            }).catch(error => {
                console.error('Error generating PDF:', error);
                showToast('Error generating PDF. Please try again.', 'error');
            });
        }, 1000);
    }
    
    // Function to show toast notification
    window.showToast = function(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastBody = document.getElementById('toastBody');
        
        // Set message
        toastBody.textContent = message;
        
        // Set color based on type
        if (type === 'success') {
            toast.style.borderLeftColor = '#198754';
            toast.querySelector('.toast-header').style.background = 'linear-gradient(to right, #198754, #0f5e3d)';
        } else if (type === 'warning') {
            toast.style.borderLeftColor = '#ffc107';
            toast.querySelector('.toast-header').style.background = 'linear-gradient(to right, #ffc107, #d39e00)';
        } else if (type === 'error') {
            toast.style.borderLeftColor = '#dc3545';
            toast.querySelector('.toast-header').style.background = 'linear-gradient(to right, #dc3545, #c82333)';
        } else {
            toast.style.borderLeftColor = '#0dcaf0';
            toast.querySelector('.toast-header').style.background = 'linear-gradient(to right, #0dcaf0, #0aa2c0)';
        }
        
        // Show toast
        toast.style.display = 'block';
        
        // Auto hide after 3 seconds
        setTimeout(hideToast, 3000);
    }
    
    // Function to hide toast
    window.hideToast = function() {
        document.getElementById('toast').style.display = 'none';
    }
    
    // Toggle edit mode
    document.getElementById('toggleEditMode').addEventListener('change', function() {
        const editModeActions = document.querySelectorAll('.edit-mode-actions');
        editModeActions.forEach(action => {
            action.style.display = this.checked ? 'flex' : 'none';
        });
    });
    
    // Add event listener to form
    document.getElementById('expenseForm').addEventListener('submit', addExpense);
    
    // Initial UI update
    updateUI();
    
    // Add some sample data if empty
    if (expenses.length === 0) {
        // Get current year and month for sample data
        const currentYear = new Date().getFullYear();
        
        expenses = [
            { amount: '450.00', description: 'Lunch at Restaurant', category: 'Food', date: `${currentYear}-06-15` },
            { amount: '1200.00', description: 'Bus Ticket to Mumbai', category: 'Travel', date: `${currentYear}-06-10` },
            { amount: '3500.00', description: 'Electricity Bill', category: 'Bills', date: `${currentYear}-06-05` },
            { amount: '800.00', description: 'Movie Tickets', category: 'Other', date: `${currentYear}-06-12` },
            { amount: '250.00', description: 'Coffee with friends', category: 'Food', date: `${currentYear}-05-08` },
            { amount: '1800.00', description: 'Hotel Stay', category: 'Travel', date: `${currentYear}-04-20` },
            { amount: '2200.00', description: 'Internet Bill', category: 'Bills', date: `${currentYear}-04-15` }
        ];
        updateUI();
    }
});