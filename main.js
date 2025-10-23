// recibimos las clases e id
       let contenedor = document.querySelector(".contenedor");
        let entradaTarea = document.querySelector("#entradaTarea");
        let listaTareas = document.querySelector("#listaTareas");
        let estadoVacio = document.querySelector("#estadoVacio");
        let contadorTareas = document.querySelector("#contadorTareas");

        
        let tareas = [];
        let filtroActual = 'todas';
        let contadorId = 0;

        contenedor.addEventListener('click', (evento) => {
            let objetivo = evento.target;
            
            // Identificar la acción usando data-accion
            let accion = objetivo.dataset.accion;
            let filtro = objetivo.dataset.filtro;
            
            // Agregar tarea
            if (accion === 'agregar') {
                agregarTarea();
            }
            
            // Eliminar tarea 
            else if (accion === 'eliminar') {
                let itemTarea = objetivo.closest('[data-tarea-id]');
                let idTarea = parseInt(itemTarea.dataset.tareaId);
                eliminarTarea(idTarea);
            }
            
            // Editar tarea
            else if (accion === 'editar') {
                let itemTarea = objetivo.closest('[data-tarea-id]');
                let idTarea = parseInt(itemTarea.dataset.tareaId);
                habilitarModoEdicion(idTarea, itemTarea);
            }
            
            // Guardar edición
            else if (accion === 'guardar') {
                let itemTarea = objetivo.closest('[data-tarea-id]');
                let idTarea = parseInt(itemTarea.dataset.tareaId);
                guardarEdicion(idTarea, itemTarea);
            }
            
            // Cancelar edición
            else if (accion === 'cancelar') {
                let itemTarea = objetivo.closest('[data-tarea-id]');
                renderizarTareas();
            }
            
            // Cambiar filtro
            else if (filtro) {
                cambiarFiltro(filtro, objetivo);
            }
        });

        // cuando una tarea esta completada
        contenedor.addEventListener('change', (evento) => {
            if (evento.target.classList.contains('checkbox-tarea')) {
                let itemTarea = evento.target.closest('[data-tarea-id]');
                let idTarea = parseInt(itemTarea.dataset.tareaId);
                alternarCompletada(idTarea);
            }
        });


        // Función para agregar tarea
        function agregarTarea() {
            let texto = entradaTarea.value.trim();
            
            if (texto === '') {
                entradaTarea.focus();
                entradaTarea.classList.add('border-red-500');
                setTimeout(() => entradaTarea.classList.remove('border-red-500'), 500);
                return;
            }

            let nuevaTarea = {
                id: contadorId++,
                texto: texto,
                completada: false,
                creadaEn: new Date().toISOString()
            };

            tareas.push(nuevaTarea);
            entradaTarea.value = '';
            renderizarTareas();
        }

        // Función para eliminar tarea
        function eliminarTarea(id) {
            tareas = tareas.filter(tarea => tarea.id !== id);
            renderizarTareas();
        }

        // Función para marcar/desmarcar como completada
        function alternarCompletada(id) {
            let tarea = tareas.find(t => t.id === id);
            if (tarea) {
                tarea.completada = !tarea.completada;
                renderizarTareas();
            }
        }

        // Editar tarea
        function habilitarModoEdicion(id, itemTarea) {
            let tarea = tareas.find(t => t.id === id);
            if (!tarea) return;

            let elementoTextoTarea = itemTarea.querySelector('.texto-tarea');
            let accionesTarea = itemTarea.querySelector('.acciones-tarea');

            // Crear input de edición
            let entrada = document.createElement('input');
            entrada.type = 'text';
            entrada.value = tarea.texto;
            entrada.className = 'flex-1 px-3 py-2 border-2 border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200';
            entrada.id = `entrada-editar-${id}`;

            // Reemplazar texto por input
            elementoTextoTarea.replaceWith(entrada);
            entrada.focus();
            entrada.select();

            // Cambiar botones a Guardar/Cancelar
            accionesTarea.innerHTML = `
                <button data-accion="guardar" class="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 hover:scale-105 transition-all">
                    Guardar
                </button>
                <button data-accion="cancelar" class="px-3 py-1 bg-gray-500 text-white rounded-lg text-sm font-medium hover:bg-gray-600 hover:scale-105 transition-all">
                    Cancelar
                </button>
            `;
        }

        // Guardar edición
        function guardarEdicion(id, itemTarea) {
            let entrada = itemTarea.querySelector(`#entrada-editar-${id}`);
            let nuevoTexto = entrada.value.trim();

            if (nuevoTexto === '') {
                entrada.focus();
                entrada.classList.add('border-red-500');
                return;
            }

            let tarea = tareas.find(t => t.id === id);
            if (tarea) {
                tarea.texto = nuevoTexto;
                renderizarTareas();
            }
        }

        // Cambiar filtro
        function cambiarFiltro(filtro, boton) {
            filtroActual = filtro;

            // Actualizar estilos de los botones de filtro
            let botonesFiltro = document.querySelectorAll('[data-filtro]');
            botonesFiltro.forEach(btn => {
                if (btn === boton) {
                    btn.className = 'flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all';
                } else {
                    btn.className = 'flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all';
                }
            });

            renderizarTareas();
        }

        // Renderizar tareas
        function renderizarTareas() {
            // Filtrar tareas según el filtro actual
            let tareasFiltradas = tareas;
            
            if (filtroActual === 'pendientes') {
                tareasFiltradas = tareas.filter(t => !t.completada);
            } else if (filtroActual === 'completadas') {
                tareasFiltradas = tareas.filter(t => t.completada);
            }

            // Mostrar estado vacío si no hay tareas
            if (tareasFiltradas.length === 0) {
                listaTareas.innerHTML = '';
                estadoVacio.classList.remove('hidden');
            } else {
                estadoVacio.classList.add('hidden');
                
                // Renderizar cada tarea
                listaTareas.innerHTML = tareasFiltradas.map(tarea => `
                    <li 
                        data-tarea-id="${tarea.id}"
                        class="bg-gray-50 p-4 rounded-lg flex items-center gap-3 hover:translate-x-1 hover:shadow-md transition-all ${tarea.completada ? 'opacity-60' : ''}"
                    >
                        <input 
                            type="checkbox" 
                            ${tarea.completada ? 'checked' : ''}
                            class="checkbox-tarea w-5 h-5 cursor-pointer accent-purple-600"
                        >
                        <span class="texto-tarea flex-1 text-gray-800 break-words ${tarea.completada ? 'line-through text-gray-500' : ''}">
                            ${tarea.texto}
                        </span>
                        <div class="acciones-tarea flex gap-2">
                            <button 
                                data-accion="editar"
                                class="px-3 py-1 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 hover:scale-105 transition-all"
                            >
                                Editar
                            </button>
                            <button 
                                data-accion="eliminar"
                                class="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 hover:scale-105 transition-all"
                            >
                                Eliminar
                            </button>
                        </div>
                    </li>
                `).join('');
            }

            // Actualizar contador
            actualizarContador();
        }

        // Actualizar contador de tareas
        function actualizarContador() {
            let total = tareas.length;
            let pendientes = tareas.filter(t => !t.completada).length;
            let completadas = tareas.filter(t => t.completada).length;

            contadorTareas.textContent = `Total: ${total} tareas | Pendientes: ${pendientes} | Completadas: ${completadas}`;
        }

        
        actualizarContador();