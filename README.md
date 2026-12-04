# Montos ICPA · ICPD

Aplicación para registrar montos de **sucursales** y **notas pendientes** de ICPA e ICPD. Cada campo mantiene su propio total: escribes un monto, presionas `Enter` y se suma automáticamente.

## Funciones

- 4 campos independientes: ICPA sucursales, ICPA notas pendientes, ICPD sucursales e ICPD notas pendientes.
- Suma con `Enter` o con el botón **Agregar**.
- Historial de montos por campo, con opción de quitar cada registro.
- Reinicio por campo o de todos los registros, con confirmación.
- Totales por campo, por empresa y total general.
- Los datos se guardan automáticamente en `localStorage` del navegador.
- Acepta montos como `1500`, `1,500.50`, `1500,50` o `1.500,50`.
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
