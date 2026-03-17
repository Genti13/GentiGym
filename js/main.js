// Importar cliente (asegúrate de tener estas variables con tus datos de Supabase)
import { createClient } from 'https://jspm.dev/@supabase/supabase-js'

const supabaseUrl = 'https://weoiwhfqhrmkowqngxrm.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indlb2l3aGZxaHJta293cW5neHJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MDg2MTksImV4cCI6MjA4OTI4NDYxOX0.ABRxbRaIsSlXXkpBh91eehs_AtUV2morUtIoiI_wMCk'
const supabase = createClient(supabaseUrl, supabaseKey)

let rutinaData = []; // Ahora empezará vacío

// Función para obtener y agrupar los datos
async function cargarDatosDesdeSupabase() {
    const { data, error } = await supabase.rpc('get_ejercicios_full');

    if (error) {
        console.error('Error cargando datos:', error);
        return;
    }

    // Transformamos los datos planos de la DB al formato de pestañas que usas
    const agrupado = data.reduce((acc, item) => {
        // Buscamos si ya existe el día en nuestro nuevo array
        let diaExistente = acc.find(d => d.dia === item.dia);
        
        const ejercicioFormateado = {
            nombre: item.ejercicio,
            series: item.series,
            reps: item.reps,
            nota: item.nota
        };

        if (diaExistente) {
            diaExistente.ejercicios.push(ejercicioFormateado);
        } else {
            acc.push({
                dia: item.dia,
                ejercicios: [ejercicioFormateado]
            });
        }
        return acc;
    }, []);

    rutinaData = agrupado;
    renderTab(0); // Renderizamos la primera pestaña una vez cargados los datos
}

function renderTab(index) {
    const container = document.getElementById('content');
    const botones = document.querySelectorAll('.tab-btn');
    
    // Verificamos que haya datos cargados
    if (rutinaData.length === 0) {
        container.innerHTML = "<p>Cargando rutina...</p>";
        return;
    }

    const data = rutinaData[index];

    // Actualizar botones
    botones.forEach((btn, i) => {
        btn.classList.toggle('active', i === index);
    });

    // Generar HTML de la tabla
    let html = `
    <div class="table-container">
        <h3 style="padding: 10px; margin: 0; font-size: 1rem; color: var(--azul-brillante)">${data.dia}</h3>
        <table>
            <thead>
                <tr>
                    <th>Ejercicio</th>
                    <th>S</th>
                    <th>R</th>
                    <th>Comentario</th>
                </tr>
            </thead>
            <tbody>`;

    data.ejercicios.forEach(ex => {
        html += `
                    <tr>
                        <td><strong>${ex.nombre}</strong></td>
                        <td>${ex.series}</td>
                        <td>${ex.reps}</td>
                        <td class="comentario">${ex.nota}</td>
                    </tr>`;
    });

    html += `
            </tbody>
        </table>
    </div>`;

    container.innerHTML = html;
}

// Carga inicial llamando a la base de datos
window.onload = () => cargarDatosDesdeSupabase();
// Esto hace que la función sea visible para los onclick del HTML
window.renderTab = renderTab;