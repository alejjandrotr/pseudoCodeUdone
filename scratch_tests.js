function texto_burlon(frase) {
    let result = "";
    let isUpper = true;
    for (let i = 0; i < frase.length; i++) {
        const char = frase[i];
        if (char === ' ') {
            result += char;
        } else {
            result += isUpper ? char.toUpperCase() : char.toLowerCase();
            isUpper = !isUpper;
        }
    }
    return result;
}

function descifrar_runas(palabras) {
    const invertidas = palabras.map(palabra => palabra.split('').reverse().join(''));
    return invertidas.join('-');
}

function energia_traslador(matriz) {
    let sum = 0;
    for (let i = 0; i < matriz.length; i++) {
        sum += matriz[i][i];
    }
    return sum;
}

function suma_perimetro(matriz) {
    if (matriz.length === 0 || matriz[0].length === 0) return 0;
    let sum = 0;
    let rows = matriz.length;
    let cols = matriz[0].length;
    
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            if (i === 0 || i === rows - 1 || j === 0 || j === cols - 1) {
                sum += matriz[i][j];
            }
        }
    }
    return sum;
}

console.log("=== TESTS ===");
console.log("1. texto_burlon");
console.log(`Input: "hola" -> Expected: "HoLa", Got: "${texto_burlon("hola")}"`);
console.log(`Input: "hola mundo" -> Expected: "HoLa MuNdO", Got: "${texto_burlon("hola mundo")}"`);

console.log("\n2. descifrar_runas");
console.log(`Input: ["hola", "mundo"] -> Expected: "aloh-odnum", Got: "${descifrar_runas(["hola", "mundo"])}"`);

console.log("\n3. energia_traslador");
console.log(`Input: [[1, 2], [3, 4]] -> Expected: 5, Got: ${energia_traslador([[1, 2], [3, 4]])}`);
console.log(`Input: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] -> Expected: 15, Got: ${energia_traslador([[1, 2, 3], [4, 5, 6], [7, 8, 9]])}`);

console.log("\n4. suma_perimetro");
console.log(`Input: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] -> Expected: 40 (1+2+3+6+9+8+7+4), Got: ${suma_perimetro([[1, 2, 3], [4, 5, 6], [7, 8, 9]])}`);
console.log(`Input: [[1, 2], [3, 4]] -> Expected: 10, Got: ${suma_perimetro([[1, 2], [3, 4]])}`);
