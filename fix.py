import sys

files = [
    "src/components/cantera/articles/ArticleArreglos.tsx",
    "src/components/cantera/articles/ArticleArreglosIteracion.tsx"
]

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    content = content.replace('\\`', '`').replace('\\${', '${')
    
    with open(f, 'w', encoding='utf-8') as file:
        file.write(content)

print("Fixed!")
