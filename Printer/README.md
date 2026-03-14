# 🖨 Virtual Printer (JavaScript)

Mini aplicación web hecha en JavaScript puro que simula una impresora virtual.

El usuario puede escribir texto y presionar Imprimir para generar un papel que sale gradualmente de la impresora, acompañado por un sonido simulado.

Este proyecto fue creado como práctica de manipulación del DOM, animaciones y manejo de eventos en JavaScript.

---

#  Funcionamiento

1. El usuario escribe texto en el área de entrada.
2. El sistema valida el contenido (líneas y caracteres).
3. Al presionar Imprimir, se genera un nuevo papel.
4. El papel aparece desde la impresora y crece verticalmente simulando una impresión.
5. Se reproducen sonidos usando WebAudio API.
6. La hoja impresa queda almacenada visualmente en la pila de impresiones.

---

# 📂 Estructura del proyecto

```text
virtual-printer-js
│
├── index.html
├── printer.js
└── README.md
```

### index.html

Archivo HTML mínimo que carga el script principal.

```html
<script src="printer.js"></script>
```

Toda la lógica y la interfaz se generan dinámicamente desde JavaScript.

---

#  Componentes principales del script

## 1️⃣ Configuración de la interfaz

El script crea todos los elementos de la página usando JavaScript DOM API.

Ejemplo:

```javascript
const textarea = document.createElement("textarea");
```

Elementos creados dinámicamente:

* Título
* Área de texto
* Botón de impresión
* Ícono de impresora
* Área donde aparece el papel
* Contenedor de impresiones

---

# 🧾 Sistema de impresión

Cuando el usuario presiona el botón Imprimir, ocurre lo siguiente:

1. Se valida el contenido del textarea
2. Se calcula el número de líneas
3. Se crea un elemento HTML que representa el papel
4. Se anima su altura gradualmente

La animación se realiza con:

```javascript
requestAnimationFrame()
```

Esto permite que el papel crezca suavemente desde la impresora.

---

# Sistema de sonido

El sonido de impresión se genera usando WebAudio API.

Esto crea sonidos sintéticos sin usar archivos externos.

Componentes del sonido:

* Oscilador → genera la frecuencia
* Ganancia → controla el volumen

Ejemplo:

```javascript
const oscillator = audioCtx.createOscillator();
```

Se generan dos sonidos:

* motor (sonido continuo)
* tick (sonido de impresión)

---

#  Límites del sistema

Para evitar errores o textos excesivos se establecen límites:

| Parámetro  | Límite |
| ---------- | ------ |
| Líneas     | 25     |
| Caracteres | 500    |

Si el usuario supera estos valores, el sistema muestra un aviso.

---

 Conceptos de JavaScript usados

Este proyecto utiliza varios conceptos fundamentales de JavaScript:

* Manipulación del DOM
* Eventos (`click`, `keydown`)
* Animaciones con `requestAnimationFrame`
* Generación de audio con WebAudio API
* Promesas (`Promise`)
* Control de estado del programa

---

 Posibles mejoras futuras

Algunas mejoras que podrían añadirse al proyecto:

* Historial de impresiones guardado en `localStorage`
* Animación de caída del papel
* Descargar la impresión como PDF
* Estilo visual más realista de impresora
* Sonidos más complejos

---



Proyecto creado como ejercicio práctico de JavaScript para experimentar con:

* DOM dinámico
* Animaciones
* interacción con el usuario

No pretende ser una impresora real, solo una simulación experimental.
