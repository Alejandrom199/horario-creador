let rows = 1;
let cols = 1;
let limits = 8;
let data = {}; // Guardará el contenido de los bloques
let selectedKey = null; // Guarda la celda seleccionada

const container = document.getElementById("container");
const textInput = document.getElementById("text-input");
const inputContainer = document.querySelector(".input-container");
const textSizeInput = document.getElementById("text-size-input")

// Función para crear la cuadrícula
function createGrid() {
    container.innerHTML = "";
    container.style.gridTemplateColumns = `repeat(${cols}, 180px)`; // Cambiar según las columnas

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const key = `${row}-${col}`;
            const bloque = document.createElement("div");
            bloque.className = "bloque";

            // Verificar si el bloque tiene datos, incluyendo el tamaño de la fuente
            if (data[key]) {
                bloque.innerHTML = data[key].bold ? `<b>${data[key].text}</b>` : data[key].text;
                bloque.style.fontSize = `${data[key].fontSize || 14}px`; // Aplicar tamaño individual
                bloque.style.color = data[key].color || "#000000"; // Aplicar color individual
            } else {
                bloque.style.fontSize = `14px`; // Valor por defecto si no hay datos
            }
            
            bloque.addEventListener("click", () => editBlock(bloque, key));
            container.appendChild(bloque);
        }
    }
}

// Función para editar un bloque
function editBlock(bloque, key) {
    selectedKey = key;
    textInput.value = data[key] ? data[key].text : "";
    textInput.style.fontWeight = data[key] && data[key].bold ? "bold" : "normal";
    textSizeInput.value = `${data[key] ? data[key].fontSize : 14} px`;

    // Obtener posición del bloque
    const rect = bloque.getBoundingClientRect();

    // Mostrar input-container cerca del bloque seleccionado
    inputContainer.style.left = `${rect.left + window.scrollX}px`;
    inputContainer.style.top = `${rect.bottom + window.scrollY + 5}px`; // +5 para dejar un margen

    inputContainer.style.display = "flex";
    inputContainer.style.zIndex = "800";
    textInput.focus();
}


// Función para guardar el texto editado
function saveText() {
    if (selectedKey !== null) {
        const color = document.getElementById("text-color-picker").value;
        data[selectedKey] = {
            text: textInput.value.trim() || "",
            bold: textInput.style.fontWeight === "bold",
            fontSize: parseInt(textSizeInput.value),
            color: color || "#000000"
        };
        inputContainer.style.display = "none";
        createGrid();
    }
}


// Función para alternar el texto en negrita
function toggleBold() {
    textInput.style.fontWeight = textInput.style.fontWeight === "bold" ? "normal" : "bold";
}

// Aumentar el tamaño del texto
function toggleMas(){
    if (data[selectedKey] && data[selectedKey].fontSize < 30) {
        data[selectedKey].fontSize += 2;
        textSizeInput.value = `${data[selectedKey].fontSize} px`;
    }
}

// Reducir el tamaño del texto
function toggleMenos(){
    if (data[selectedKey] && data[selectedKey].fontSize > 10) {
        data[selectedKey].fontSize -= 2;
        textSizeInput.value = `${data[selectedKey].fontSize} px`;
    }
}

// Funciones para agregar y eliminar filas y columnas
function addRow() {
    if (rows < limits) {
        for (let col = 0; col < cols; col++) {
            data[`${rows}-${col}`] = { text: "", bold: false, fontSize: 14 }; // Iniciar con texto vacío y tamaño 14
        }
        rows++;
        createGrid();
    } else {
        alert(`¡No puedes agregar más de ${limits} filas!`);
    }
}

function addColumn() {
    if (cols < limits) {
        for (let row = 0; row < rows; row++) {
            data[`${row}-${cols}`] = { text: "", bold: false, fontSize: 14 }; // Iniciar con texto vacío y tamaño 14
        }
        cols++;
        createGrid();
    } else {
        alert(`¡No puedes agregar más de ${limits} columnas!`);
    }
}

