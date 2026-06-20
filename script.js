class Calculator {
  constructor(displayEl, tapeEl) {
    this.displayEl = displayEl;
    this.tapeEl = tapeEl;
    this.history = [];
    this.clear();
  }

  clear() {
    this.currentOperand = '0';
    this.previousOperand = '';
    this.operation = undefined;
    this.shouldResetScreen = false;
    this.updateDisplay();
  }

  delete() {
    if (this.shouldResetScreen) return;
    this.currentOperand = this.currentOperand.toString().slice(0, -1);
    if (this.currentOperand === '' || this.currentOperand === '-') this.currentOperand = '0';
    this.updateDisplay();
  }

  appendNumber(number) {
    if (this.currentOperand === 'Error') this.currentOperand = '0';
    if (this.shouldResetScreen) {
      this.currentOperand = '';
      this.shouldResetScreen = false;
    }
    if (number === '.' && this.currentOperand.includes('.')) return;
    if (this.currentOperand === '0' && number !== '.') this.currentOperand = number;
    else this.currentOperand = this.currentOperand.toString() + number;
    this.updateDisplay();
  }

  choosePercent() {
    if (this.currentOperand === 'Error') return;
    const value = parseFloat(this.currentOperand);
    if (isNaN(value)) return;
    this.currentOperand = (value / 100).toString();
    this.shouldResetScreen = false;
    this.updateDisplay();
  }

  chooseOperation(operation) {
    if (this.currentOperand === '' || this.currentOperand === 'Error') return;
    if (this.previousOperand !== '' && !this.shouldResetScreen) {
      this.compute(false);
    }
    this.operation = operation;
    this.previousOperand = this.currentOperand;
    this.shouldResetScreen = true;
  }

  compute(print = true) {
    if (this.operation === undefined || this.previousOperand === '') return;
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);
    if (isNaN(prev) || isNaN(current)) return;

    let computation;
    switch (this.operation) {
      case '+':
        computation = prev + current;
        break;
      case '−':
        computation = prev - current;
        break;
      case '×':
        computation = prev * current;
        break;
      case '÷':
        if (current === 0) {
          this.currentOperand = 'Error';
          this.previousOperand = '';
          this.operation = undefined;
          this.shouldResetScreen = true;
          this.updateDisplay();
          return;
        }
        computation = prev / current;
        break;
      default:
        return;
    }

    if (print) {
      const expression = `${this.formatNumber(prev)} ${this.operation} ${this.formatNumber(current)}`;
      this.printToTape(expression, this.formatNumber(computation));
    }

    this.currentOperand = computation.toString();
    this.operation = undefined;
    this.previousOperand = '';
    this.shouldResetScreen = true;
    this.updateDisplay();
  }

  formatNumber(number) {
    if (number === undefined || number === null || number === '' || isNaN(number)) return number;
    const stringNumber = number.toString();
    const [intPart, decPart] = stringNumber.split('.');
    const intDigits = parseInt(intPart, 10);
    const formattedInt = isNaN(intDigits) ? '0' : intDigits.toLocaleString('en');
    return decPart != null ? `${formattedInt}.${decPart}` : formattedInt;
  }

  updateDisplay() {
    this.displayEl.textContent =
      this.currentOperand === 'Error' ? 'Error' : this.formatNumber(this.currentOperand);
  }

  printToTape(expression, result) {
    this.history.unshift({ expression, result });
    this.renderTape();
  }

  renderTape() {
    if (this.history.length === 0) {
      this.tapeEl.innerHTML = '<p class="tape-empty">— tape is empty —</p>';
      return;
    }
    this.tapeEl.innerHTML = this.history
      .slice(0, 50)
      .map(h => `<p class="tape-line"><span>${h.expression}</span><span>= ${h.result}</span></p>`)
      .join('');
  }
}

const displayEl = document.getElementById('display');
const tapeEl = document.getElementById('tape');
const calculator = new Calculator(displayEl, tapeEl);

document.querySelectorAll('.key').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.num !== undefined) {
      calculator.appendNumber(button.dataset.num);
      return;
    }
    const action = button.dataset.action;
    if (action === 'decimal') calculator.appendNumber('.');
    else if (action === 'clear') calculator.clear();
    else if (action === 'delete') calculator.delete();
    else if (action === 'percent') calculator.choosePercent();
    else if (action === 'operator') calculator.chooseOperation(button.dataset.op);
    else if (action === 'equals') calculator.compute();
  });
});

const keyMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };

window.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') {
    calculator.appendNumber(e.key);
    flashKey(`[data-num="${e.key}"]`);
    return;
  }
  if (e.key === '.') {
    calculator.appendNumber('.');
    flashKey('[data-action="decimal"]');
    return;
  }
  if (['+', '-', '*', '/'].includes(e.key)) {
    const op = keyMap[e.key];
    calculator.chooseOperation(op);
    flashKey(`[data-op="${op}"]`);
    return;
  }
  if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculator.compute();
    flashKey('[data-action="equals"]');
    return;
  }
  if (e.key === 'Backspace') {
    calculator.delete();
    flashKey('[data-action="delete"]');
    return;
  }
  if (e.key === 'Escape') {
    calculator.clear();
    flashKey('[data-action="clear"]');
    return;
  }
  if (e.key === '%') {
    calculator.choosePercent();
    flashKey('[data-action="percent"]');
  }
});

function flashKey(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 120);
}
