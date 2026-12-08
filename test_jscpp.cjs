const JSCPP = require('JSCPP');

const codes = [
// 1. Strings without #include <string>
`
#include <iostream>
using namespace std;
int main() {
    string nombre;
    cin >> nombre;
    cout << nombre << endl;
    return 0;
}
`,
// 2. Arrays of strings
`
#include <iostream>
using namespace std;
int main() {
    string arr[2];
    cin >> arr[0] >> arr[1];
    cout << arr[0] << arr[1] << endl;
    return 0;
}
`
];

codes.forEach((code, i) => {
    console.log(`\n--- Test ${i+1} ---`);
    try {
        let out = "";
        const config = {
            stdio: {
                write: s => { out += s; },
                drain: () => {},
            }
        };
        JSCPP.run(code, "Harry Potter\n", config);
        console.log("Output:", out);
    } catch (e) {
        console.log("Error:", e.message);
    }
});
