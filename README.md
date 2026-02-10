# prettier-plugin-multiline-class

A Prettier plugin that formats long `class` and `className` attributes by expanding them to one class per line when they exceed the `printWidth`.

## Features

- Automatically formats class attributes that exceed `printWidth`
- One class per line for better readability
- Preserves short class lists (within `printWidth`)
- Works with HTML and Vue files (JSX/TSX support planned)
- Skips dynamic bindings (`:class`, `v-bind:class`, etc.)
- Compatible with `prettier-plugin-tailwindcss` via `prettier-plugin-merge`

## Installation

```bash
npm install --save-dev prettier-plugin-multiline-class
```

## Usage

Add the plugin to your Prettier configuration:

```js
// .prettierrc.js
module.exports = {
    plugins: ['prettier-plugin-multiline-class'],
    printWidth: 80,
    tabWidth: 4
};
```

### With prettier-plugin-tailwindcss

To use with `prettier-plugin-tailwindcss`, install `prettier-plugin-merge`:

```bash
npm install --save-dev prettier-plugin-merge prettier-plugin-tailwindcss
```

```js
// .prettierrc.js
module.exports = {
    plugins: [
        'prettier-plugin-merge',
        'prettier-plugin-tailwindcss',
        'prettier-plugin-multiline-class'
    ],
    printWidth: 80,
    tabWidth: 4
};
```

## Example

### Before

```html
<div
    class="absolute rounded-full border-2 border-[#0D69A7] bg-white shadow cursor-grab active:cursor-grabbing hover:bg-gray-50 focus:outline-none"
    :style="thumbAStyle"
></div>
```

### After

```html
<div
    class="
        absolute
        rounded-full
        border-2
        border-[#0D69A7]
        bg-white
        shadow
        cursor-grab
        active:cursor-grabbing
        hover:bg-gray-50
        focus:outline-none
    "
    :style="thumbAStyle"
></div>
```

## Rules

- Expands only when the class attribute line exceeds `printWidth`
- Indentation: attribute indentation + `tabWidth` spaces
- Supports both `class` and `className` attributes
- Skips dynamic bindings (`:class`, `v-bind:class`, `[class]`, `className={...}`)
- Skips empty class values
- Skips single-class attributes (no need to expand)
- Works with `.vue`, `.html`, `.jsx`, and `.tsx` files

## Testing

```bash
cd prettier-plugin-multiline-class
node test/test.js
```

## License

MIT
