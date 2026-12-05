# Montos ICPA · ICPD

Aplicación para registrar montos de **sucursales** y **notas pendientes** de ICPA e ICPD, en **soles** y **dólares**. Cada campo mantiene su propio total: escribes un monto, presionas `Enter` y se suma automáticamente.

## Funciones

- 8 campos independientes: ICPA e ICPD, cada uno con sucursales y notas pendientes, en soles (`S/`) y dólares (`US$`).
- Ingreso tipo caja registradora: los dígitos se interpretan como céntimos (`2` → `0.02`, `100` → `1.00`, `123456` → `1,234.56`).
- Suma con `Enter` o con el botón **Agregar**.
- Arrastra los montos entre campos o usa el botón de mover de cada monto; funciona también en móvil mediante el menú.
- Historial de montos por campo, con opción de quitar cada registro.
- Reinicio por campo o de todos los registros, con confirmación.
- Totales por campo, subtotales por empresa y moneda, y resumen general en soles y dólares.
- Los datos se guardan automáticamente en `localStorage`.
- Migración automática de los datos de la versión anterior (4 campos en soles).
- Interfaz con shadcn/ui, Tailwind CSS y tipografías Geist, sin degradados.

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
