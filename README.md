# Montos ICPA · ICPD

Aplicación para registrar montos de **sucursales** y **notas pendientes** de ICPA e ICPD, en **dólares** y **soles**. Los montos se organizan en dos tablas de tres columnas: **Empresa**, **Sucursales** y **Notas pendientes**, con una fila para ICPD y otra para ICPA.

## Funciones

- Dos tablas, primero **Dólares** (`US$`) y luego **Soles** (`S/`), cada una con 4 campos: sucursales y notas pendientes de ICPD e ICPA (en ese orden).
- Ingreso híbrido: solo dígitos se interpretan como céntimos (`2` → `0.02`, `100` → `1.00`, `123456` → `1,234.56`). Si escribes punto o coma, se interpreta decimal y se completan los ceros: `10.` → `10.00`, `5,` → `5.00`, `10000.` → `10,000.00`, `10.5` → `10.50`.
- Suma con `Enter` o con el botón **Agregar**.
- Arrastra los montos entre cualquiera de los 8 campos o usa el botón de mover de cada monto; en móvil el menú permite elegir el campo destino.
- Historial de montos por campo, con opción de quitar cada registro.
- Reinicio por campo o de todos los registros, con confirmación.
- Totales por campo, total por empresa y total por moneda.
- **Monto esperado independiente en cada uno de los 8 campos**, con su diferencia (`Falta`, `Exceso` o `Completo`) y una barra de avance.
- El monto esperado se escribe en decimal normal y también se completa solo: `5000`, `5000.` y `5000.00` equivalen a `5,000.00`; `10.` equivale a `10.00`.
- Los montos y los esperados se guardan automáticamente en `localStorage` y se conservan al recargar.
- Migración automática de los datos de la versión anterior (4 campos en soles).
- Interfaz con shadcn/ui, Tailwind CSS y tipografías Geist, sin degradados.

## Datos guardados

- Montos: `icpa-icpd:montos:v2`
- Montos de la versión anterior: `icpa-icpd:montos:v1` (se migran y se eliminan)
- Montos esperados: `icpa-icpd:esperados:v2` (uno por campo)

## Desarrollo

```bash
pnpm install
pnpm dev
```

## Producción

```bash
pnpm build
pnpm preview
```

La aplicación se genera en `dist/`.
