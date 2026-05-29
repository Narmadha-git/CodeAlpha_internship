class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }
    
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }
    
    delete() {
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }
    
    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }
    
    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }
    
    percent() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = (current / 100).toString();
        this.updateDisplay();
    }
    
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    alert("Cannot divide by zero");
                    this.clear();
                    this.updateDisplay();
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }
        
        // Add to history
        const expression = `${prev} ${this.operation} ${current}`;
        const result = computation;
        addToHistory(expression, result);
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }
    
    updateDisplay() {
        // Format numbers with commas for better readability
        const formatNumber = (num) => {
            if (num === '') return '';
            const parts = num.toString().split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            return parts.join('.');
        };
        
        this.currentOperandElement.innerText = formatNumber(this.currentOperand);
        if (this.operation != null) {
            this.previousOperandElement.innerText = `${formatNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
    }
}

// Initialize Calculator
const previousOperandElement = document.getElementById('previousOperand');
const currentOperandElement = document.getElementById('currentOperand');
const calculator = new Calculator(previousOperandElement, currentOperandElement);

// History functionality
let calculationHistory = JSON.parse(localStorage.getItem('calcHistory')) || [];

function addToHistory(expression, result) {
    calculationHistory.unshift({ expression, result });
    if (calculationHistory.length > 20) {
        calculationHistory.pop();
    }
    localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
    renderHistory();
}

function renderHistory() {
    const historyList = document.getElementById('historyList');
    if (calculationHistory.length === 0) {
        historyList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No calculations yet</p>';
        return;
    }
    
    historyList.innerHTML = calculationHistory.map((item, index) => `
        <div class="history-item" data-index="${index}">
            <div class="history-expression">${item.expression} =</div>
            <div class="history-result">${item.result}</div>
        </div>
    `).join('');
    
    // Add click events to history items
    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            const historyItem = calculationHistory[index];
            calculator.currentOperand = historyItem.result.toString();
            calculator.updateDisplay();
            closeHistoryPanel();
        });
    });
}

function clearHistory() {
    calculationHistory = [];
    localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
    renderHistory();
}

// History panel controls
const historyBtn = document.getElementById('historyBtn');
const historyPanel = document.getElementById('historyPanel');
const closeHistory = document.getElementById('closeHistory');
const clearHistoryBtn = document.getElementById('clearHistory');

if (historyBtn) {
    historyBtn.addEventListener('click', () => {
        historyPanel.classList.add('open');
        renderHistory();
    });
}

if (closeHistory) {
    closeHistory.addEventListener('click', closeHistoryPanel);
}

if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', clearHistory);
}

function closeHistoryPanel() {
    historyPanel.classList.remove('open');
}

// Close history panel when clicking outside
document.addEventListener('click', (e) => {
    if (historyPanel && !historyPanel.contains(e.target) && e.target !== historyBtn) {
        closeHistoryPanel();
    }
});

// Button Event Listeners
document.querySelectorAll('[data-number]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.number);
        calculator.updateDisplay();
    });
});

document.querySelectorAll('[data-operator]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.operator);
        calculator.updateDisplay();
    });
});

document.querySelector('[data-action="clear"]').addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

document.querySelector('[data-action="delete"]').addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

document.querySelector('[data-action="equals"]').addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

document.querySelector('[data-action="percent"]').addEventListener('click', () => {
    calculator.percent();
});

// Keyboard Support
document.addEventListener('keydown', (event) => {
    const key = event.key;
    
    // Numbers and decimal
    if ((key >= '0' && key <= '9') || key === '.') {
        event.preventDefault();
        calculator.appendNumber(key);
        calculator.updateDisplay();
    }
    
    // Operators
    if (key === '+' || key === '-' || key === '*' || key === '/') {
        event.preventDefault();
        let operator = key;
        if (key === '/') operator = '/';
        if (key === '*') operator = '*';
        calculator.chooseOperation(operator);
        calculator.updateDisplay();
    }
    
    // Equals
    if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
    }
    
    // Clear
    if (key === 'Escape') {
        event.preventDefault();
        calculator.clear();
        calculator.updateDisplay();
    }
    
    // Delete/Backspace
    if (key === 'Backspace') {
        event.preventDefault();
        calculator.delete();
        calculator.updateDisplay();
    }
    
    // Percent
    if (key === '%') {
        event.preventDefault();
        calculator.percent();
    }
});

// Dark/Light Mode Toggle
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark');
    document.body.classList.toggle('light');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    themeToggle.checked = true;
} else {
    document.body.classList.add('light');
}
