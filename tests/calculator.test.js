import test from "node:test";
import assert from "node:assert/strict";
import { evaluateExpression, formatResult } from "../src/calculator.js";

test("handles arithmetic and operator precedence", () => {
  assert.equal(evaluateExpression("2 + 3 * 4"), 14);
  assert.equal(evaluateExpression("(2 + 3) * 4"), 20);
  assert.equal(evaluateExpression("18 / 3 - 2"), 4);
});

test("handles powers, percentages and factorials", () => {
  assert.equal(evaluateExpression("2^3^2"), 512);
  assert.equal(evaluateExpression("25% * 200"), 50);
  assert.equal(evaluateExpression("5!"), 120);
});

test("supports constants and scientific functions", () => {
  assert.equal(evaluateExpression("sqrt(81) + abs(-2)"), 11);
  assert.equal(evaluateExpression("sin(30)").toFixed(8), "0.50000000");
  assert.equal(evaluateExpression("sin(pi / 2)", "RAD").toFixed(8), "1.00000000");
  assert.equal(evaluateExpression("log(1000)"), 3);
});

test("supports negative values and inverse trigonometry", () => {
  assert.equal(evaluateExpression("-2^2"), -4);
  assert.equal(evaluateExpression("2^-2"), 0.25);
  assert.equal(evaluateExpression("asin(1)"), 90);
});

test("rejects invalid expressions and unsafe code", () => {
  assert.throws(() => evaluateExpression("8 / 0"), /divide by zero/i);
  assert.throws(() => evaluateExpression("unknown(2)"), /supported function/i);
  assert.throws(() => evaluateExpression("2 + window.alert(1)"));
  assert.throws(() => evaluateExpression("sqrt(-4)"), /finite result/i);
});

test("formats results to the selected precision", () => {
  assert.equal(formatResult(12345.6789, 2), "12,345.68");
  assert.equal(formatResult(0.5, 0), "1");
});
