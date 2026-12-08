const fs = require('fs');
const path = require('path');

function replaceSyntaxInFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace "Para <var> <- <start> Hasta <end> Con Paso <step> Hacer" 
    // with "Para <var> = <start> Hasta <end> Inc <step>" (or Dec if step is negative)
    content = content.replace(/Para\s+([a-zA-Z0-9_]+)\s*<-\s*([^\s]+)\s+Hasta\s+([^\s]+)\s+Con Paso\s+(-?[0-9]+)\s+Hacer/g, (match, v, start, end, step) => {
        const stepNum = parseInt(step);
        if (stepNum < 0) {
            return `Para ${v} = ${start} Hasta ${end} Dec ${Math.abs(stepNum)}`;
        } else {
            return `Para ${v} = ${start} Hasta ${end} Inc ${stepNum}`;
        }
    });
    
    // Also handle cases where it was just "Para <var> <- <start> Hasta <end> Hacer"
    content = content.replace(/Para\s+([a-zA-Z0-9_]+)\s*<-\s*([^\s]+)\s+Hasta\s+([^\s]+)\s+Hacer/g, (match, v, start, end) => {
        return `Para ${v} = ${start} Hasta ${end}`;
    });

    // We also need to fix multiple instructions per line separated by ";" in pseudocode blocks
    // Usually these look like: A[1]<-1; A[2]<-3; A[3]<-5
    // We can do a simple regex that finds ; in pseudocode blocks, but we need to be careful with strings.
    // Let's just fix the specific ones we know from the grep output.
    content = content.replace(/([a-zA-Z0-9_\[\]]+)\s*<-\s*([^;]+);\s*/g, "$1 <- $2\n    ");
    
    // Some specific known multiple assignments:
    content = content.replace(/A\[1\]<-1; A\[2\]<-3; A\[3\]<-5; A\[4\]<-7; A\[5\]<-9/g, "A[1]<-1\n    A[2]<-3\n    A[3]<-5\n    A[4]<-7\n    A[5]<-9");
    content = content.replace(/B\[1\]<-2; B\[2\]<-4; B\[3\]<-6; B\[4\]<-8; B\[5\]<-10/g, "B[1]<-2\n    B[2]<-4\n    B[3]<-6\n    B[4]<-8\n    B[5]<-10");

    fs.writeFileSync(filePath, content, 'utf8');
}

const dirs = [
    'd:\\proyects\\2026\\tutorial-pseudocodigo\\docs\\clases\\5-arreglos',
    'd:\\proyects\\2026\\tutorial-pseudocodigo\\src\\components\\cantera\\articles'
];

dirs.forEach(dir => {
    fs.readdirSync(dir).forEach(file => {
        if (file.endsWith('.md') || file.endsWith('.tsx')) {
            replaceSyntaxInFile(path.join(dir, file));
        }
    });
});
console.log("Done!");
