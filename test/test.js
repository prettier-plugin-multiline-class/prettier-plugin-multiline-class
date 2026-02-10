import { strict as assert } from 'assert';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import prettier from 'prettier';
import plugin from '../index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const fixturesDir = join(__dirname, 'fixtures');

/**
 * Test helper to format and compare with expected output
 */
async function testFormat(inputFile, outputFile, parser, options = {}) {
    const input = readFileSync(join(fixturesDir, inputFile), 'utf-8');
    const expected = readFileSync(join(fixturesDir, outputFile), 'utf-8');

    const defaultOptions = {
        parser,
        plugins: [plugin],
        printWidth: 80,
        tabWidth: 4,
        ...options
    };

    console.log(`\n--- Testing ${inputFile} ---`);

    // Format the input
    const result = await prettier.format(input, defaultOptions);

    // Check if output matches expected
    try {
        assert.strictEqual(result.trim(), expected.trim());
        console.log(`✓ ${inputFile} formatted correctly`);
    } catch (err) {
        console.log(`✗ ${inputFile} formatting mismatch`);
        console.log('Expected:');
        console.log(expected);
        console.log('\nGot:');
        console.log(result);
        throw err;
    }

    // Idempotency test: format the result again
    const result2 = await prettier.format(result, defaultOptions);
    try {
        assert.strictEqual(result2, result);
        console.log(`✓ ${inputFile} is idempotent`);
    } catch (err) {
        console.log(`✗ ${inputFile} is not idempotent`);
        console.log('First format:');
        console.log(result);
        console.log('\nSecond format:');
        console.log(result2);
        throw err;
    }
}

/**
 * Run all tests
 */
async function runTests() {
    console.log('Running prettier-plugin-multiline-class tests...');

    try {
        // HTML tests
        await testFormat('input.html', 'output.html', 'html');

        // Vue tests
        await testFormat('input.vue', 'output.vue', 'vue');

        // JSX tests
        await testFormat('input.jsx', 'output.jsx', 'babel');

        console.log('\n✅ All tests passed!');
    } catch (err) {
        console.error('\n❌ Tests failed:', err.message);
        process.exit(1);
    }
}

runTests();
