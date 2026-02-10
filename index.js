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
 * Tailwind CSS class order categories
 * Based on Tailwind's recommended class order
 */
const TAILWIND_CLASS_ORDER = {
    // Layout
    container: 0,
    box: 1,
    block: 2,
    inline: 2,
    flex: 2,
    grid: 2,
    hidden: 2,
    float: 3,
    clear: 4,
    isolation: 5,
    'object-fit': 6,
    'object-position': 7,
    overflow: 8,
    overscroll: 9,
    static: 10,
    fixed: 10,
    absolute: 10,
    relative: 10,
    sticky: 10,
    inset: 11,
    top: 11,
    right: 11,
    bottom: 11,
    left: 11,
    visible: 12,
    invisible: 12,
    z: 13,

    // Flexbox & Grid
    flex: 20,
    'flex-direction': 21,
    'flex-wrap': 22,
    'flex-grow': 23,
    'flex-shrink': 24,
    order: 25,
    grid: 26,
    'grid-cols': 27,
    'grid-rows': 28,
    gap: 29,
    'justify-content': 30,
    'justify-items': 31,
    'justify-self': 32,
    'align-content': 33,
    'align-items': 34,
    'align-self': 35,
    'place-content': 36,
    'place-items': 37,
    'place-self': 38,

    // Spacing
    p: 40,
    px: 41,
    py: 42,
    pt: 43,
    pr: 44,
    pb: 45,
    pl: 46,
    m: 47,
    mx: 48,
    my: 49,
    mt: 50,
    mr: 51,
    mb: 52,
    ml: 53,
    space: 54,

    // Sizing
    w: 60,
    'min-w': 61,
    'max-w': 62,
    h: 63,
    'min-h': 64,
    'max-h': 65,

    // Typography
    'font-family': 70,
    'font-size': 71,
    'font-smoothing': 72,
    'font-style': 73,
    'font-weight': 74,
    'font-variant': 75,
    'letter-spacing': 76,
    'line-height': 77,
    'list-style': 78,
    text: 79,
    'text-align': 80,
    'text-color': 81,
    'text-decoration': 82,
    'text-transform': 83,
    'vertical-align': 84,
    whitespace: 85,
    'word-break': 86,

    // Backgrounds
    bg: 90,
    'bg-attachment': 91,
    'bg-clip': 92,
    'bg-color': 93,
    'bg-origin': 94,
    'bg-position': 95,
    'bg-repeat': 96,
    'bg-size': 97,

    // Borders
    rounded: 100,
    border: 101,
    'border-width': 102,
    'border-color': 103,
    'border-style': 104,
    'divide-width': 105,
    'divide-color': 106,
    'divide-style': 107,
    'ring-width': 108,
    'ring-color': 109,
    'ring-offset': 110,

    // Effects
    shadow: 120,
    opacity: 121,
    'mix-blend': 122,
    'bg-blend': 123,

    // Filters
    filter: 130,
    blur: 131,
    brightness: 132,
    contrast: 133,
    grayscale: 134,
    'hue-rotate': 135,
    invert: 136,
    saturate: 137,
    sepia: 138,
    'backdrop-filter': 139,

    // Transitions & Animation
    transition: 150,
    duration: 151,
    ease: 152,
    delay: 153,
    animate: 154,

    // Transforms
    transform: 160,
    scale: 161,
    rotate: 162,
    translate: 163,
    skew: 164,
    'transform-origin': 165,

    // Interactivity
    cursor: 170,
    'pointer-events': 171,
    resize: 172,
    'scroll-behavior': 173,
    'scroll-snap': 174,
    'user-select': 175,

    // SVG
    fill: 180,
    stroke: 181,

    // Accessibility
    'sr-only': 190,
    'not-sr-only': 191
};

/**
 * Get the category order for a Tailwind class
 */
function getClassOrder(className) {
    // State variants (hover:, focus:, etc.) should be sorted after base classes
    const hasVariant = className.includes(':');
    const baseClass = hasVariant ? className.split(':').pop() : className;

    // Check for exact matches first
    let order = 999; // Default for unknown classes

    for (const [prefix, prefixOrder] of Object.entries(TAILWIND_CLASS_ORDER)) {
        if (baseClass.startsWith(prefix)) {
            order = prefixOrder;
            break;
        }
    }

    // State variants come after their base equivalents
    // Add 500 to push them to the end while maintaining relative order
    if (hasVariant) {
        return order + 500;
    }

    return order;
}

/**
 * Sort Tailwind classes in recommended order
 */
function sortTailwindClasses(classes) {
    // Create array with original indices for stable sort
    const classesWithIndex = classes.map((cls, index) => ({
        cls,
        index,
        order: getClassOrder(cls)
    }));

    if (process.env.DEBUG_SORT) {
        console.log('\n=== Sorting classes ===');
        classesWithIndex.forEach(item => {
            console.log(`${item.cls}: order=${item.order}`);
        });
    }

    const sorted = classesWithIndex
        .sort((a, b) => {
            if (a.order !== b.order) {
                return a.order - b.order;
            }

            // If same order, maintain original order (stable sort)
            return a.index - b.index;
        })
        .map(item => item.cls);

    if (process.env.DEBUG_SORT) {
        console.log('\nSorted:');
        sorted.forEach(cls => console.log(`  ${cls}`));
    }

    return sorted;
}

/**
 * Check if a class attribute should be expanded
 */
