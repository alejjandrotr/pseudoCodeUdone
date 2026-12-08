const JSCPP = require('JSCPP');
const code = `
#include <stdio.h>
int main() {
    printf("Hola desde C! %d", 42);
    return 0;
}
`;
try {
  JSCPP.run(code, '', {stdio: {write: s => process.stdout.write(s)}});
} catch (e) {
  console.error("Error:", e.message || e);
}
