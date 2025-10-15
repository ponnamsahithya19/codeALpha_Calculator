// Simple calculator logic with keyboard support and live evaluation
(() => {
  const expEl = document.getElementById('expression');
  const resEl = document.getElementById('result');
  const keys = document.querySelectorAll('.btn');
  let expression = '';

  function sanitizeForEval(expr){
    // Replace unicode operators with JS equivalents
    return expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  }

  function safeEval(expr){
    // Allow only digits, operators, parentheses, decimal and spaces
    const clean = expr.replace(/[^\d+\-*/(). %]/g, '');
    // Prevent dangerous sequences like multiple consecutive operators except minus and dot allowed appropriately
    try {
      // Use Function constructor to evaluate numeric expression only
      // eslint-disable-next-line no-new-func
      const fn = new Function('return (' + clean + ')');
      const v = fn();
      if (typeof v === 'number' && isFinite(v)) return v;
      return null;
    } catch (e) {
      return null;
    }
  }

  function updateDisplay(){
    expEl.textContent = expression || '0';
    const evaluated = safeEval(sanitizeForEval(expression));
    resEl.textContent = (evaluated === null || expression.trim() === '') ? '0' : evaluated;
  }

  function pressValue(val){
    // Prevent unwanted characters
    if (val === '.' ){
      // avoid multiple decimals in last number part
      const parts = expression.split(/[\+\-\×\÷\*\/\(\)]/);
      const last = parts[parts.length-1];
      if (last.includes('.')) return;
    }
    expression += val;
    updateDisplay();
  }

  function clearAll(){ expression = ''; updateDisplay(); }
  function backspace(){ expression = expression.slice(0,-1); updateDisplay(); }
  function doEquals(){
    const evaluated = safeEval(sanitizeForEval(expression));
    if (evaluated !== null){
      expression = String(evaluated);
      updateDisplay();
    } else {
      // simple feedback on invalid expression
      resEl.textContent = 'Error';
      setTimeout(updateDisplay, 800);
    }
  }

  keys.forEach(k=>{
    k.addEventListener('click', ()=>{
      const v = k.dataset.value;
      const action = k.dataset.action;
      if (action === 'clear'){ clearAll(); return; }
      if (action === 'back'){ backspace(); return; }
      if (action === 'equals'){ doEquals(); return; }
      if (v) pressValue(v);
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; // ignore combos
    const key = e.key;
    if (/^[0-9]$/.test(key)) { pressValue(key); e.preventDefault(); return; }
    if (key === '.') { pressValue('.'); e.preventDefault(); return; }
    if (key === '+' || key === '-' ) { pressValue(key); e.preventDefault(); return; }
    if (key === '*' || key === 'x' || key === 'X') { pressValue('×'); e.preventDefault(); return; }
    if (key === '/' ) { pressValue('÷'); e.preventDefault(); return; }
    if (key === 'Enter' || key === '='){ doEquals(); e.preventDefault(); return; }
    if (key === 'Backspace'){ backspace(); e.preventDefault(); return; }
    if (key === 'Escape'){ clearAll(); e.preventDefault(); return; }
    if (key === '(' || key === ')'){ pressValue(key); e.preventDefault(); return; }
  });

  // Initialize
  updateDisplay();
})();