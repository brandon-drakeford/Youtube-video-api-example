import js from '@eslint/js'
import globals from 'globals'
import hooks from 'eslint-plugin-react-hooks'
import react from 'eslint-plugin-react'
import a11y from 'eslint-plugin-jsx-a11y'

export default [
    { ignores: ['dist/**', 'coverage/**'] },
    js.configs.recommended,
    {
        files: ['src/**/*.{js,jsx}'],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { 'react-hooks': hooks, react, 'jsx-a11y': a11y },
        rules: {
            ...hooks.configs.recommended.rules,
            ...a11y.configs.recommended.rules,
            'react/jsx-uses-vars': 'error',
            'react/jsx-no-undef': 'error',
        },
    },
    { files: ['*.config.js'], languageOptions: { globals: globals.node } },
]
