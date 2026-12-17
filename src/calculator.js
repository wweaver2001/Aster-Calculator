const CONSTANTS = {
  pi: Math.PI,
  e: Math.E
};

const MAX_FACTORIAL = 170;

function tokenize(source) {
  const tokens = [];
  let index = 0;

  while (index < source.length) {
    const rest = source.slice(index);
    const whitespace = rest.match(/^\s+/);
    if (whitespace) {
      index += whitespace[0].length;
      continue;
    }

    const number = rest.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
    if (number) {
      tokens.push({ type: "number", value: Number(number[0]) });
      index += number[0].length;
      continue;
    }

    const name = rest.match(/^[a-z]+/i);
    if (name) {
      tokens.push({ type: "name", value: name[0].toLowerCase() });
      index += name[0].length;
      continue;
    }

    const character = source[index];
    if ("+-*/^%!(),".includes(character)) {
      tokens.push({ type: "symbol", value: character });
      index += 1;
      continue;
    }

    throw new Error(`I don't recognise “${character}”.`);
  }

  return tokens;
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_FACTORIAL) {
    throw new Error("Factorial needs a whole number from 0 to 170.");
  }

  let result = 1;
  for (let number = 2; number <= value; number += 1) {
    result *= number;
  }
  return result;
}

function getFunctions(angleMode) {
  const toRadians = (value) => angleMode === "DEG" ? value * Math.PI / 180 : value;
  const fromRadians = (value) => angleMode === "DEG" ? value * 180 / Math.PI : value;

  return {
    sin: (value) => Math.sin(toRadians(value)),
    cos: (value) => Math.cos(toRadians(value)),
    tan: (value) => Math.tan(toRadians(value)),
    asin: (value) => fromRadians(Math.asin(value)),
    acos: (value) => fromRadians(Math.acos(value)),
    atan: (value) => fromRadians(Math.atan(value)),
    sqrt: (value) => Math.sqrt(value),
    abs: (value) => Math.abs(value),
    ln: (value) => Math.log(value),
    log: (value) => Math.log10(value),
    floor: (value) => Math.floor(value),
    ceil: (value) => Math.ceil(value),
    round: (value) => Math.round(value),
    exp: (value) => Math.exp(value)
  };
}

/** Evaluate a maths expression without using eval() or the Function constructor. */
export function evaluateExpression(source, angleMode = "DEG") {
  if (typeof source !== "string" || !source.trim()) {
    throw new Error("Enter an expression first.");
  }

  const tokens = tokenize(source);
  const functions = getFunctions(angleMode);
  let position = 0;

  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const match = (symbol) => {
    if (peek()?.value === symbol) {
      take();
      return true;
    }
    return false;
  };

  function parseExpression() {
    let value = parseTerm();
    while (peek()?.value === "+" || peek()?.value === "-") {
      const operator = take().value;
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseUnary();
    while (["*", "/"].includes(peek()?.value)) {
      const operator = take().value;
      const right = parseUnary();
      if (operator === "/" && right === 0) {
        throw new Error("You can't divide by zero.");
      }
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }

  function parseUnary() {
    if (match("+")) return parseUnary();
    if (match("-")) return -parseUnary();
    return parsePower();
  }

  function parsePower() {
    let value = parsePostfix();
    if (match("^")) {
      value = value ** parseUnary();
    }
    return value;
  }

  function parsePostfix() {
    let value = parsePrimary();
    while (peek()?.value === "!" || peek()?.value === "%") {
      const operator = take().value;
      value = operator === "!" ? factorial(value) : value / 100;
    }
    return value;
  }

  function parsePrimary() {
    const token = take();
    if (!token) throw new Error("The expression looks incomplete.");

    if (token.type === "number") return token.value;

    if (token.value === "(") {
      const value = parseExpression();
      if (!match(")")) throw new Error("There's a missing closing bracket.");
      return value;
    }

    if (token.type === "name") {
      if (Object.hasOwn(CONSTANTS, token.value)) return CONSTANTS[token.value];
      if (!Object.hasOwn(functions, token.value)) {
        throw new Error(`“${token.value}” isn't a supported function.`);
      }
      if (!match("(")) throw new Error(`Add brackets after ${token.value}.`);

      const args = [];
      if (peek()?.value !== ")") {
        args.push(parseExpression());
        while (match(",")) args.push(parseExpression());
      }
      if (!match(")")) throw new Error("There's a missing closing bracket.");
      if (args.length !== 1) throw new Error(`${token.value} expects one value.`);
      return functions[token.value](args[0]);
    }

    throw new Error("The expression looks incomplete.");
  }

  const result = parseExpression();
  if (position < tokens.length) {
    throw new Error(`Check the “${tokens[position].value}” near the end.`);
  }
  if (!Number.isFinite(result)) {
    throw new Error("That operation doesn't have a real, finite result.");
  }
  return Object.is(result, -0) ? 0 : result;
}

export function formatResult(value, decimalPlaces = 10) {
  if (!Number.isFinite(value)) return "Error";
  const safePlaces = Math.min(12, Math.max(0, Number(decimalPlaces) || 0));
  const rounded = Number(value.toFixed(safePlaces));
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: safePlaces,
    useGrouping: true
  }).format(rounded);
}
