export interface AuthorshipQuestion {
  id: number;
  category: 'variables' | 'arreglos' | 'condicionales' | 'ciclos' | 'reparto' | 'proceso';
  text: string;
}

/**
 * Banco de 50 preguntas de verificación de autoría para el Proyecto 1
 * ("Operación Entrega Navideña en Planet Express").
 *
 * Limitado ESTRICTAMENTE al contenido visto hasta el Objetivo 1:
 * - Asignación, lectura y escritura
 * - Variables, constantes, contadores, acumuladores y banderas
 * - Condicionales (Si / Sino / Caso)
 * - Ciclos repetitivos (Para / Mientras / Repetir)
 * - Arreglos unidimensionales y arreglos paralelos
 */
export const AUTHORSHIP_QUESTIONS_V2: AuthorshipQuestion[] = [
  // 1-14: Variables, constantes, asignación, lectura y escritura
  { id: 1, category: 'variables', text: 'Nombra al menos tres variables que hayas creado en tu código y cuenta brevemente para qué sirve cada una.' },
  { id: 2, category: 'variables', text: 'Elige una variable cualquiera de tu programa, di su nombre y explica en qué momento cambia de valor con una asignación.' },
  { id: 3, category: 'variables', text: '¿Qué tipo de dato usaste para almacenar el nivel de sospecha acumulado de Juan, Ana y Pedro?' },
  { id: 4, category: 'variables', text: '¿Cómo llamaste a las variables contadoras que usaste para saber cuántos regalos recibió cada persona?' },
  { id: 5, category: 'variables', text: '¿Usaste alguna variable bandera (lógica o numérica) para saber si un regalo fue encontrado o no? ¿Cómo la llamaste?' },
  { id: 6, category: 'variables', text: '¿Tuviste alguna variable auxiliar que solo sirvió para intercambiar o guardar un valor temporal? Cuéntanos para qué la usaste.' },
  { id: 7, category: 'variables', text: '¿Qué variable de tu código se encarga de controlar el índice o posición al recorrer los regalos?' },
  { id: 8, category: 'variables', text: '¿Declaraste alguna constante en tu programa (por ejemplo, el tamaño de los arreglos o la cantidad de regalos)? ¿Cómo se llama?' },
  { id: 9, category: 'variables', text: '¿Cuál es el nombre de la variable acumuladora donde sumaste la sospecha total de una carta?' },
  { id: 10, category: 'variables', text: '¿Con qué valor inicializaste tus contadores y acumuladores antes de empezar el reparto? ¿Por qué?' },
  { id: 11, category: 'variables', text: '¿Qué variables usaste para guardar quién tenía el listado más sospechoso y quién tenía el menos sospechoso?' },
  { id: 12, category: 'variables', text: '¿Cómo le pediste al usuario los datos de entrada (lectura) cuando probaste tu programa?' },
  { id: 13, category: 'variables', text: '¿Cómo muestras por pantalla (escritura) el reporte final con los regalos que recibió cada persona?' },
  { id: 14, category: 'variables', text: 'Si tuvieras que explicar la variable más importante de tu algoritmo, ¿cuál elegirías y qué guarda exactamente?' },

  // 15-24: Arreglos y arreglos paralelos
  { id: 15, category: 'arreglos', text: '¿Qué nombre exacto le pusiste al arreglo donde guardaste los regalos del inventario de Santa Robot?' },
  { id: 16, category: 'arreglos', text: '¿Cómo llamaste al arreglo paralelo donde guardaste el nivel de sospecha de cada regalo?' },
  { id: 17, category: 'arreglos', text: '¿Qué nombres le pusiste a los arreglos donde guardaste las listas de deseos de Juan, Ana y Pedro?' },
  { id: 18, category: 'arreglos', text: '¿Cómo aseguraste en tus arreglos paralelos que el nivel de sospecha en una posición correspondiera siempre al mismo regalo?' },
  { id: 19, category: 'arreglos', text: '¿Usaste algún arreglo adicional para marcar qué regalos del inventario ya habían sido entregados? ¿Cómo funciona?' },
  { id: 20, category: 'arreglos', text: '¿Dónde guardaste los regalos que finalmente recibió cada habitante? ¿Usaste arreglos separados para Juan, Ana y Pedro?' },
  { id: 21, category: 'arreglos', text: 'Si ordenaste el arreglo de regalos, ¿qué hiciste con el arreglo paralelo de sospecha para que no se desordenaran los valores?' },
  { id: 22, category: 'arreglos', text: '¿Qué tamaño máximo le pusiste a los arreglos del inventario de Santa Robot y por qué elegiste ese tamaño?' },
  { id: 23, category: 'arreglos', text: '¿Cómo hiciste en tus arreglos para guardar o mostrar los regalos que estaban repetidos en las tres listas?' },
  { id: 24, category: 'arreglos', text: '¿Tu arreglo de regalos comienza en la posición 0 o en la posición 1? ¿Cómo controlaste no salirte del límite?' },

  // 25-33: Condicionales (Si / Sino / operadores lógicos)
  { id: 25, category: 'condicionales', text: '¿Qué condición (Si / if) usaste para comprobar si un regalo pedido por Juan, Ana o Pedro existe en el inventario de Santa?' },
  { id: 26, category: 'condicionales', text: '¿Qué condición pusiste para evitar que un mismo regalo del inventario se entregue dos veces?' },
  { id: 27, category: 'condicionales', text: '¿Qué hace tu condicional cuando un regalo sí existe en el inventario, pero ya fue entregado a otra persona?' },
  { id: 28, category: 'condicionales', text: '¿Qué ocurre en tu programa cuando alguien pide un regalo que NO existe en el inventario de Santa?' },
  { id: 29, category: 'condicionales', text: '¿Cómo planteaste los condicionales para determinar quién recibió más regalos? ¿Pensaste qué pasa si hay empate?' },
  { id: 30, category: 'condicionales', text: '¿Cómo determinaste con condicionales quién tuvo el listado menos sospechoso sin que un valor inicial en cero dañara la comparación?' },
  { id: 31, category: 'condicionales', text: '¿Usaste operadores lógicos como Y (&&) u O (||) en alguna condición de tu proyecto? Menciona un ejemplo.' },
  { id: 32, category: 'condicionales', text: '¿Cómo distinguiste en tus condiciones entre los regalos que coincidían con Santa y los que realmente logró recibir cada persona?' },
  { id: 33, category: 'condicionales', text: 'En tu programa, ¿el nivel de sospecha se suma siempre que el regalo exista en el inventario o solo cuando se entrega? Explica tu condición.' },

  // 34-40: Ciclos repetitivos (Para / Mientras / Repetir / ciclos anidados)
  { id: 34, category: 'ciclos', text: '¿Qué tipo de ciclo (Para, Mientras o Repetir / for, while, do-while) usaste con más frecuencia en tu proyecto y por qué?' },
  { id: 35, category: 'ciclos', text: '¿En qué parte de tu código tuviste que usar un ciclo dentro de otro ciclo (ciclos anidados) y para qué sirvió?' },
  { id: 36, category: 'ciclos', text: 'Explica cómo recorriste con un ciclo el inventario de Santa para buscar un regalo de la carta de Juan, Ana o Pedro.' },
  { id: 37, category: 'ciclos', text: 'Cuando tu ciclo encuentra el regalo buscado en el inventario, ¿se detiene o sigue recorriendo hasta el final? ¿Cómo lo controlaste?' },
  { id: 38, category: 'ciclos', text: '¿Cómo usaste los ciclos para encontrar cuáles regalos estaban presentes simultáneamente en las listas de Juan, Ana y Pedro?' },
  { id: 39, category: 'ciclos', text: '¿Usaste algún ciclo para ordenar el arreglo de regalos o validar entradas del usuario? Cuéntanos cómo funciona.' },
  { id: 40, category: 'ciclos', text: 'Describe brevemente el recorrido completo que hace tu algoritmo desde la primera lectura hasta la escritura del reporte final.' },

  // 41-46: Reto final (Protocolo de Reparto Justo)
  { id: 41, category: 'reparto', text: 'Con tus propias palabras, ¿en qué consiste la estrategia de reparto justo que inventó tu equipo?' },
  { id: 42, category: 'reparto', text: '¿Qué diferencia notaste en los resultados entre el reparto original (en orden de llegada) y tu reparto justo?' },
  { id: 43, category: 'reparto', text: '¿Cómo aseguraste en tu reparto justo que cada regalo del inventario siguiera entregándose una sola vez?' },
  { id: 44, category: 'reparto', text: 'Si Juan, Ana y Pedro piden exactamente el mismo regalo en tu protocolo justo, ¿quién se lo queda según tu lógica?' },
  { id: 45, category: 'reparto', text: '¿Qué ciclos o condicionales adicionales tuviste que agregar para programar el Protocolo de Reparto Justo?' },
  { id: 46, category: 'reparto', text: '¿Por qué consideran tú y tu equipo que la estrategia que diseñaron es más justa para los tres habitantes?' },

  // 47-50: Proceso real de trabajo y pruebas
  { id: 47, category: 'proceso', text: '¿Cuál fue el error o fallo más molesto que te dio el programa mientras lo hacías y cómo lograron corregirlo?' },
  { id: 48, category: 'proceso', text: '¿Qué parte específica del proyecto (pseudocódigo, código, pruebas o análisis) trabajaste principalmente tú?' },
  { id: 49, category: 'proceso', text: '¿Con cuántos regalos de prueba corrieron el programa para comprobar que los resultados del reporte salieran bien?' },
  { id: 50, category: 'proceso', text: '¿Cuál de las 6 consultas del reporte te pareció más fácil de programar y cuál te costó un poco más?' },
];

/**
 * Selecciona `count` preguntas aleatorias sin repetición del banco de 50 preguntas.
 */
export function pickRandomAuthorshipQuestions(count = 4): AuthorshipQuestion[] {
  const pool = [...AUTHORSHIP_QUESTIONS_V2];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
