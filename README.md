# SolarDesk

Aplicación de escritorio y web personal para organizar proyectos solares, preparar cotizaciones y consultar cálculos preliminares. La interfaz está en español. La aplicación de escritorio conserva los datos en el equipo; la web usa Supabase PostgreSQL con acceso autenticado y reglas de seguridad por cuenta.

## Requisitos

- Node.js 20 o superior y npm.
- Visual Studio Code (recomendado).

## Ejecutar en modo desarrollo

1. Abre esta carpeta en Visual Studio Code.
2. Abre una terminal en la carpeta del proyecto.
3. Instala las dependencias: `npm install`
4. Inicia la aplicación: `npm run dev`

Si npm indica que bloqueó el script de instalación de Electron, autorízalo con `npm install-scripts approve electron` y vuelve a ejecutar `npm install`.

## Publicar la versión web en Vercel

La versión web conserva proyectos, cotizaciones, ajustes y opiniones en tablas independientes de Supabase PostgreSQL. Vercel aloja la aplicación; no se usa su sistema de archivos temporal para guardar información.

1. Crea un proyecto en Supabase.
2. En **SQL Editor**, ejecuta el contenido de `supabase/schema.sql`. Crea `solardesk_projects`, `solardesk_quotes`, `solardesk_feedback` y `solardesk_settings`, activa Row Level Security (RLS) y limita cada tabla a la cuenta autenticada.
3. En Supabase, desactiva el registro público de usuarios y crea tu cuenta desde **Authentication → Users**; confirma el correo o acepta la invitación. Al abrir el enlace puedes definir la contraseña; desde el login también puedes solicitar un enlace para restablecerla. SolarDesk solo ofrece inicio de sesión, no registro.
4. Importa la información existente si lo deseas: en la aplicación de escritorio exporta un respaldo; inicia sesión en la página y usa **Restaurar respaldo**. La importación reemplaza los datos de esa cuenta.
5. Sube el repositorio a GitHub y crea un proyecto en Vercel conectado a ese repositorio. Vercel detecta Vite; la configuración de compilación también está en `vercel.json`.
6. En **Settings → Environment Variables**, agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los valores de **Supabase → Project Settings → API**. Usa solo la clave publicable/anon, nunca la `service_role`. Configúralas para Production (y para Preview/Development solo si quieres que esos entornos usen la misma base).
7. Despliega o vuelve a desplegar el proyecto. Para trabajar localmente en el navegador, copia `.env.example` a `.env.local`, agrega esos valores y ejecuta `npm run dev`.

No compartas `.env.local` ni subas claves privadas al repositorio. La clave publicable/anon está diseñada para estar en el navegador: RLS es lo que protege la base. Mantén RLS y las políticas del esquema activas, desactiva el registro público y no agregues una clave `service_role` a variables `VITE_`.

La página web requiere conexión a internet para iniciar sesión y guardar cambios. La aplicación de escritorio continúa usando su almacenamiento local, incluso si existen variables de Supabase; ambas versiones **no sincronizan** sus datos automáticamente. Usa exportar/restaurar respaldos para transferir información entre ellas.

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
- Registro de opiniones, quejas, mejoras y fallas, con seguimiento y exportación JSON independiente (local en escritorio y en Supabase en la web).
- Ajustes de perfil para Honduras, cotizaciones en HNL/USD y conversión referencial editable.
- Modo noche predeterminado y alternable, más guía de ayuda integrada con instrucciones y ejemplos de las fórmulas.
- Guardado automático local o en Supabase según la versión, con exportación/restauración de respaldos JSON.

Los cálculos son herramientas de estimación y apoyo; no reemplazan visita, diseño firmado, validación estructural, coordinación de protecciones, interconexión ni cumplimiento de la normativa vigente de Honduras. Las cotizaciones parten en lempiras hondureños (HNL); puedes elegir dólares estadounidenses (USD) por propuesta. La tasa HNL/USD es manual y debe confirmarse con la referencia que use tu empresa o con el BCH.

## Datos y privacidad

En escritorio, los proyectos, cotizaciones, ajustes y opiniones se guardan en `solardesk-data.json` dentro de la carpeta de datos de usuario que Electron asigna a SolarDesk. En la web, se guardan en tablas separadas de Supabase PostgreSQL, protegidas por usuario mediante RLS. En una instalación existente que usaba `solardesk_user_data`, ejecuta también `supabase/migrations/20261223_section_user_data.sql` después del esquema para copiar el contenido a las nuevas tablas; la tabla antigua se conserva como respaldo. Usa **Respaldar datos** en la pantalla Resumen para exportar una copia completa. En **Opiniones** puedes exportar por separado solo esos comentarios sin divulgar proyectos ni cotizaciones. Guarda los archivos exportados en un lugar seguro.
