const contents = [
  ['inicio', 'Primeros pasos'],
  ['resumen', 'Resumen'],
  ['proyectos', 'Proyectos'],
  ['dimensionamiento', 'Diseño solar'],
  ['cotizaciones', 'Cotizaciones'],
  ['electrico', 'Cálculo eléctrico'],
  ['conversiones', 'Conversiones'],
  ['opiniones', 'Opiniones y mejoras'],
  ['ajustes', 'Ajustes y respaldos'],
  ['alcance', 'Alcance de los cálculos']
];

export default function HelpPage() {
  return (
    <section className="module-page help-page">
      <div className="page-title-row">
        <div><p className="eyebrow">CENTRO DE AYUDA</p><h1>Guía de uso de SolarDesk</h1><p className="lead">Conoce cada apartado, qué datos ingresar y cómo interpretar los resultados, con ejemplos paso a paso.</p></div>
      </div>

      <nav className="panel help-index" aria-label="Contenido de la guía">
        <strong>Ir a un tema</strong>
        <div>{contents.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div>
      </nav>

      <article className="panel help-section" id="inicio">
        <p className="eyebrow">FLUJO RECOMENDADO</p>
        <h2>1. Primeros pasos</h2>
        <p>Empieza por <strong>Ajustes</strong> para registrar tu nombre, empresa y contacto. Luego crea un proyecto para cada cliente; usa <strong>Diseño solar</strong> para una primera estimación, prepara la propuesta en <strong>Cotizaciones</strong> y consulta <strong>Cálculo eléctrico</strong> cuando necesites revisar corriente y caída de tensión.</p>
        <ol>
          <li>Configura tu perfil y define si normalmente cotizas en HNL o USD.</li>
          <li>Registra el cliente, ubicación, etapa y notas del trabajo en Proyectos.</li>
          <li>Reúne el recibo de energía, información solar del sitio y costos reales antes de calcular.</li>
          <li>Exporta copias de seguridad periódicamente. En escritorio se guardan localmente; en la versión web se guardan en tu base protegida.</li>
        </ol>
        <div className="help-callout"><strong>Modo noche:</strong> usa el botón «Modo noche» de la barra superior. La selección se guarda automáticamente y puedes volver al modo claro desde el mismo botón.</div>
      </article>

      <article className="panel help-section" id="resumen">
        <p className="eyebrow">PANEL PRINCIPAL</p>
        <h2>2. Resumen</h2>
        <p>El Resumen muestra cuántos proyectos siguen activos, cuántas cotizaciones guardaste y cuánta capacidad tienen los proyectos completados. «Proyectos recientes» facilita volver al trabajo; «Herramientas rápidas» abre cotizaciones, diseño solar y cálculo eléctrico.</p>
        <p>Las acciones <strong>Respaldar datos</strong> y <strong>Restaurar respaldo</strong> permiten exportar o recuperar un archivo JSON. Restaurar reemplaza los datos actuales; conserva primero una copia si quieres poder volver atrás.</p>
      </article>

      <article className="panel help-section" id="proyectos">
        <p className="eyebrow">SEGUIMIENTO DE CLIENTES</p>
        <h2>3. Proyectos</h2>
        <p>Selecciona <strong>Nuevo proyecto</strong> y registra el nombre del proyecto y el cliente. La ubicación ayuda a identificar el sitio; la capacidad en kWp puede completarse cuando tengas una propuesta de diseño. Registra la fecha de inicio si ya está programada y usa Notas para apuntar consumo, visita pendiente, restricciones de techo, materiales u otros acuerdos.</p>
        <ul>
          <li><strong>Nueva consulta:</strong> contacto recibido y datos por recopilar.</li>
          <li><strong>En diseño:</strong> levantamiento y propuesta técnica en preparación.</li>
          <li><strong>En instalación:</strong> trabajo aprobado o en ejecución.</li>
          <li><strong>Completado:</strong> instalación terminada; su capacidad suma en los indicadores del Resumen.</li>
        </ul>
        <p>Busca por cliente, proyecto o ubicación y filtra por etapa. El lápiz edita un registro; el basurero lo elimina después de pedir confirmación.</p>
        <div className="help-example"><strong>Ejemplo</strong><p>Nombre: «Sistema residencial Casa López» · Cliente: «María López» · Ubicación: «Comayagua» · Etapa: «En diseño» · Notas: «Recibo promedio 450 kWh/mes; revisar sombra de árbol por la tarde».</p></div>
      </article>

      <article className="panel help-section" id="dimensionamiento">
        <p className="eyebrow">PREDIMENSIONAMIENTO FOTOVOLTAICO</p>
        <h2>4. Diseño solar</h2>
        <p>Ingresa el consumo mensual del recibo, las horas solares pico (HSP) del sitio, la potencia de cada módulo y un rendimiento global entre 0.10 y 1.00. HSP representa horas equivalentes a irradiancia solar de referencia; no son todas las horas de luz del día. El rendimiento aproxima pérdidas de temperatura, inversor, cableado y suciedad.</p>
        <div className="help-formula"><strong>Potencia requerida (kW)</strong><code>Consumo mensual (kWh) ÷ (HSP × 30 días × rendimiento)</code></div>
        <div className="help-formula"><strong>Paneles y potencia instalada</strong><code>Paneles = redondear hacia arriba [kW requeridos × 1,000 ÷ W por panel]</code><code>kWp instalados = paneles × W por panel ÷ 1,000</code></div>
        <div className="help-formula"><strong>Producción estimada</strong><code>Mensual = kWp instalados × HSP × 30 × rendimiento</code><code>Anual = kWp instalados × HSP × 365 × rendimiento</code></div>
        <div className="help-example">
          <strong>Ejemplo completo</strong>
          <p>Con 450 kWh/mes, 5.5 HSP, rendimiento 0.80 y módulos de 550 W:</p>
          <ul>
            <li>Potencia requerida: 450 ÷ (5.5 × 30 × 0.80) = <strong>3.41 kW</strong>.</li>
            <li>Módulos: redondear hacia arriba (3.41 × 1,000 ÷ 550) = <strong>7 paneles</strong>.</li>
            <li>Potencia instalada: 7 × 550 ÷ 1,000 = <strong>3.85 kWp</strong>.</li>
            <li>Producción estimada: 3.85 × 5.5 × 30 × 0.80 = <strong>508.2 kWh/mes</strong>.</li>
          </ul>
        </div>
        <p>Usa datos de irradiación representativos de la ubicación y valida orientación, inclinación, sombras, estructura, inversor y límites de interconexión antes de definir el sistema.</p>
      </article>

      <article className="panel help-section" id="cotizaciones">
        <p className="eyebrow">PROPUESTA Y COSTOS</p>
        <h2>5. Cotizaciones</h2>
        <p>Escribe el cliente, elige primero la moneda y después ingresa los datos de energía y costos en esa misma moneda. Cambiar HNL/USD <strong>no convierte</strong> los números ya ingresados. La tarifa por kWh debe estar en la moneda elegida; si dejas la tarifa vacía, no se calcula el ahorro ni el retorno.</p>
        <div className="help-formula"><strong>Tamaño y costos</strong><code>kW requeridos = kWh/mes ÷ (HSP × 30 × rendimiento)</code><code>Paneles = techo [kW requeridos × 1,000 ÷ W del panel]</code><code>Inversión = paneles × precio/panel + kWp × 1,000 × costo de instalación/W + otros costos</code></div>
        <div className="help-formula"><strong>Ahorro y retorno simple</strong><code>Fracción cubierta = mínimo (producción mensual ÷ consumo, 1)</code><code>Ahorro mensual = consumo × tarifa × fracción cubierta</code><code>Retorno (años) = inversión ÷ (ahorro mensual × 12)</code></div>
        <div className="help-example">
          <strong>Ejemplo en lempiras</strong>
          <p>Con los 7 módulos de 550 W del ejemplo anterior, precio de L 40,000 por panel, instalación de L 25/W, otros costos L 0, consumo 450 kWh/mes y tarifa L 6/kWh:</p>
          <ul>
            <li>Paneles: 7 × L 40,000 = <strong>L 280,000</strong>.</li>
            <li>Instalación: 3.85 × 1,000 × L 25 = <strong>L 96,250</strong>.</li>
            <li>Inversión estimada: L 280,000 + L 96,250 + L 0 = <strong>L 376,250</strong>.</li>
            <li>La producción supera el consumo del ejemplo; el cálculo limita la cobertura a 100%. Ahorro: 450 × L 6 = <strong>L 2,700/mes</strong>.</li>
            <li>Retorno simple: L 376,250 ÷ (L 2,700 × 12) = <strong>aprox. 11.6 años</strong>.</li>
          </ul>
        </div>
        <p>Para guardar o imprimir la estimación actual debes completar el precio por panel y el costo de instalación por watt. Los «otros costos» pueden ser cero; agrega transporte, estructura, protecciones, ingeniería o impuestos según el alcance real. «Imprimir / PDF» abre el diálogo de impresión del sistema.</p>
        <div className="help-callout"><strong>Conversión USD/HNL:</strong> es solo una equivalencia de referencia y aparece únicamente si configuras una tasa. No modifica el precio de la propuesta; verifica la tasa aplicable con tu empresa o el BCH.</div>
      </article>

      <article className="panel help-section" id="electrico">
        <p className="eyebrow">REVISIÓN PRELIMINAR</p>
        <h2>6. Cálculo eléctrico</h2>
        <p>Selecciona sistema monofásico o trifásico; indica potencia en watts, tensión, factor de potencia, material, longitud de ida y sección del conductor. El área debe expresarse en mm² y la longitud solo en metros.</p>
        <div className="help-formula"><strong>Corriente</strong><code>Monofásico: I = P ÷ (V × FP)</code><code>Trifásico: I = P ÷ (√3 × V × FP)</code></div>
        <div className="help-formula"><strong>Caída de tensión resistiva</strong><code>Monofásico: ΔV = 2 × L × I × ρ ÷ S</code><code>Trifásico: ΔV = √3 × L × I × ρ ÷ S</code><code>Porcentaje = ΔV ÷ V × 100 · Tensión final = máximo (0, V − ΔV)</code></div>
        <p><strong>Símbolos:</strong> P es potencia (W), V tensión (V), FP factor de potencia, L longitud de ida (m), S sección (mm²) y ρ resistividad. El cálculo usa ρ = 0.01724 para cobre y 0.0282 para aluminio, a 20 °C.</p>
        <div className="help-example">
          <strong>Ejemplo monofásico</strong>
          <p>Para 5,000 W, 240 V, FP 0.95, conductor de cobre de 10 mm² y 25 m de longitud de ida:</p>
          <ul>
            <li>Corriente: 5,000 ÷ (240 × 0.95) = <strong>21.93 A</strong>.</li>
            <li>Caída: 2 × 25 × 21.93 × 0.01724 ÷ 10 = <strong>1.89 V</strong>.</li>
            <li>Porcentaje: 1.89 ÷ 240 × 100 = <strong>0.79%</strong>; tensión final aproximada: <strong>238.11 V</strong>.</li>
          </ul>
        </div>
        <p>El indicador «Revisar» aparece cuando el porcentaje supera 3% en esta herramienta; es una alerta orientativa, no una regla universal ni una aprobación normativa.</p>
      </article>

      <article className="panel help-section" id="conversiones">
        <p className="eyebrow">UNIDADES TÉCNICAS Y MONEDA</p>
        <h2>7. Conversiones</h2>
        <p>Entra desde el menú lateral. Cada tarjeta permite escribir un valor, elegir sus unidades de origen y destino e intercambiarlas con el botón de flechas. El resultado se actualiza al cambiar el valor o las unidades; se muestra con hasta seis decimales.</p>
        <ul>
          <li><strong>Potencia:</strong> W, kW y kWp.</li>
          <li><strong>Energía:</strong> Wh, kWh y MWh.</li>
          <li><strong>Eléctrica:</strong> mV/V/kV y mA/A/kA.</li>
          <li><strong>Medidas:</strong> mm, cm, m, pulgadas, pies, mm², cm², m² y ft².</li>
          <li><strong>Temperatura:</strong> grados Celsius y Fahrenheit.</li>
          <li><strong>Solar:</strong> irradiancia en W/m² y kW/m².</li>
          <li><strong>Moneda:</strong> HNL y USD con tasa de referencia configurable.</li>
        </ul>
        <div className="help-example">
          <strong>Ejemplos de comprobación</strong>
          <ul>
            <li>2.4 kW × 1,000 = <strong>2,400 W</strong>; 1.25 kWh × 1,000 = <strong>1,250 Wh</strong>.</li>
            <li>240 V ÷ 1,000 = <strong>0.24 kV</strong>; 8 A × 1,000 = <strong>8,000 mA</strong>.</li>
            <li>6 m × 100 = <strong>600 cm</strong>; 10 mm² ÷ 1,000,000 = <strong>0.00001 m²</strong>.</li>
            <li>25 °C × 9 ÷ 5 + 32 = <strong>77 °F</strong>; 1 kW/m² × 1,000 = <strong>1,000 W/m²</strong>.</li>
          </ul>
        </div>
        <p>La tasa HNL por USD es manual y se guarda para usarla también como equivalencia referencial en Cotizaciones. Por ejemplo, una tasa de prueba de 25 daría US$ 100 = L 2,500; ese número es solo un ejemplo, no una tasa actual. Confirma siempre la tasa de tu empresa o del BCH. kWp es potencia pico nominal: la conversión de escala no significa que un sistema entregue esa potencia real en todo momento.</p>
      </article>

      <article className="panel help-section" id="opiniones">
        <p className="eyebrow">COMENTARIOS Y SEGUIMIENTO</p>
        <h2>8. Opiniones y mejoras</h2>
        <p>Usa este apartado para registrar opiniones, quejas, ideas de mejora y fallas. Elige el tipo, escribe un asunto claro y describe el caso. Para reportar una falla, indica los pasos para reproducirla y qué esperabas que ocurriera; evita incluir contraseñas o información confidencial de clientes.</p>
        <ul>
          <li><strong>Historial:</strong> muestra los registros guardados para esta cuenta (web) o en este dispositivo (escritorio), ordenados del más reciente al más antiguo.</li>
          <li><strong>Filtros:</strong> ayudan a encontrar comentarios por tipo y estado.</li>
          <li><strong>Estados:</strong> puedes marcar cada registro como Pendiente, En revisión, En desarrollo, Implementado o No se implementará.</li>
          <li><strong>Exportar registro:</strong> crea un JSON separado que puedes compartir con Enrique; no incluye proyectos, cotizaciones ni ajustes.</li>
          <li><strong>Eliminar:</strong> borra un registro de la cuenta o dispositivo después de pedir confirmación.</li>
        </ul>
        <div className="help-example"><strong>Ejemplo de mejora</strong><p>Tipo: «Mejora» · Asunto: «Agregar número de factura» · Detalle: «En Cotizaciones, sería útil poder guardar el número de factura relacionado con cada propuesta».</p></div>
        <p>En escritorio, los comentarios no se envían por internet. En web, se guardan en la base de datos de tu cuenta. Las versiones no se sincronizan entre sí; para trasladar los comentarios, exporta el registro y usa el respaldo completo en la otra versión.</p>
      </article>

      <article className="panel help-section" id="ajustes">
        <p className="eyebrow">PREFERENCIAS Y DATOS</p>
        <h2>9. Ajustes y respaldos</h2>
        <ul>
          <li><strong>Perfil:</strong> nombre, empresa, teléfono y correo aparecen en las propuestas impresas.</li>
          <li><strong>Moneda predeterminada:</strong> se aplica a nuevas cotizaciones; las existentes mantienen su moneda.</li>
          <li><strong>Tasa HNL por USD:</strong> campo opcional, manual; sirve para mostrar una equivalencia, no para actualizar precios.</li>
          <li><strong>Modo noche:</strong> alterna el botón de la barra superior. El tema elegido se guarda con tus preferencias.</li>
          <li><strong>Respaldos:</strong> exporta regularmente el JSON y guárdalo en un lugar seguro. Restaurarlo sustituye los proyectos, cotizaciones y ajustes actuales.</li>
        </ul>
        <p>La versión de escritorio guarda la información en este equipo; la versión web la guarda en Supabase vinculada a tu cuenta. No se sincronizan entre sí automáticamente. Para trasladar información entre versiones, exporta un respaldo e impórtalo en la otra.</p>
      </article>

      <article className="panel help-section help-safety" id="alcance">
        <p className="eyebrow">IMPORTANTE PARA EL TRABAJO PROFESIONAL</p>
        <h2>10. Alcance y verificación</h2>
        <p>Los resultados son aproximaciones para organizar el trabajo y preparar una conversación inicial con el cliente; no son diseño constructivo ni oferta definitiva. Las estimaciones solares usan un mes de 30 días, rendimiento global y datos ingresados; no modelan por sí solas sombras, clima por hora, degradación, almacenamiento, perfiles de consumo o reglas de compensación de energía.</p>
        <p>La revisión de tensión usa resistividad a 20 °C y no considera reactancia ni temperatura de operación. No dimensiona el calibre final, ampacidad, protecciones, puesta a tierra, canalizaciones ni coordinación. Valida el sitio, equipos, estructura, normas hondureñas vigentes, requisitos de interconexión e impuestos con el profesional responsable antes de instalar o emitir una oferta contractual.</p>
      </article>
    </section>
  );
}
