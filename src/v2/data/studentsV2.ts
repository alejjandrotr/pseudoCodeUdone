export interface StudentV2 {
  no: number;
  cedula: string;
  apellidos: string;
  nombres: string;
  seccion: string;
}

export const STUDENTS_V2: StudentV2[] = [
  { no: 1, cedula: '33492803', apellidos: 'HERNÁNDEZ OROPEZA', nombres: 'AARON SEBASTIÁN', seccion: '501' },
  { no: 2, cedula: '32968817', apellidos: 'HERNÁNDEZ SALAZAR', nombres: 'RAILID EVERLID', seccion: '501' },
  { no: 3, cedula: '33097648', apellidos: 'HERNÁNDEZ VÁSQUEZ', nombres: 'DIANA VALENTINA', seccion: '501' },
  { no: 4, cedula: '32968683', apellidos: 'JIMENEZ GOMEZ', nombres: 'GERALDO JOSE', seccion: '501' },
  { no: 5, cedula: '33052236', apellidos: 'JIMENEZ SALAZAR', nombres: 'AARON SEKHEL', seccion: '501' },
  { no: 6, cedula: '32768959', apellidos: 'LAGUADO ROMERO', nombres: 'CAMILA ISABEL', seccion: '501' },
  { no: 7, cedula: '33070228', apellidos: 'LÓPEZ MARCANO', nombres: 'IVAN ALEJANDRO', seccion: '501' },
  { no: 8, cedula: '31668104', apellidos: 'LUNAR REYES', nombres: 'JUAN JOSÉ', seccion: '501' },
  { no: 9, cedula: '34313852', apellidos: 'MADURO VIVAS', nombres: 'SEBASTIAN ANDRES', seccion: '501' },
  { no: 10, cedula: '33111215', apellidos: 'MAGO HERNÁNDEZ', nombres: 'DOUGLAS ALONSO', seccion: '501' },
  { no: 11, cedula: '32475220', apellidos: 'MARCHAN VARGAS', nombres: 'FREDDY JUNIOR', seccion: '501' },
  { no: 12, cedula: '32496117', apellidos: 'MARIN FIGUEROA', nombres: 'DILIANNYS SINAILETH', seccion: '501' },
  { no: 13, cedula: '32893336', apellidos: 'MARTIARENA ORTIZ', nombres: 'MIGUEL ANDRES', seccion: '501' },
  { no: 14, cedula: '32051715', apellidos: 'GONZALEZ RIOS', nombres: 'DANIEL ENRIQUE', seccion: '501' },
  { no: 15, cedula: '33649753', apellidos: 'MARVAL RODRIGUEZ', nombres: 'JOSMARYS ALEJANDRA', seccion: '501' },
  { no: 16, cedula: '33057636', apellidos: 'MATA ZACARÍAS', nombres: 'ANDREINA DEL VALLE', seccion: '501' },
  { no: 17, cedula: '32769091', apellidos: 'MILLÁN BELLORÍN', nombres: 'ALEJANDRO GABRIEL', seccion: '501' },
  { no: 18, cedula: '32968605', apellidos: 'MILLÁN CEDEÑO', nombres: 'DANIEL EDUARDO', seccion: '501' },
  { no: 19, cedula: '32790824', apellidos: 'MILLAN MOCCO', nombres: 'DYLAN ALESSANDRO', seccion: '501' },
  { no: 20, cedula: '33412276', apellidos: 'CAÑAS PRIETO', nombres: 'MOISES GABRIEL', seccion: '501' },
  { no: 21, cedula: '33324534', apellidos: 'MOYA MARQUEZ', nombres: 'DUBLIN DAVID', seccion: '501' },
  { no: 22, cedula: '33006510', apellidos: 'NARVAEZ MARVAL', nombres: 'JUAN ELIAS', seccion: '501' },
  { no: 23, cedula: '33070251', apellidos: 'NUÑEZ', nombres: 'DANIEL', seccion: '501' },
  { no: 24, cedula: '32475294', apellidos: 'NUÑEZ GARCIA', nombres: 'JORSBER JOSE', seccion: '501' },
  { no: 25, cedula: '34318966', apellidos: 'OLAYA HERNANDEZ', nombres: 'SOPHIA ALEJANDRA', seccion: '501' },
  { no: 26, cedula: '33062956', apellidos: 'ORTEGA QUEVEDO', nombres: 'MARIA PAULA', seccion: '501' },
  { no: 27, cedula: '33080519', apellidos: 'PALACIOS RAMIREZ', nombres: 'ANDY GUILLERMO AARON', seccion: '501' },
  { no: 28, cedula: '32448889', apellidos: 'PATIÑO MARCANO', nombres: 'HUMBERTO RAMON', seccion: '501' },
  { no: 29, cedula: '33292791', apellidos: 'PEDRIQUEZ BELLO', nombres: 'ADRIAN ALEJANDRO', seccion: '501' },
  { no: 30, cedula: '36135454', apellidos: 'PERDOMO ROSALES', nombres: 'GABRIEL ENRIQUE', seccion: '501' },
  { no: 31, cedula: '33062369', apellidos: 'PINO LUNA', nombres: 'ALEJANDRO ALEXANDER', seccion: '501' },
  { no: 32, cedula: '33293399', apellidos: 'REYES RODRIGUEZ', nombres: 'JENDER ORLAND', seccion: '501' },
  { no: 33, cedula: '32963342', apellidos: 'REYES SENA', nombres: 'ELIAN DANIEL', seccion: '501' },
  { no: 34, cedula: '33067215', apellidos: 'RIVAS ROMERO', nombres: 'JOSÉ FÉLIX', seccion: '501' },
  { no: 35, cedula: '33006589', apellidos: 'RODRIGUEZ GIL', nombres: 'KIMBERLY DEL VALLE', seccion: '501' },
  { no: 36, cedula: '32790988', apellidos: 'RODRÍGUEZ LEÓN', nombres: 'ABRAHAM EMMANUEL', seccion: '501' },
  { no: 37, cedula: '33062934', apellidos: 'RODRÍGUEZ MARÍN', nombres: 'JESÚS DAVID', seccion: '501' },
  { no: 38, cedula: '33062900', apellidos: 'RODRIGUEZ RIOS', nombres: 'ANARELLA DEL VALLE', seccion: '501' },
  { no: 39, cedula: '33379919', apellidos: 'RODRÍGUEZ RODRÍGUEZ', nombres: 'ALFREDLUIS JOSÉ', seccion: '501' },
  { no: 40, cedula: '33646335', apellidos: 'RODRIGUEZ RODRÍGUEZ', nombres: 'ROGER EDUARDO', seccion: '501' },
  { no: 41, cedula: '33548253', apellidos: 'ROJAS', nombres: 'CESAR', seccion: '501' },
  { no: 42, cedula: '33379762', apellidos: 'MATA', nombres: 'CHRISTIAN', seccion: '501' },
  { no: 43, cedula: '32729089', apellidos: 'MATA VAZQUES', nombres: 'RICHARD', seccion: '90' },
  // Cuentas de profesor / pruebas
  { no: 99, cedula: '22650420', apellidos: 'MARCANO SILVA', nombres: 'ALEJANDRO LUIS', seccion: '501' },
  { no: 100, cedula: '2650420', apellidos: 'MARCANO SILVA (PRUEBA)', nombres: 'ALEJANDRO LUIS', seccion: '501' },
];

export function findStudentV2ByCedula(rawCedula: string): StudentV2 | undefined {
  const clean = rawCedula.replace(/\D/g, '');
  if (!clean) return undefined;
  return STUDENTS_V2.find((s) => s.cedula === clean);
}

export function getV2AuthEmail(cleanCedula: string): string {
  return `${cleanCedula}@v2.estudiantes.app`;
}
