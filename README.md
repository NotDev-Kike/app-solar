# SolarDesk

Aplicación de escritorio personal para organizar proyectos solares, preparar cotizaciones y consultar cálculos preliminares. La interfaz está en español y los datos se guardan como archivo local en el perfil de usuario del sistema operativo; no requiere cuenta ni conexión para su uso diario.

## Requisitos

- Node.js 20 o superior y npm.
- Visual Studio Code (recomendado).

## Ejecutar en modo desarrollo

1. Abre esta carpeta en Visual Studio Code.
2. Abre una terminal en la carpeta del proyecto.
3. Instala las dependencias: `npm install`
4. Inicia la aplicación: `npm run dev`

Si npm indica que bloqueó el script de instalación de Electron, autorízalo con `npm install-scripts approve electron` y vuelve a ejecutar `npm install`.

## Crear instaladores

- Windows (instalador y versión portable): `npm run dist:win`
- macOS (DMG): `npm run dist:mac`
- Linux (AppImage y DEB): `npm run dist:linux`

Los paquetes se crean dentro de `release/`. Para obtener paquetes confiables para cada sistema, ejecuta el comando correspondiente en un equipo con ese sistema operativo. En Windows, NSIS permite elegir la carpeta de instalación; también se genera una versión portable.

## Funciones incluidas

- Resumen de proyectos, cotizaciones e instalaciones.
- Alta, edición, búsqueda, filtrado y eliminación de proyectos.
- Estimación de cotización a partir de consumo y costos editables.
- Predimensionamiento fotovoltaico por consumo, horas solares pico y rendimiento.
- Cálculo preliminar de corriente y caída de tensión mono/trifásica.
- Conversión rápida de potencia, energía, variables eléctricas, dimensiones, temperatura, irradiancia solar y HNL/USD.
- Registro local de opiniones, quejas, mejoras y fallas, con seguimiento y exportación JSON independiente.
- Ajustes de perfil para Honduras, cotizaciones en HNL/USD y conversión referencial editable.
- Modo noche predeterminado y alternable, más guía de ayuda integrada con instrucciones y ejemplos de las fórmulas.
- Guardado local automático y exportación/restauración de respaldos JSON.

Los cálculos son herramientas de estimación y apoyo; no reemplazan visita, diseño firmado, validación estructural, coordinación de protecciones, interconexión ni cumplimiento de la normativa vigente de Honduras. Las cotizaciones parten en lempiras hondureños (HNL); puedes elegir dólares estadounidenses (USD) por propuesta. La tasa HNL/USD es manual y debe confirmarse con la referencia que use tu empresa o con el BCH.

## Datos y privacidad

Los proyectos, cotizaciones, ajustes y opiniones se guardan en `solardesk-data.json` dentro de la carpeta de datos de usuario que Electron asigna a SolarDesk; no se sincronizan por internet. Usa **Respaldar datos** en la pantalla Resumen para exportar una copia completa. En **Opiniones** puedes exportar por separado solo esos comentarios para compartirlos sin divulgar proyectos ni cotizaciones. Guarda los archivos exportados en un lugar seguro.
