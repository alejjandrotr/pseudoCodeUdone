import { EXAM_EXERCISES } from './src/core/data/examExercises';
import JSCPP from 'JSCPP';

EXAM_EXERCISES.forEach(ex => {
    console.log(`\n============================`);
    console.log(`Ejercicio ${ex.id}: ${ex.title}`);
    console.log(`============================`);
    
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
