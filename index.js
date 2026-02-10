import * as prettierParserHTML from 'prettier/plugins/html';
import * as prettierParserBabel from 'prettier/plugins/babel';
import * as prettierParserTypeScript from 'prettier/plugins/typescript';
import * as prettierPluginEstree from 'prettier/plugins/estree';
import { doc } from 'prettier';

/**
 * Custom language for multiline class formatting
 */
const MULTILINE_CLASS_LANGUAGE = 'multiline-class';

/**
 * Check if a class attribute should be expanded
 */
function shouldExpandClass(classValue, options) {
    if (!classValue || typeof classValue !== 'string') return false;

    const classes = classValue.trim().split(/\s+/).filter(Boolean);

    // Need at least 2 classes to expand
    if (classes.length <= 1) return false;

    // Check if the total length exceeds printWidth (approximate)
    const printWidth = options.printWidth || 80;
    const totalLength = classValue.length + 8; // +8 for 'class=""'

    return totalLength > printWidth;
}

/**
 * Format class value as multiline using Prettier doc builders
 */
function formatMultilineClass(text, options) {
    const { line, indent, hardline } = doc.builders;

    const classes = text.trim().split(/\s+/).filter(Boolean);

    if (classes.length <= 1) {
        return text;
    }

    // Create a doc with each class on its own line, all indented
    // Build: indent([hardline, class1, hardline, class2, ..., hardline, classN]) + hardline
    const classLines = [hardline]; // Start with hardline inside indent
    classes.forEach((cls, index) => {
        classLines.push(cls);
        if (index < classes.length - 1) {
            classLines.push(hardline);
        }
    });

    return [indent(classLines), hardline];
}

/**
 * Create multiline class parser
 */
const multilineClassParser = {
    parse(text, options) {
        // Simple AST: just return the text
        return {
            type: 'multiline-class-root',
            value: text
        };
    },
    astFormat: MULTILINE_CLASS_LANGUAGE,
    locStart: () => 0,
    locEnd: () => 0
};

/**
 * Create multiline class printer
 */
const multilineClassPrinter = {
    print(path, options, print) {
        const node = path.getValue();
        if (node.type === 'multiline-class-root') {
            return formatMultilineClass(node.value, options);
        }
        return '';
    }
};

/**
 * Create wrapped HTML printer with embed function
 */
function createWrappedHTMLPrinter(basePrinter) {
    if (!basePrinter) return undefined;

    return {
        ...basePrinter,
        embed(path, options) {
            const node = path.getValue();

            // Check if this is an attribute node with class/className
            // HTML/Vue AST uses 'name' for attribute name
            if (node.name === 'class' || node.name === 'className') {
                // Skip dynamic bindings (check name prefix)
                if (node.name.startsWith(':') ||
                    node.name.startsWith('v-bind:') ||
                    node.name.startsWith('[')) {
                    return null;
                }

                // Get the value
                const value = node.value;
                if (!value) return null;

                // The value is a string in HTML/Vue AST
                const classValue = typeof value === 'string' ? value : (value.value || value);

                if (shouldExpandClass(classValue, options)) {
                    // Return embedded doc for custom formatting
                    return async (textToDoc) => {
                        const { hardline } = doc.builders;
                        const formattedDoc = await textToDoc(classValue, {
                            parser: MULTILINE_CLASS_LANGUAGE,
                            __inMultilineClass: true
                        });

                        // Return doc with attribute name and quotes
                        // embed replaces the entire attribute node
                        // Add hardline before closing quote to put it on its own line
                        return [node.name, '="', formattedDoc, hardline, '"'];
                    };
                }
            }

            // Fallback to base printer's embed if it exists
            if (basePrinter.embed) {
                return basePrinter.embed(path, options);
            }

            return null;
        }
    };
}

// Export the plugin
export default {
    languages: [
        {
            name: MULTILINE_CLASS_LANGUAGE,
            parsers: [MULTILINE_CLASS_LANGUAGE]
        }
    ],
    parsers: {
        // Original parsers
        html: prettierParserHTML.parsers.html,
        vue: prettierParserHTML.parsers.vue,
        angular: prettierParserHTML.parsers.angular,
        lwc: prettierParserHTML.parsers.lwc,
        babel: prettierParserBabel.parsers.babel,
        'babel-ts': prettierParserBabel.parsers['babel-ts'],
        typescript: prettierParserTypeScript.parsers.typescript,
        // Custom parser for multiline class
        [MULTILINE_CLASS_LANGUAGE]: multilineClassParser
    },
    printers: {
        // Wrap HTML printer
        html: createWrappedHTMLPrinter(prettierParserHTML.printers?.html),
        // Wrap Babel/JSX printer
        'babel-ast': createWrappedHTMLPrinter(prettierPluginEstree.printers?.['estree-json']),
        estree: createWrappedHTMLPrinter(prettierPluginEstree.printers?.estree),
        // Custom printer for multiline class
        [MULTILINE_CLASS_LANGUAGE]: multilineClassPrinter
    }
};
