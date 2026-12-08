const JSCPP = require('JSCPP');
const code = `
#include <iostream>
using namespace std;
int main() {
    cout << "Hola desde JSCPP!" << endl;
    return 0;
}
`;
JSCPP.run(code, '', {stdio: {write: s => process.stdout.write(s)}});
