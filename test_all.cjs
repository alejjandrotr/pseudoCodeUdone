const fs = require('fs');
const path = require('path');
const JSCPP = require('JSCPP');

const content = fs.readFileSync(path.join(__dirname, 'src', 'core', 'data', 'examExercises.ts'), 'utf-8');

// Extraer los ejercicios burdamente con expresiones regulares o eval
// Dado que es TS, podemos quitar los tipos y hacer un eval
let jsContent = content.replace(/export interface Exercise [\s\S]*?(?=export const EXAM_EXERCISES)/, '');
jsContent = jsContent.replace('export const EXAM_EXERCISES: Exercise[] = ', 'module.exports = ');
fs.writeFileSync('temp_exercises.cjs', jsContent);

const EXAM_EXERCISES = require('./temp_exercises.cjs');

EXAM_EXERCISES.forEach(ex => {
    console.log(`\n============================`);
    console.log(`Ejercicio ${ex.id}: ${ex.title}`);
    console.log(`============================`);
    
    // Probar el boilerplate tal cual, sin modificar
    const code = ex.boilerplate;
    
    ex.publicTests.forEach((test, idx) => {
        console.log(`\nPrueba ${idx + 1}:`);
        console.log(`Entrada: ${JSON.stringify(test.input)}`);
        
        let out = "";
        const config = {
            stdio: {
                write: s => { out += s; },
                drain: () => {},
            },
            unsigned_overflow: "warn"
        };
        
        try {
            JSCPP.run(code, test.input, config);
            console.log(`Salida OBTENIDA: ${JSON.stringify(out)}`);
            console.log(`Salida ESPERADA: ${JSON.stringify(test.expected_output)}`);
        } catch (e) {
            console.log(`ERROR: ${e.message}`);
        }
    });
});
