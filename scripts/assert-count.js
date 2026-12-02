// Fails when the number of tests changes without this number being changed on purpose.
import { readFileSync } from 'node:fs';

const EXPECTED_TESTS = 100;
const { numTotalTests } = JSON.parse(readFileSync('coverage/results.json', 'utf8'));
if (numTotalTests !== EXPECTED_TESTS) {
  console.error(`Expected ${EXPECTED_TESTS} tests, ran ${numTotalTests}.`);
  process.exit(1);
}