function removeRow() {
    if (rows > 1) {
        for (let col = 0; col < cols; col++) {
            delete data[`${rows - 1}-${col}`]; // Eliminar última fila
        }
        rows--;
        createGrid();
    } else {
        alert("¡Debe haber al menos 1 fila!");
    }
}

function removeColumn() {
    if (cols > 1) {
        for (let row = 0; row < rows; row++) {
            delete data[`${row}-${cols - 1}`]; // Eliminar última columna
        }
        cols--;
        createGrid();
    } else {
        alert("¡Debe haber al menos 1 columna!");
    }
}

// Función para exportar a PDF
function exportToPDF() {
    const { jsPDF } = window.jspdf;

    // Obtener las dimensiones reales del contenedor
    const containerRect = container.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;

    // Crear un canvas a partir del contenedor, con escala de 2 para mejorar la calidad
    html2canvas(container, {
        scale: 3,  // Aumentamos la escala para mejorar la calidad (2 o más)
        useCORS: true,  // Habilitar CORS si hay imágenes externas
        logging: false,  // Desactivamos el logging para no llenar la consola
        letterRendering: true,  // Mejora el renderizado del texto
        backgroundColor: null,  // Evitar fondos innecesarios
    }).then(canvas => {
        const imgData = canvas.toDataURL("horario-creator/png");

        // Calcular el tamaño del PDF basándonos en las dimensiones reales del contenedor
        const pdfWidth = containerWidth  // Reducir un poco el tamaño para quitar márgenes
        const pdfHeight = containerHeight // Reducir un poco el tamaño para quitar márgenes

        // Crear el PDF con las dimensiones ajustadas
        const pdf = new jsPDF("l", "mm", [pdfWidth, pdfHeight]);

        // Agregar la imagen de la cuadrícula al PDF
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

        // Guardar el PDF
        pdf.save("horario-creator.pdf");
    });
}

function exportToPNG() {
    // Asegúrate de que no hay padding/margen que distorsione el tamaño real
    const originalStyle = {
        padding: container.style.padding,
        margin: container.style.margin,
        boxShadow: container.style.boxShadow,
    };

    // Opcionalmente elimina márgenes o sombras que html2canvas podría capturar
    //container.style.padding = "0";
    //container.style.margin = "0";
    container.style.boxShadow = "none";

    html2canvas(container, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
        width: container.scrollWidth,
        height: container.scrollHeight
    }).then(canvas => {
        // Restaurar estilos
        container.style.padding = originalStyle.padding;
        container.style.margin = originalStyle.margin;
        container.style.boxShadow = originalStyle.boxShadow;

        // Exportar como imagen
        const imgData = canvas.toDataURL("horario-creator/png");
        const link = document.createElement("a");
        link.href = imgData;
        link.download = "horario-creator.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
}

function saveData() {
    const gridData = {
        rows: rows,      // Guardar el número de filas
        cols: cols,      // Guardar el número de columnas
        data: data       // Guardar los datos de los bloques
    };

    const jsonData = JSON.stringify(gridData); // Convertir el objeto completo a JSON

    const blob = new Blob([jsonData], { type: 'application/json' }); // Crear un Blob con los datos JSON
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob); // Crear un enlace temporal
    link.download = 'horario-creator.json'; // Definir el nombre del archivo
    link.click(); // Simular un clic para descargar el archivo
}


function loadData(event) {
    const file = event.target.files[0];
    if (file && file.type === 'application/json') {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const jsonData = e.target.result;
            try {
                const parsedData = JSON.parse(jsonData); // Convertir la cadena JSON de vuelta a un objeto

                if (parsedData && parsedData.rows !== undefined && parsedData.cols !== undefined) {
                    // Restaurar las filas y columnas
                    rows = parsedData.rows;
                    cols = parsedData.cols;
                    data = parsedData.data; // Restaurar el objeto data con la información de los bloques
                    createGrid(); // Recrear la cuadrícula con los datos cargados
                }
            } catch (error) {
                alert('Error al cargar el archivo JSON.');
            }
        };
        
        reader.readAsText(file); // Leer el archivo como texto
    } else {
        alert('Por favor, selecciona un archivo JSON válido.');
    }
}


createGrid();

