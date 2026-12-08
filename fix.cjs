const fs = require('fs');

const files = [
    "src/components/cantera/articles/ArticleArreglos.tsx",
    "src/components/cantera/articles/ArticleArreglosIteracion.tsx"
];

for (const f of files) {
    let content = fs.readFileSync(f, 'utf-8');
    content = content.replace(/\\`/g, '`').replace(/\\\$\{/g, '${');
    fs.writeFileSync(f, content, 'utf-8');
}

console.log("Fixed!");