function shouldExpandClass(classValue, options) {
    if (!classValue || typeof classValue !== 'string') return false;

    const classes = classValue.trim().split(/\s+/).filter(Boolean);

    // Need at least 2 classes to expand
    if (classes.length <= 1) return false;

    // If multilineClassAlways is true, always expand
    if (options.multilineClassAlways) {
        return true;
    }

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

    // Handle already multiline classes: collapse to single line first
    // Remove all newlines and extra spaces
    const singleLineText = text.replace(/\s+/g, ' ').trim();
    let classes = singleLineText.split(/\s+/).filter(Boolean);

    if (classes.length <= 1) {
        return text;
    }

    // Check if we should expand based on printWidth
    // If multilineClassAlways is false and length is within printWidth, return single line
    if (!options.multilineClassAlways) {
        const classValue = classes.join(' ');
        const totalLength = classValue.length + 8; // +8 for 'class=""'
        const printWidth = options.printWidth || 80;

        if (totalLength <= printWidth) {
            // Return as single line
            return options.multilineClassSort !== false
                ? sortTailwindClasses(classes).join(' ')
                : classValue;
        }
    }

    // Sort classes if multilineClassSort option is enabled
    if (options.multilineClassSort !== false) {
        classes = sortTailwindClasses(classes);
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
 * Print ObjectExpression with custom indentation for ternary operator
 */
function printObjectInTernary(path, options, print) {
    const { indent, hardline, line, group, join } = doc.builders;
    const node = path.getValue();

    if (node.type !== 'ObjectExpression') {
        // Not an object, use default printing
        return path.call(print);
    }

    // Empty object
    if (node.properties.length === 0) {
        return '{}';
    }

    // Build object with proper indentation
    const properties = [];

    path.each((propertyPath) => {
        properties.push(propertyPath.call(print));
    }, 'properties');

    // Format: { + indent(properties) + closing brace with proper indent
    return group([
        '{',
        indent([
            hardline,
            join([',', hardline], properties),
            options.trailingComma !== 'none' ? ',' : ''
        ]),
        hardline,
        '}'
    ]);
}

/**
 * Create wrapped estree printer for ternary operator indentation fix
 */
function createWrappedEstreePrinter(basePrinter) {
    if (!basePrinter) return undefined;

    return {
        ...basePrinter,
        print(path, options, print) {
            const node = path.getValue();

            // Fix ternary operator indentation if option is enabled
            if (options.ternaryConsistentIndent !== false && node.type === 'ConditionalExpression') {
                const { group, line, indent: indentDoc, softline, ifBreak } = doc.builders;

                const parts = [];

                // Print test (condition)
                parts.push(path.call(print, 'test'));

                // Get consequent and alternate nodes
                const consequent = path.getValue().consequent;
                const alternate = path.getValue().alternate;

                // Determine if consequent/alternate are "simple" (literals, identifiers, etc.)
                const isSimpleNode = (n) => {
                    return n.type === 'Literal' ||
                           n.type === 'StringLiteral' ||
                           n.type === 'NumericLiteral' ||
                           n.type === 'BooleanLiteral' ||
                           n.type === 'Identifier' ||
                           n.type === 'NullLiteral' ||
                           n.type === 'TemplateLiteral' ||
                           (n.type === 'UnaryExpression' && isSimpleNode(n.argument));
                };

                const consequentIsSimple = isSimpleNode(consequent);
                const alternateIsSimple = isSimpleNode(alternate);

                // Print consequent (true branch)
                parts.push(line, '? ');

                if (consequent.type === 'ObjectExpression') {
                    // Custom print for object in ternary
                    parts.push(path.call((p) => printObjectInTernary(p, options, print), 'consequent'));
                } else if (consequentIsSimple) {
                    // Simple values: keep on same line
                    parts.push(path.call(print, 'consequent'));
                } else {
                    // Complex expressions: use default indentation
                    parts.push(indentDoc([softline, path.call(print, 'consequent')]));
                }

                // Print alternate (false branch)
                parts.push(line, ': ');

                if (alternate.type === 'ObjectExpression') {
                    // Custom print for object in ternary
                    parts.push(path.call((p) => printObjectInTernary(p, options, print), 'alternate'));
                } else if (alternateIsSimple) {
                    // Simple values: keep on same line
                    parts.push(path.call(print, 'alternate'));
                } else {
                    // Complex expressions: use default indentation
                    parts.push(indentDoc([softline, path.call(print, 'alternate')]));
                }

                return group(parts);
            }

            // For all other nodes, use the original printer
            return basePrinter.print(path, options, print);
        }
    };
}

/**
 * Create wrapped HTML printer with embed function
 */
function createWrappedHTMLPrinter(basePrinter) {
    if (!basePrinter) return undefined;

    return {
        ...basePrinter,
        embed(path, options) {
            const node = path.getValue();

            // Skip if multilineClass option is disabled
            if (options.multilineClass === false) {
                return basePrinter.embed ? basePrinter.embed(path, options) : null;
            }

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

                        // If formattedDoc is a string (single line), don't add hardline
                        if (typeof formattedDoc === 'string') {
                            return [node.name, '="', formattedDoc, '"'];
                        }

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
        // Wrap estree printer for ternary operator fix
        estree: createWrappedEstreePrinter(prettierPluginEstree.printers?.estree),
        // Custom printer for multiline class
        [MULTILINE_CLASS_LANGUAGE]: multilineClassPrinter
    },
    options: {
        multilineClass: {
            type: 'boolean',
            category: 'Global',
            default: true,
            description: 'Enable multiline class formatting for long class attributes'
        },
        multilineClassSort: {
            type: 'boolean',
            category: 'Global',
            default: true,
            description: 'Sort Tailwind CSS classes in recommended order'
        },
        multilineClassAlways: {
            type: 'boolean',
            category: 'Global',
            default: false,
            description: 'Always expand classes to multiline regardless of printWidth'
        },
        ternaryConsistentIndent: {
            type: 'boolean',
            category: 'Global',
            default: true,
            description: 'Use consistent tabWidth indentation for ternary operator branches'
        }
    }
};
