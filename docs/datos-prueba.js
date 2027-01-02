// Crea datos FICTICIOS para probar los informes. Ejecutar con el servidor encendido:
//   node datos-prueba.js
const API = 'http://localhost:3000/api';
const PASS = 'Prueba1234';

async function call(method, path, body, token, allow = []) {
  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok && !allow.includes(res.status)) {
    throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(data)}`);
  }
  return data;
}

async function login(username, role) {
  const email = `${username}@example.com`;
  await call('POST', '/users', {
    username, email, password: PASS, fullName: `${role} Ficticio`, role,
  }, undefined, [409]);
  return (await call('POST', '/auth/login', { email, password: PASS })).accessToken;
}

async function main() {
  const admin = await login('admin1', 'admin');
  const recepcion = await login('recepcion1', 'recepcion');
  const lab = await login('lab1', 'laboratorio');
  const revision = await login('revision1', 'revision');
  const n = String(Date.now()).slice(-5);

  const type = await call('POST', '/catalog/sample-types', { code: `SANGRE-${n}`, name: 'Sangre venosa' }, admin);
  const category = await call('POST', '/catalog/exam-categories', { code: `HEMA-${n}`, name: 'Hematologia' }, admin);
  const exam = await call('POST', '/catalog/exams', {
    code: `HB-${n}`, name: 'Hemoglobina', categoryId: category.id,
    sampleTypeId: type.id, price: 5, turnaroundHours: 24,
  }, admin);
  const parameter = await call('POST', '/catalog/exam-parameters', {
    examId: exam.id, name: 'Hemoglobina', unit: 'g/dL', refMin: 12, refMax: 16,
  }, admin);
  const patient = await call('POST', '/patients', {
    cedula: `99999${n}`, firstName: 'Paciente', lastName: 'Ficticio', birthDate: '1990-01-01', sex: 'F',
  }, recepcion);

  // Orden A: muestra validada. Orden B: sin validar (para probar el bloqueo)
  const newOrder = () => call('POST', '/orders', { patientId: patient.id, examIds: [exam.id] }, recepcion);
  const newSample = (order) => call('POST', '/samples', { orderId: order.id, sampleTypeId: type.id }, lab);
  const orderA = await newOrder();
  const sample = await newSample(orderA);
  for (const toStatus of ['recibida', 'en_analisis']) {
    await call('PATCH', `/samples/${sample.id}/status`, { toStatus }, lab);
  }
  const result = await call('POST', '/results', {
    sampleId: sample.id, orderItemId: orderA.items[0].id, parameterId: parameter.id, value: '14',
  }, lab);
  await call('PATCH', `/results/${result.id}/review`, { decision: 'aprobado' }, revision);

  const orderB = await newOrder();
  await newSample(orderB);

  console.log('\nLISTO');
  console.log('Orden validada   (debe dar 201):', orderA.id);
  console.log('Orden sin validar (debe dar 409):', orderB.id);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
