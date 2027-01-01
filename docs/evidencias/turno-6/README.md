# Evidencias del turno 6 (28 dic): CatalogModule

Pruebas en Postman con `docs/postman/catalog.postman_collection.json`, ejecutadas contra la API local. Todos los datos son ficticios (CP-06).

## 0. Preparación: usuarios ficticios y login

| # | Prueba | Resultado |
|---|---|---|
| 01 | Crear usuario admin1 (ya existía) | 409 Conflict |
| 02 | Crear usuario admin2 | 201 Created |
| 03 | Crear usuario recepcion2 | 201 Created |
| 04 | Crear usuario recepcion1 (ya existía) | 409 Conflict |
| 05 | Login admin | 200 OK |
| 06 | Login recepcion | 200 OK |

![01](01-crear-usuario-admin1-409-ya-existe.png)
![02](02-crear-usuario-admin2-201.png)
![03](03-crear-usuario-recepcion2-201.png)
![04](04-crear-usuario-recepcion1-409-ya-existe.png)
![05](05-login-admin-200.png)
![06](06-login-recepcion-200.png)

## 1. Admin crea el catálogo

| # | Prueba | Resultado |
|---|---|---|
| 07 | Crear tipo de muestra `sangre_venosa` | 201 Created |
| 08 | Crear área `hematologia` | 201 Created |
| 09 | Crear examen `BH` (Biometría hemática) | 201 Created |
| 10 | Crear parámetro Hemoglobina (12 a 17.5 g/dL) | 201 Created |

![07](07-admin-crea-tipo-muestra-201.png)
![08](08-admin-crea-area-201.png)
![09](09-admin-crea-examen-201.png)
![10](10-admin-crea-parametro-201.png)

## 2. Recepcion puede leer el catálogo

| # | Prueba | Resultado |
|---|---|---|
| 11 | Listar tipos de muestra | 200 OK |
| 12 | Listar áreas | 200 OK |
| 13 | Listar exámenes por área | 200 OK |
| 14 | Ver examen con sus parámetros | 200 OK |
| 15 | Listar parámetros del examen | 200 OK |

![11](11-recepcion-lista-tipos-200.png)
![12](12-recepcion-lista-areas-200.png)
![13](13-recepcion-lista-examenes-por-area-200.png)
![14](14-recepcion-ve-examen-con-parametros-200.png)
![15](15-recepcion-lista-parametros-200.png)

## 3. Recepcion no puede escribir (CP-01)

| # | Prueba | Resultado |
|---|---|---|
| 16 | Recepcion intenta crear un tipo de muestra | 403 Forbidden |
| 17 | Recepcion intenta editar un examen | 403 Forbidden |
| 18 | Recepcion intenta eliminar un examen | 403 Forbidden |

![16](16-recepcion-crea-tipo-muestra-403.png)
![17](17-recepcion-edita-examen-403.png)
![18](18-recepcion-elimina-examen-403.png)

## 4. Validaciones

| # | Prueba | Resultado |
|---|---|---|
| 19 | Código de tipo de muestra repetido | 409 Conflict |
| 20 | `refMin` mayor que `refMax` | 400 Bad Request |

![19](19-codigo-repetido-409.png)
![20](20-ref-min-mayor-ref-max-400.png)

## 5. Admin edita el catálogo

| # | Prueba | Resultado |
|---|---|---|
| 21 | Editar examen (precio 15, 12 horas) | 200 OK |
| 22 | Editar parámetro (`refMax` 17) | 200 OK |

![21](21-admin-edita-examen-200.png)
![22](22-admin-edita-parametro-200.png)
